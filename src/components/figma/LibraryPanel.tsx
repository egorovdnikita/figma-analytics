import { useEffect, useMemo, useState } from 'react'
import { ipc } from '@/lib/ipc'
import type { FigmaEvent, FigmaLibrarySummary, FigmaTeamRef } from '@/types'
import { Avatar, Spinner } from '@/components/ui'
import { AppIcon } from '@/components/AppIcon'
import { ChartCard, Donut, EmptyBlock, HBars } from './charts'
import { relativeTime } from './utils'
import { versionMarks } from './analytics'

const KIND_LABELS: Record<'component' | 'component_set' | 'style', string> = {
  component: 'Компонент',
  component_set: 'Набор',
  style: 'Стиль',
}

export function LibraryPanel({ teams, events }: { teams: FigmaTeamRef[]; events: FigmaEvent[] }) {
  const publishing = useMemo(() => publicationCadence(events), [events])

  if (teams.length === 0) {
    return (
      <EmptyBlock
        icon={<AppIcon name="ShieldCheck" size={24} />}
        title="Библиотека недоступна"
        description="Добавьте команду, чтобы увидеть её опубликованную библиотеку."
      />
    )
  }

  return (
    <div className="space-y-3">
      {publishing.total > 0 ? (
        <ChartCard
          title="Как часто публикуют компоненты"
          subtitle="Отметки «Components published» в истории файлов — темп обновления дизайн-системы"
          table={
            <table className="w-full text-[length:var(--box-prim-type-typography-font-size-14)]">
              <tbody>
                {publishing.byFile.slice(0, 12).map((file) => (
                  <tr key={file.fileKey} className="border-t border-line">
                    <td className="py-1.5 text-ink">{file.fileName}</td>
                    <td className="py-1.5 pl-2 text-muted">{relativeTime(file.last)}</td>
                    <td className="py-1.5 pl-2 text-right text-muted [font-variant-numeric:tabular-nums]">
                      {file.count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          }
        >
          <div className="mb-4 flex gap-8">
            <div>
              <p className="font-display display-md text-ink">{publishing.last30}</p>
              <p className="mt-1 text-[length:var(--box-prim-type-typography-font-size-12)] text-muted">за 30 дней</p>
            </div>
            <div>
              <p className="font-display display-md text-ink">{publishing.byFile.length}</p>
              <p className="mt-1 text-[length:var(--box-prim-type-typography-font-size-12)] text-muted">файлов-библиотек</p>
            </div>
            <div>
              <p className="font-display display-md text-ink">{publishing.total}</p>
              <p className="mt-1 text-[length:var(--box-prim-type-typography-font-size-12)] text-muted">за всю историю</p>
            </div>
          </div>
          <HBars
            items={publishing.byFile.slice(0, 6).map((file) => ({
              label: file.fileName,
              value: file.count,
              hint: relativeTime(file.last),
            }))}
          />
        </ChartCard>
      ) : null}

      {teams
        // Библиотека публикуется на уровне команды: у отдельной папки своей
        // библиотеки нет, и запрос по её ID вернул бы 404.
        .filter((team) => team.kind !== 'project')
        .map((team) => (
          <TeamLibrary key={team.id} team={team} />
        ))}
    </div>
  )
}

function TeamLibrary({ team }: { team: FigmaTeamRef }) {
  const [summary, setSummary] = useState<FigmaLibrarySummary | 'error' | null>(null)

  useEffect(() => {
    let alive = true
    ipc
      .figmaTeamLibrary(team.id)
      .then((data) => alive && setSummary(data))
      .catch(() => alive && setSummary('error'))
    return () => {
      alive = false
    }
  }, [team.id])

  if (summary === null) {
    return (
      <div className="flex justify-center rounded-card bg-surface py-8">
        <Spinner className="h-4 w-4" />
      </div>
    )
  }

  if (summary === 'error') {
    return (
      <div className="rounded-card bg-surface p-4">
        <h3 className="text-[length:var(--box-prim-type-typography-font-size-14)] font-semibold text-ink">{team.label || team.id}</h3>
        <p className="mt-1 text-[length:var(--box-prim-type-typography-font-size-12)] text-muted">
          Библиотека недоступна: у токена нет прав на library-эндпоинты этой команды либо в ней нет
          опубликованных файлов.
        </p>
      </div>
    )
  }

  const total = summary.componentsCount + summary.componentSetsCount + summary.stylesCount

  if (total === 0) {
    return (
      <div className="rounded-card bg-surface p-4">
        <h3 className="text-[length:var(--box-prim-type-typography-font-size-14)] font-semibold text-ink">{team.label || team.id}</h3>
        <p className="mt-1 text-[length:var(--box-prim-type-typography-font-size-12)] text-muted">В команде нет опубликованной библиотеки.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="viz flex items-center justify-between rounded-card bg-surface p-4">
        <div>
          <h3 className="text-[length:var(--box-prim-type-typography-font-size-14)] font-semibold text-ink">{team.label || team.id}</h3>
          <p className="mt-0.5 text-[length:var(--box-prim-type-typography-font-size-12)] text-muted">
            {summary.lastPublished ? `Публиковалась ${relativeTime(summary.lastPublished)}` : 'Дата публикации неизвестна'}
          </p>
        </div>
        <div className="flex gap-6 text-right">
          <div>
            <p className="font-display display-md text-ink">{summary.componentsCount}</p>
            <p className="mt-1 text-[length:var(--box-prim-type-typography-font-size-12)] text-muted">компонентов</p>
          </div>
          <div>
            <p className="font-display display-md text-ink">{summary.componentSetsCount}</p>
            <p className="mt-1 text-[length:var(--box-prim-type-typography-font-size-12)] text-muted">наборов</p>
          </div>
          <div>
            <p className="font-display display-md text-ink">{summary.stylesCount}</p>
            <p className="mt-1 text-[length:var(--box-prim-type-typography-font-size-12)] text-muted">стилей</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <ChartCard
          title="Состав библиотеки"
          subtitle={`всего опубликовано: ${total}`}
          table={
            <table className="w-full text-[length:var(--box-prim-type-typography-font-size-14)]">
              <tbody>
                <tr className="border-t border-line">
                  <td className="py-1.5 text-ink">Компоненты</td>
                  <td className="py-1.5 pl-2 text-right text-muted">{summary.componentsCount}</td>
                </tr>
                <tr className="border-t border-line">
                  <td className="py-1.5 text-ink">Наборы</td>
                  <td className="py-1.5 pl-2 text-right text-muted">{summary.componentSetsCount}</td>
                </tr>
                <tr className="border-t border-line">
                  <td className="py-1.5 text-ink">Стили</td>
                  <td className="py-1.5 pl-2 text-right text-muted">{summary.stylesCount}</td>
                </tr>
              </tbody>
            </table>
          }
        >
          <Donut
            centerValue={String(total)}
            centerLabel="единиц"
            segments={[
              { label: 'Компоненты', value: summary.componentsCount, color: 'var(--viz-1)' },
              { label: 'Наборы', value: summary.componentSetsCount, color: 'var(--viz-2)' },
              { label: 'Стили', value: summary.stylesCount, color: 'var(--viz-3)' },
            ].filter((segment) => segment.value > 0)}
          />
        </ChartCard>

        <ChartCard
          title="Кто ведёт дизайн-систему"
          subtitle="Публикации по авторам"
          table={
            <table className="w-full text-[length:var(--box-prim-type-typography-font-size-14)]">
              <tbody>
                {summary.byAuthor.map((author) => (
                  <tr key={author.handle} className="border-t border-line">
                    <td className="py-1.5 text-ink">{author.handle}</td>
                    <td className="py-1.5 pl-2 text-right text-muted [font-variant-numeric:tabular-nums]">
                      {author.count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          }
        >
          <HBars
            color="var(--viz-3)"
            items={summary.byAuthor.slice(0, 8).map((author) => ({ label: author.handle, value: author.count }))}
          />
        </ChartCard>
      </div>

      <section className="rounded-card bg-surface p-4">
        <h3 className="mb-3 text-[length:var(--box-prim-type-typography-font-size-14)] font-semibold text-ink">Последние публикации</h3>
        <div className="space-y-1">
          {summary.recent.map((item) => (
            <div key={item.key} className="flex items-center gap-2.5 rounded-control px-2 py-1.5">
              <Avatar src={item.user.img_url} name={item.user.handle} size={22} />
              <span className="min-w-0 flex-1 truncate text-[length:var(--box-prim-type-typography-font-size-14)] text-ink">{item.name}</span>
              <span className="shrink-0 rounded-chip bg-[var(--sunken)] px-2 py-0.5 text-[length:var(--box-prim-type-typography-font-size-12)] text-muted">
                {KIND_LABELS[item.kind]}
              </span>
              <span className="w-[120px] shrink-0 text-right text-[length:var(--box-prim-type-typography-font-size-12)] text-faint">
                {relativeTime(item.updatedAt)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function publicationCadence(events: FigmaEvent[]) {
  const publishes = versionMarks(events).publishes
  const since = Date.now() - 30 * 86_400_000
  const files = new Map<string, { fileKey: string; fileName: string; count: number; last: string }>()
  for (const mark of publishes) {
    const file = files.get(mark.fileKey) ?? { fileKey: mark.fileKey, fileName: mark.fileName, count: 0, last: mark.ts }
    file.count += 1
    if (mark.ts > file.last) file.last = mark.ts
    files.set(mark.fileKey, file)
  }
  return {
    total: publishes.length,
    last30: publishes.filter((mark) => new Date(mark.ts).getTime() >= since).length,
    byFile: [...files.values()].sort((a, b) => b.last.localeCompare(a.last)),
  }
}
