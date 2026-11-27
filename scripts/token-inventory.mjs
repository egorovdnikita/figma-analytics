/** Реестр оставшихся локальных значений; проверка запрещает незаметный новый hardcode. */
import fs from 'node:fs'
import path from 'node:path'
const root = process.cwd()
const files = []
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(file)
    else if (/\.(tsx?|css)$/.test(file) && !/[Ii]con|(?:primitives|.*-tokens)\.(?:ts|json)$|runtime\.css/.test(file)) files.push(file)
  }
}
walk('src'); walk('electron'); walk('.storybook'); files.push('tailwind.config.ts')
const inventory = {}
for (const file of files.sort()) {
  const text = fs.readFileSync(file, 'utf8')
  const inline = [...text.matchAll(/\b(?:fontSize|fontWeight|lineHeight|letterSpacing|borderRadius|padding|paddingInline|margin|marginTop|marginBottom|marginLeft|marginRight|gap|rowGap|columnGap|width|height|minWidth|maxWidth|minHeight|maxHeight|opacity|strokeWidth)\s*:\s*(?:[\d.]+|'[^']+'|"[^"]+")/g)].map(m => m[0])
  const values = [...text.matchAll(/#[\da-fA-F]{3,8}\b|rgba?\([^)]*\)|(?:\b(?:text|leading|tracking|rounded(?:-[a-z]+)?|[pm][xytrbl]?|gap(?:-[xy])?|w|h|min-w|max-w|min-h|max-h|opacity|shadow|border)(?:-[\w.]+|\[[^\]\n]+\]))|\b(?:font-size|line-height|letter-spacing|border-radius|box-shadow|opacity|padding|margin|width|height|font-family|transition-duration)\s*:[^;\n}]+/g)].map(m => m[0])
  values.push(...inline)
  const counts = {}
  for (const value of values.sort()) counts[value] = (counts[value] ?? 0) + 1
  if (values.length) inventory[file] = counts
}
const output = JSON.stringify(inventory, null, 2) + '\n'
const file = path.join(root, 'docs/TOKEN_INVENTORY.json')
if (process.argv.includes('--write')) fs.writeFileSync(file, output)
else if (fs.readFileSync(file, 'utf8') !== output) {
  console.error('Изменились значения токенов/локальных исключений. Проверьте docs/TOKENS.md и обновите реестр: node scripts/token-inventory.mjs --write')
  process.exitCode = 1
}
console.log(`Реестр токенов: ${files.length} файлов, ${Object.keys(inventory).length} с оформлением`)
