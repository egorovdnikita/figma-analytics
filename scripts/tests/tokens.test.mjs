import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
const root = path.resolve(import.meta.dirname, '../..')
const runtime = fs.readFileSync(path.join(root, 'src/design-system/runtime.css'), 'utf8')
const baseline = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'token-baseline.json'), 'utf8'))
test('Все перенесённые aliases сохраняют точные значения обеих тем', () => {
  for (const [mode, selector] of [['Light', ':root'], ['Dark', '.dark']]) {
    const block = runtime.split(`${selector} {`)[1].split('}')[0]
    const values = Object.fromEntries([...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(m => [m[1], m[2]]))
    for (const [name, value] of Object.entries(baseline[mode])) assert.equal(values[name], value, `${mode}:${name}`)
  }
})
test('Проверка обнаруживает дрейф, неверную ссылку и цикл до записи результатов', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'figma-token-test-'))
  try {
    for (const dir of ['scripts', 'tokens', 'src/design-system']) fs.mkdirSync(path.join(tmp, dir), { recursive: true })
    fs.copyFileSync(path.join(root, 'scripts/sync-design-tokens.mjs'), path.join(tmp, 'scripts/sync-design-tokens.mjs'))
    fs.cpSync(path.join(root, 'tokens'), path.join(tmp, 'tokens'), { recursive: true })
    fs.cpSync(path.join(root, 'src/design-system'), path.join(tmp, 'src/design-system'), { recursive: true })
    fs.symlinkSync(path.join(root, 'node_modules'), path.join(tmp, 'node_modules'))
    const run = (...args) => spawnSync(process.execPath, ['scripts/sync-design-tokens.mjs', ...args], { cwd: tmp, encoding: 'utf8' })
    assert.equal(run('--check').status, 0)
    fs.appendFileSync(path.join(tmp, 'src/design-system/runtime.css'), '/* drift */')
    assert.equal(run('--check').status, 1)
    const binding = path.join(tmp, 'tokens/bindings.json')
    fs.writeFileSync(binding, JSON.stringify({ broken: { ref: 'sys-theme:missing' } }))
    assert.notEqual(run().status, 0)
    const source = path.join(tmp, 'tokens/box-ui/sys-theme.txt')
    fs.appendFileSync(source, '\ncycle=@sys-theme:cycle\n')
    assert.match(run('--from', path.join(tmp, 'tokens/box-ui')).stderr, /цикл алиасов/)
  } finally { fs.rmSync(tmp, { recursive: true, force: true }) }
})

test('Страница Обзор читает runtime и локальные токены без пустых значений', async () => {
  const ts = await import('typescript')
  const vm = await import('node:vm')
  const filename = path.join(root, 'src/design-system/tokens.ts')
  const source = fs.readFileSync(filename, 'utf8')
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText
  const exports = {}
  vm.runInNewContext(compiled, { exports, require: specifier => {
    assert.ok(specifier.endsWith('?raw'))
    return fs.readFileSync(path.resolve(path.dirname(filename), specifier.slice(0, -4)), 'utf8')
  } })
  assert.equal(exports.colorTokens.length, 32)
  for (const token of exports.colorTokens) {
    assert.ok(token.light, token.name)
    assert.ok(token.dark, token.name)
  }
  assert.equal(exports.radiusTokens.find(t => t.name === 'card').value, '24px')
  assert.equal(exports.shadowTokens[0].value, '0 18px 48px -16px rgb(0 0 0 / 0.28), 0 2px 8px -2px rgb(0 0 0 / 0.12)')
  assert.match(exports.fontFamily, /Inter Variable/)
})

test('Шкалы Tailwind сохраняют все исходные числовые значения', async () => {
  const { default: defaults } = await import('tailwindcss/defaultTheme.js')
  const generated = JSON.parse(fs.readFileSync(path.join(root, 'src/design-system/tailwind-tokens.json'), 'utf8'))
  const variables = Object.fromEntries([...runtime.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(m => [m[1], m[2]]))
  const normalize = value => {
    value = value.replace(/var\(--([\w-]+)\)/g, (_, name) => variables[name])
    return value.endsWith('rem') ? `${parseFloat(value) * 16}px` : value
  }
  for (const group of ['spacing', 'borderRadius', 'fontWeight']) {
    for (const [key, value] of Object.entries(generated[group])) assert.equal(normalize(value), normalize(defaults[group][key]), `${group}.${key}`)
  }
  for (const [key, [size, options]] of Object.entries(generated.fontSize)) {
    assert.equal(normalize(size), normalize(defaults.fontSize[key][0]), key)
    assert.equal(normalize(options.lineHeight), normalize(defaults.fontSize[key][1].lineHeight), key)
  }
})
