import { t } from '../i18n'
import type { Stats } from '../lib/recorder'

const minutes = (ms: number) => Math.round(ms / 60_000)

/** Kurze Zeile unter dem Editor */
export function StatsLine({ s }: { s: Stats }) {
  return (
    <p className="stats-line">
      {t('chars', { n: s.finalChars })} · {t('activeMin', { n: minutes(s.activeMs) })} · {t('bigInserts', { n: s.bigInserts })} ·{' '}
      {t('awayTimes', { n: s.awayCount })}
    </p>
  )
}

/** Alle Kennzahlen des Zertifikats */
export function StatsTable({ s }: { s: Stats }) {
  const rows: [string, string, boolean?][] = [
    [t('st_final'), t('chars', { n: s.finalChars })],
    [t('st_typed'), t('chars', { n: s.typedChars })],
    [t('st_deleted'), t('chars', { n: s.deletedChars })],
    [t('st_active'), t('minutesN', { n: minutes(s.activeMs) })],
    [t('st_total'), t('minutesN', { n: minutes(s.totalMs) })],
    [t('st_sessions'), String(s.sessions)],
    // Mittel erst ab einer Minute aktiver Zeit, sonst ergeben kurze Texte unrealistische Werte
    [t('st_speed'), s.activeMs >= 60_000 ? t('cpm', { avg: s.avgCpm, max: s.maxCpm }) : t('cpmShort', { max: s.maxCpm })],
    [t('st_own'), t('chars', { n: s.ownPastedChars })],
    [t('st_big'), t('bigDetail', { n: s.bigInserts, chars: s.bigInsertChars }), s.bigInserts > 0],
    [t('st_away'), t('awayDetail', { n: s.awayCount, min: minutes(s.awayMs) })],
  ]
  return (
    <dl className="stats">
      {rows.map(([k, v, warn]) => (
        <div key={k} className={warn ? 'warn' : ''}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
