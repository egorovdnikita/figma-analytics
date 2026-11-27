import { colorTokens, radiusTokens, shadowTokens, typeScale, fontFamily } from './tokens'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: "var(--box-prim-spacing-spacing-40)" }}>
      <h2 style={{ font: '700 20px/1.3 var(--ds-font)', color: 'var(--ink)', marginBottom: "var(--box-prim-spacing-spacing-16)" }}>
        {title}
      </h2>
      {children}
    </section>
  )
}

export function ColorTokens() {
  return (
    <Section title="Цвета">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: "var(--box-prim-spacing-spacing-12)",
        }}
      >
        {colorTokens.map((token) => (
          <div
            key={token.name}
            style={{
              border: '1px solid var(--line)',
              borderRadius: "var(--box-prim-rounding-rounding-14)",
              overflow: 'hidden',
              background: 'var(--surface)',
            }}
          >
            <div style={{ display: 'flex', height: "var(--box-prim-size-size-56)" }}>
              <div style={{ flex: 1, background: token.light }} title={`light: ${token.light}`} />
              <div style={{ flex: 1, background: token.dark }} title={`dark: ${token.dark}`} />
            </div>
            <div style={{ padding: "var(--box-prim-spacing-spacing-10) var(--box-prim-spacing-spacing-12)" }}>
              <div style={{ font: '600 13px/1.3 var(--ds-font)', color: 'var(--ink)' }}>
                {token.name}
              </div>
              <div style={{ font: '400 11px/1.4 var(--ds-font)', color: 'var(--muted)', marginTop: "var(--box-prim-spacing-spacing-2)" }}>
                var({token.cssVar})
              </div>
              <div style={{ font: '400 12px/1.4 var(--ds-font)', color: 'var(--muted)', marginTop: "var(--box-prim-spacing-spacing-6)" }}>
                {token.description}
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  font: '500 11px/1.4 var(--ds-font)',
                  color: 'var(--faint)',
                  marginTop: "var(--box-prim-spacing-spacing-6)",
                }}
              >
                <span>{token.light}</span>
                <span>{token.dark}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}

export function RadiusTokens() {
  return (
    <Section title="Скругления">
      <div style={{ display: 'flex', gap: "var(--box-prim-spacing-spacing-16)", flexWrap: 'wrap' }}>
        {radiusTokens.map((token) => (
          <div key={token.name} style={{ textAlign: 'center' }}>
            <div
              style={{
                width: "var(--box-prim-size-size-96)",
                height: "var(--box-prim-size-size-96)",
                background: 'var(--grass-soft)',
                border: '1px solid var(--line)',
                borderRadius: token.value,
              }}
            />
            <div style={{ font: '600 12px/1.4 var(--ds-font)', color: 'var(--ink)', marginTop: "var(--box-prim-spacing-spacing-8)" }}>
              {token.name} — {token.value}
            </div>
            <div style={{ font: '400 11px/1.4 var(--ds-font)', color: 'var(--muted)' }}>
              .{token.className}
            </div>
            <div style={{ font: '400 11px/1.4 var(--ds-font)', color: 'var(--muted)', maxWidth: 120 }}>
              {token.description}
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}

export function ShadowTokens() {
  return (
    <Section title="Тени">
      <div style={{ display: 'flex', gap: "var(--box-prim-spacing-spacing-24)", flexWrap: 'wrap' }}>
        {shadowTokens.map((token) => (
          <div key={token.name} style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 140,
                height: 90,
                background: 'var(--surface)',
                borderRadius: "var(--box-prim-rounding-rounding-20)",
                boxShadow: token.value,
                display: 'grid',
                placeItems: 'center',
                font: '600 12px/1.4 var(--ds-font)',
                color: 'var(--ink)',
              }}
            >
              {token.name}
            </div>
            <div style={{ font: '400 11px/1.4 var(--ds-font)', color: 'var(--muted)', marginTop: "var(--box-prim-spacing-spacing-8)" }}>
              .{token.className} — {token.description}
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}

export function TypeScaleTokens() {
  return (
    <Section title="Типографика">
      <div style={{ font: '400 12px/1.5 var(--ds-font)', color: 'var(--muted)', marginBottom: "var(--box-prim-spacing-spacing-12)" }}>
        Шрифт: Inter Variable · вес text-[Npx] задаётся произвольным значением Tailwind
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: "var(--box-prim-spacing-spacing-10)" }}>
        {typeScale.map((row) => (
          <div
            key={row.size}
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: "var(--box-prim-spacing-spacing-16)",
              borderBottom: '1px solid var(--line)',
              paddingBottom: "var(--box-prim-spacing-spacing-10)",
            }}
          >
            <span
              style={{
                width: "var(--box-prim-size-size-48)",
                flexShrink: 0,
                font: '500 12px/1.4 var(--ds-font)',
                color: 'var(--muted)',
              }}
            >
              {row.size}px
            </span>
            <span
              style={{
                fontFamily,
                fontWeight: "var(--box-prim-type-typography-font-weight-bold)",
                fontSize: row.size,
                color: 'var(--ink)',
                lineHeight: 1.2,
              }}
            >
              figma-analytics
            </span>
            <span style={{ font: '400 12px/1.4 var(--ds-font)', color: 'var(--muted)' }}>
              {row.usage}
            </span>
          </div>
        ))}
      </div>
    </Section>
  )
}

export function DesignTokensPage() {
  return (
    <div style={{ ['--ds-font' as string]: fontFamily }}>
      <ColorTokens />
      <RadiusTokens />
      <ShadowTokens />
      <TypeScaleTokens />
    </div>
  )
}
