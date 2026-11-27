import { useState } from 'react'
import { useApp } from '@/state/store'
import { ipc } from '@/lib/ipc'
import { Button, Field, Input, Spinner } from '@/components/ui'
import { AppIcon } from '@/components/AppIcon'

function Brand() {
  return (
    <div className="mb-8">
      <span className="text-[length:var(--box-prim-type-typography-font-size-24)] font-semibold tracking-tight text-ink">figma-analytics</span>
    </div>
  )
}

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="drag-region flex h-full items-center justify-center p-8">
      <div className="no-drag w-full max-w-[520px] rounded-card bg-surface p-8">{children}</div>
    </div>
  )
}

export function SetupScreen() {
  const { saveCredentials, setNotice } = useApp()
  const [clientId, setClientId] = useState('')
  const [clientSecret, setClientSecret] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    if (!clientId.trim()) {
      setNotice({ kind: 'error', text: 'Нужен Client ID' })
      return
    }
    setBusy(true)
    try {
      await saveCredentials({ clientId, clientSecret })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Layout>
      <Brand />
      <h1 className="text-[length:var(--box-prim-type-typography-font-size-28)] font-bold leading-tight text-ink">
        подключите свой OAuth-клиент
      </h1>
      <p className="mt-2 text-[length:var(--box-prim-type-typography-font-size-14)] leading-relaxed text-muted">
        figma-analytics работает напрямую с вашим аккаунтом Google — без промежуточного сервера. Нужны
        Client&nbsp;ID и Client&nbsp;Secret десктопного OAuth-клиента. Они хранятся только на этом
        компьютере.
      </p>

      <div className="mt-6 space-y-4">
        <Field label="Client ID">
          <Input
            value={clientId}
            onChange={(event) => setClientId(event.target.value)}
            placeholder="1234567890-abcdef.apps.googleusercontent.com"
            autoFocus
          />
        </Field>
        <Field label="Client Secret" hint="Для типа «Десктопное приложение» Google выдаёт его вместе с ID.">
          <Input
            type="password"
            value={clientSecret}
            onChange={(event) => setClientSecret(event.target.value)}
            placeholder="GOCSPX-…"
          />
        </Field>
      </div>

      <div className="mt-6 flex items-center gap-2">
        <Button variant="primary" size="lg" onClick={submit} disabled={busy}>
          {busy ? <Spinner /> : <AppIcon name="KeyRound" size={16} />}
          Сохранить и продолжить
        </Button>
        <Button
          variant="ghost"
          onClick={() =>
            void ipc.openExternal('https://console.cloud.google.com/apis/credentials')
          }
        >
          <AppIcon name="ExternalLink" size={16} />
          Google Cloud Console
        </Button>
      </div>

      <p className="mt-5 text-[length:var(--box-prim-type-typography-font-size-12)] leading-relaxed text-faint">
        Пошаговая инструкция — в файле docs/google-setup.md репозитория.
      </p>
    </Layout>
  )
}

export function SignInScreen() {
  const { signIn } = useApp()
  const [busy, setBusy] = useState(false)

  return (
    <Layout>
      <Brand />
      <h1 className="text-[length:var(--box-prim-type-typography-font-size-28)] font-bold leading-tight text-ink">
        вход в figma-analytics
      </h1>
      <p className="mt-3 text-[length:var(--box-prim-type-typography-font-size-14)] leading-relaxed text-muted">
        Аккаунт Google нужен только для входа и карточки профиля. Приложение не читает ни
        календарь, ни почту, ни диск — аналитика собирается из вашего пространства Figma.
      </p>

      <ul className="mt-6 space-y-2.5">
        {[
          'Запрашиваются три разрешения: идентификатор, адрес почты, имя и фото',
          'Данные Google никуда не отправляются и не сохраняются на сервере',
          'Доступ можно отозвать в профиле в один клик',
        ].map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-[length:var(--box-prim-type-typography-font-size-14)] text-ink">
            <AppIcon name="ShieldCheck" size={16} className="mt-0.5 shrink-0 text-[var(--grass)]" />
            {item}
          </li>
        ))}
      </ul>

      <Button
        variant="primary"
        size="lg"
        className="mt-7 w-full"
        onClick={async () => {
          setBusy(true)
          try {
            await signIn()
          } finally {
            setBusy(false)
          }
        }}
        disabled={busy}
      >
        {busy ? <Spinner /> : null}
        Войти через Google
        <AppIcon name="ArrowRight" size={16} />
      </Button>

      <p className="mt-4 text-[length:var(--box-prim-type-typography-font-size-12)] leading-relaxed text-faint">
        Вход откроется в системном браузере. Токены сохраняются локально и шифруются средствами
        операционной системы.
      </p>
    </Layout>
  )
}
