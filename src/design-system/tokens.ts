/**
 * Данные для страницы «Обзор». Значения цветов не дублируются: они читаются из
 * сгенерированного runtime.css и локального index.css. Раньше здесь
 * лежала копия, и после смены дизайн-системы она осталась с фиолетовым брендом
 * и старыми серыми — страница показывала не то, чем красится приложение.
 * Руками ведутся только описания и путь в Figma, по которому токен сверять.
 */
import localCss from '../index.css?raw'
import runtimeCss from './runtime.css?raw'
const css = runtimeCss + '\n' + localCss

function readBlock(selector: string): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const block of css.matchAll(/(:root|\.dark)\s*\{([^}]+)\}/g)) {
    if (block[1] !== selector) continue
    for (const match of block[2].matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) vars[match[1]] = match[2].trim()
  }
  return vars
}

const light = readBlock(':root')
const dark = readBlock('.dark')

export interface ColorToken {
  name: string
  cssVar: string
  light: string
  dark: string
  description: string
}

const COLORS: { name: string; description: string }[] = [
  { name: 'canvas', description: 'Фон окна под карточками · surface/base/fill/page' },
  { name: 'surface', description: 'Карточки, модальные окна, поля ввода · surface/base/fill/raised' },
  { name: 'raised', description: 'Приподнятые поверхности · surface/base/fill/raised' },
  { name: 'sunken', description: 'Вложенный слой: дорожки, поля поиска · surface/base/fill/layer-subtle' },
  { name: 'line', description: 'Границы и разделители · surface/base/border/default' },
  { name: 'line-strong', description: 'Заметная граница · surface/base/border/strong' },
  { name: 'line-subtle', description: 'Едва заметная граница · surface/base/border/subtle' },
  { name: 'ink', description: 'Основной текст · surface/base/content/strong' },
  { name: 'muted', description: 'Вторичный текст, подписи · surface/base/content/muted' },
  { name: 'faint', description: 'Плейсхолдеры, приглушённые иконки · surface/base/content/subtle' },
  { name: 'grass', description: 'Акцент: primary-кнопки, активное · interaction/accent/solid/fill/default (Deep)' },
  { name: 'grass-hover', description: 'Акцент при наведении · interaction/accent/solid/fill/hover' },
  { name: 'grass-active', description: 'Акцент при нажатии · interaction/accent/solid/fill/active' },
  { name: 'grass-ink', description: 'Текст на мягком акценте · interaction/accent/soft/content/default' },
  { name: 'grass-soft', description: 'Мягкий акцент · interaction/accent/soft/fill/default' },
  { name: 'grass-soft-hover', description: 'Мягкий акцент при наведении · interaction/accent/soft/fill/hover' },
  { name: 'lilac', description: 'Вторичный акцент: фокус, ссылки · brand color/solid/450' },
  { name: 'lilac-soft', description: 'Фон вторичного акцента · brand color/alpha/8' },
  { name: 'soft', description: 'Нейтральная мягкая кнопка · interaction/neutral/grayscale/soft/fill/default' },
  { name: 'soft-hover', description: '…при наведении · interaction/neutral/grayscale/soft/fill/hover' },
  { name: 'soft-active', description: '…при нажатии · interaction/neutral/grayscale/soft/fill/active' },
  { name: 'ghost-hover', description: 'Наведение на строки и пункты · interaction/ghost/fill/hover' },
  { name: 'ghost-active', description: 'Нажатие на строки и пункты · interaction/ghost/fill/active' },
  { name: 'outline', description: 'Рамка outline-кнопки · interaction/neutral/grayscale/outline/border/default' },
  { name: 'outline-hover', description: '…при наведении · interaction/neutral/grayscale/outline/border/hover' },
  { name: 'selection', description: 'Выбранный пункт сегмента · interaction/selection/neutral/fill/default' },
  { name: 'danger', description: 'Деструктивные кнопки · interaction/status/solid/fill/default (Negative)' },
  { name: 'danger-hover', description: '…при наведении · interaction/status/solid/fill/hover' },
  { name: 'danger-active', description: '…при нажатии · interaction/status/solid/fill/active' },
  { name: 'danger-ink', description: 'Текст ошибки на поверхности · status/content/on-surface/default' },
  { name: 'danger-soft', description: 'Мягкий фон ошибки · status/fill/soft' },
  { name: 'overlay', description: 'Подложка под модальными окнами · surface/base/fill/overlay' },
]

export const colorTokens: ColorToken[] = COLORS.map(({ name, description }) => ({
  name,
  cssVar: `--${name}`,
  light: light[`--${name}`] ?? '',
  dark: dark[`--${name}`] ?? light[`--${name}`] ?? '',
  description,
}))

export interface RadiusToken {
  name: string
  value: string
  className: string
  description: string
}

// Brand ・ Rounding, мода Medium (см. tailwind.config.ts).
export const radiusTokens: RadiusToken[] = [
  { name: 'chip', value: light['--radius-chip'], className: 'rounded-chip', description: 'Чипы, теги · rounding/xs' },
  { name: 'control', value: light['--radius-control'], className: 'rounded-control', description: 'Инпуты, кнопки, пункты навигации, трек Segmented · rounding/m' },
  { name: 'card', value: light['--radius-card'], className: 'rounded-card', description: 'Карточки, модальные окна, панели · rounding/xl' },
  { name: 'full', value: light['--radius-full'], className: 'rounded-full', description: 'Аватары, точки, переключатель Switch · rounding/full' },
]

export interface ShadowToken {
  name: string
  value: string
  className: string
  description: string
}

export const shadowTokens: ShadowToken[] = [
  {
    name: 'pop',
    value: light['--shadow-pop'],
    className: 'shadow-pop',
    description: 'Всплывающие модальные окна и попапы',
  },
]

export interface TypeScaleToken {
  size: number
  usage: string
}

// Документируемые шаги Primitives Typography. Локальные кегли перечислены в docs/TOKENS.md.
export const typeScale: TypeScaleToken[] = [
  { size: 10, usage: 'Служебные подписи заглавными, оси графиков (caption/m)' },
  { size: 12, usage: 'Подписи, чипы, вторичный текст, компактные кнопки (caption/l)' },
  { size: 14, usage: 'Базовый текст: поля, списки, кнопки всех размеров (body/m)' },
  { size: 16, usage: 'Крупные поля ввода, заголовки пустых состояний (body/l)' },
  { size: 20, usage: 'Заголовки модальных окон (heading/H5)' },
  { size: 24, usage: 'Имя в профиле, бренд-логотип (heading/H4)' },
  { size: 28, usage: 'Заголовок раздела в шапке, заголовки онбординга' },
]

export const fontFamily = light['--font-body']
