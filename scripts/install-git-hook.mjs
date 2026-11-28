import { chmodSync, copyFileSync, mkdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const rootResult = spawnSync('git', ['rev-parse', '--show-toplevel'], {
  encoding: 'utf8',
})
if (rootResult.status !== 0) process.exit(0)

const root = rootResult.stdout.trim()
const destDir = join(root, '.git', 'hooks')
mkdirSync(destDir, { recursive: true })
const dest = join(destDir, 'pre-commit')
copyFileSync(join(root, '.githooks', 'pre-commit'), dest)
try {
  chmodSync(dest, 0o755)
} catch {
  // Windows does not require the executable bit for Git hooks.
}
