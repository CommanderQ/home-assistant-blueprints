import { readdirSync, readFileSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join, relative, resolve } from 'node:path'
import { parseAllDocuments } from 'yaml'

const inputTag = {
  tag: '!input',
  resolve: (value) => value,
}

const argv = process.argv.slice(2)
const flags = new Set(argv.filter((arg) => arg.startsWith('--')))
const positional = argv.filter((arg) => !arg.startsWith('--'))

function gitPaths(args) {
  const result = spawnSync('git', args, { encoding: 'utf8' })
  if (result.status !== 0) {
    console.error((result.stderr || 'git failed while listing files').trim())
    process.exit(2)
  }
  return result.stdout.split('\0').filter(Boolean)
}

function walk(dir, files) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git') continue
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, files)
    else if (isYaml(name)) files.push(path)
  }
}

function isYaml(path) {
  return /\.ya?ml$/i.test(path)
}

function filesToCheck() {
  if (positional.length > 0) return positional.map((path) => resolve(path))

  if (flags.has('--all')) {
    const files = []
    walk(process.cwd(), files)
    return files
  }

  const files = gitPaths([
    'diff',
    '--cached',
    '--name-only',
    '--diff-filter=ACMR',
    '-z',
  ])
  if (flags.has('--include-unstaged')) {
    files.push(
      ...gitPaths(['diff', '--name-only', '--diff-filter=ACMR', '-z']),
    )
  }
  return [...new Set(files.filter(isYaml))]
}

function problemsIn(path) {
  let text
  try {
    text = readFileSync(path, 'utf8')
  } catch (error) {
    return [`${path}: ${error.message}`]
  }

  let docs
  try {
    docs = parseAllDocuments(text, { customTags: [inputTag] })
  } catch (error) {
    return [`${relative(process.cwd(), path)}: ${error.message}`]
  }

  const problems = []
  for (const doc of docs) {
    for (const problem of [...doc.errors, ...doc.warnings]) {
      const line = problem.linePos?.[0]?.line
      const column = problem.linePos?.[0]?.col
      const where = line ? `:${line}:${column}` : ''
      problems.push(
        `${relative(process.cwd(), path)}${where}: ${problem.message}`,
      )
    }
  }
  return problems
}

const files = filesToCheck()
const problems = files.flatMap(problemsIn)

if (problems.length > 0) {
  console.error(problems.join('\n'))
  process.exit(1)
}
