// Verlauf abspielen (D-006): Wer das Zertifikat prüft, sieht den Text so entstehen, wie er geschrieben wurde.
import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { t } from '../i18n'
import { replay, type Op } from '../lib/recorder'

/** Pausen beim Abspielen auf höchstens 1 Sekunde kürzen, damit lange Unterbrechungen nicht stören */
const MAX_PAUSE = 1000
const SPEEDS = [1, 5, 25]

export function Replay({ log }: { log: Op[] }) {
  const [step, setStep] = useState(log.length)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(5)
  const raf = useRef(0)

  useEffect(() => {
    if (!playing) return
    let i = step
    let clock = 0
    let last = performance.now()
    const tick = (now: number) => {
      clock += (now - last) * speed
      last = now
      // Schritte nachholen, deren (gekürzte) Zeit erreicht ist
      while (i < log.length) {
        const gap = i === 0 ? 0 : Math.min(MAX_PAUSE, log[i][0] - log[i - 1][0])
        if (clock < gap) break
        clock -= gap
        i++
      }
      setStep(i)
      if (i >= log.length) {
        setPlaying(false)
        return
      }
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, speed, log])

  const text = replay(log, step)
  return (
    <section className="replay">
      <div className="replay-controls">
        <button
          className="icon-text"
          onClick={() => {
            // Am Ende von vorne beginnen
            if (!playing && step >= log.length) setStep(0)
            setPlaying((p) => !p)
          }}
          aria-label={playing ? t('pause') : t('play')}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
          {playing ? t('pause') : t('play')}
        </button>
        <input
          type="range"
          min={0}
          max={log.length}
          value={step}
          aria-label={t('replayPosition')}
          onChange={(e) => {
            setPlaying(false)
            setStep(Number(e.target.value))
          }}
        />
        <div className="speeds" role="group" aria-label={t('speed')}>
          {SPEEDS.map((v) => (
            <button key={v} className={v === speed ? 'on' : ''} aria-pressed={v === speed} onClick={() => setSpeed(v)}>
              {v}×
            </button>
          ))}
        </div>
      </div>
      <div className="replay-text" aria-live="off">
        {text}
        {step < log.length && <span className="caret" aria-hidden="true" />}
      </div>
    </section>
  )
}
