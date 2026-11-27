/** Читает Box UI, не запускает его сборку и не пишет в исходный репозиторий. */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import crypto from 'node:crypto'
import { execFileSync } from 'node:child_process'
const source = path.resolve(process.argv[2] ?? path.join(os.homedir(), 'Projects/box-ui'))
const target = new URL('../tokens/box-ui/', import.meta.url)
const files = fs.readdirSync(new URL('.', target)).filter(f => f.endsWith('.txt'))
const sha256 = {}
for (const file of files) {
  const bytes = fs.readFileSync(path.join(source, 'tokens/figma', file))
  fs.writeFileSync(new URL(file, target), bytes)
  sha256[file] = crypto.createHash('sha256').update(bytes).digest('hex')
}
fs.writeFileSync(new URL('provenance.json', target), JSON.stringify({
  repository: 'egorovdnikita/box-ui',
  commit: execFileSync('git', ['-C', source, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  sha256,
}, null, 2) + '\n')
execFileSync(process.execPath, ['scripts/sync-design-tokens.mjs'], { stdio: 'inherit' })
