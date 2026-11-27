import { SEMANTIC_GROUPS } from './semantic-tokens'

function Row({
  name,
  light,
  dark,
  lightPrimitive,
  darkPrimitive,
}: {
  name: string
  light: string
  dark: string
  lightPrimitive: string
  darkPrimitive: string
}) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 90px 90px',
        alignItems: 'center',
        gap: "var(--box-prim-spacing-spacing-12)",
        padding: "var(--box-prim-spacing-spacing-6) 0",
        borderBottom: '1px solid var(--line)',
      }}
    >
      <code style={{ font: '400 12px/1.4 monospace', color: 'var(--ink)' }}>{name}</code>
      <div style={{ display: 'flex', alignItems: 'center', gap: "var(--box-prim-spacing-spacing-6)" }}>
        <span
          style={{
            width: "var(--box-prim-size-size-18)",
            height: "var(--box-prim-size-size-18)",
            borderRadius: "var(--box-prim-rounding-rounding-4)",
            background: light,
            border: '1px solid var(--line)',
            flexShrink: 0,
          }}
          title={lightPrimitive}
        />
        <span style={{ font: '400 10px/1.3 var(--font-body)', color: 'var(--faint)' }}>{light}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: "var(--box-prim-spacing-spacing-6)" }}>
        <span
          style={{
            width: "var(--box-prim-size-size-18)",
            height: "var(--box-prim-size-size-18)",
            borderRadius: "var(--box-prim-rounding-rounding-4)",
            background: dark,
            border: '1px solid var(--line)',
            flexShrink: 0,
          }}
          title={darkPrimitive}
        />
        <span style={{ font: '400 10px/1.3 var(--font-body)', color: 'var(--faint)' }}>{dark}</span>
      </div>
    </div>
  )
}

export function SemanticTokensPage() {
  return (
    <div>
      <p style={{ font: '400 13px/1.6 var(--font-body)', color: 'var(--muted)', marginBottom: "var(--box-prim-spacing-spacing-16)" }}>
        Figma Analytics | Tokens — коллекция <code>Mode</code> (Light/Dark), как показано в Figma:
        пять пространств имён (background, content, border, control, interactive), каждый
        токен — алиас на примитив. Значения здесь — то, что задано в самом Figma-файле
        (например, sentiment/primary там ссылается на blue), а не то, что реально используется
        в приложении — figma-analytics переопределяет акцент на violet через отдельную коллекцию
        «Color» (см. страницу «Обзор»).
      </p>
      {SEMANTIC_GROUPS.map((group) => (
        <div key={group.namespace} style={{ marginBottom: "var(--box-prim-spacing-spacing-24)" }}>
          <h3
            style={{
              font: '700 14px/1.4 var(--font-body)',
              color: 'var(--ink)',
              marginBottom: "var(--box-prim-spacing-spacing-8)",
              textTransform: 'capitalize',
            }}
          >
            {group.namespace}
          </h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 90px 90px',
              gap: "var(--box-prim-spacing-spacing-12)",
              font: '600 11px/1.4 var(--font-body)',
              color: 'var(--faint)',
              paddingBottom: "var(--box-prim-spacing-spacing-4)",
            }}
          >
            <span>token</span>
            <span>light</span>
            <span>dark</span>
          </div>
          {group.tokens.map((token) => (
            <Row key={token.name} {...token} />
          ))}
        </div>
      ))}
    </div>
  )
}
