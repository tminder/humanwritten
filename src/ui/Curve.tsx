// Verlaufskurve (D-012): Länge des Texts über die aktive Schreibzeit, mit Vermerken. Auf einen Blick lesbar, auch für Laien.
import { t } from '../i18n'
import { curve, type Op } from '../lib/recorder'

const W = 600
const H = 140

export function Curve({ log }: { log: Op[] }) {
  const c = curve(log)
  const n = c.points.length
  const x = (time: number, i: number) => (c.activeMs > 0 ? (time / c.activeMs) * W : n > 1 ? (i / (n - 1)) * W : W)
  const y = (chars: number) => H - 4 - (c.maxChars > 0 ? (chars / c.maxChars) * (H - 12) : 0)
  const line = c.points.map(([time, chars], i) => `${x(time, i).toFixed(1)},${y(chars).toFixed(1)}`)
  const area = n ? `0,${H} ${line.join(' ')} ${W},${H}` : ''
  const markX = (time: number) => (c.activeMs > 0 ? (time / c.activeMs) * W : W)
  const has = (kind: string) => c.marks.some((m) => m.kind === kind)
  return (
    <figure className="curve">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={t('curveLabel')}>
        {n > 0 && <polygon className="area" points={area} />}
        {n > 0 && <polyline className="line" points={line.join(' ')} vectorEffect="non-scaling-stroke" />}
        {c.marks.map((m, i) => (
          <line
            key={i}
            className={`mark ${m.kind}`}
            x1={markX(m.t)}
            x2={markX(m.t)}
            y1={m.kind === 'away' ? H - 14 : 0}
            y2={H}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <figcaption>
        <span>{t('curveHint', { min: Math.round(c.activeMs / 60_000) })}</span>
        {has('session') && <span className="key session">{t('curveSession')}</span>}
        {has('big') && <span className="key big">{t('curveBig')}</span>}
        {has('away') && <span className="key away">{t('curveAway')}</span>}
      </figcaption>
    </figure>
  )
}
