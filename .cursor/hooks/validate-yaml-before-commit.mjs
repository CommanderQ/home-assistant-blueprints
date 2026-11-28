import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const raw = readFileSync(0, 'utf8') || '{}'
let command = ''
try {
  command = String(JSON.parse(raw).command ?? '')
} catch {
  command = ''
}

function allow() {
  process.stdout.write(JSON.stringify({ permission: 'allow' }))
}

if (!/\bgit(?:\.exe)?\b/i.test(command) || !/\bcommit\b/.test(command)) {
  allow()
  process.exit(0)
}

const args = ['scripts/validate-yaml.mjs', '--staged']
if (/(?:^|\s)(?:-a|--all)(?:\s|$)/.test(command)) {
  args.push('--include-unstaged')
}

const result = spawnSync(process.execPath, args, { encoding: 'utf8' })
if (result.status === 0) {
  allow()
  process.exit(0)
}

const detail = (result.stderr || result.stdout || 'YAML validation failed').trim()
process.stdout.write(
  JSON.stringify({
    permission: 'deny',
    user_message: 'YAML validation failed, so the commit was blocked.',
    agent_message: `YAML validation failed. Fix the files below and commit again.\n${detail}`,
  }),
)
