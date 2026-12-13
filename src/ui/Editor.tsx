// Editor (D-003, D-004): zeichnet jede Änderung auf, sperrt Einfügen von aussen und Ablegen, merkt sich Zeit ausserhalb des Fensters.
import { ArrowLeft, Award } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { t } from '../i18n'
import { docStore, type Doc } from '../lib/docs'
import { classify, diff, replay, stats, type Op } from '../lib/recorder'
import { StatsLine } from './StatsView'

/** Zeit ausserhalb des Fensters erst ab 2 Sekunden festhalten (kurzes Antippen anderer Fenster zählt nicht) */
const AWAY_MIN_MS = 2000

export function Editor({ doc }: { doc: Doc }) {
  const [log, setLog] = useState<Op[]>(doc.log)
  const [title, setTitle] = useState(doc.title)
  const [notice, setNotice] = useState<string | null>(null)
  const [value, setValue] = useState(() => replay(doc.log))
  const text = useRef(value)
  const ownClips = useRef(new Set<string>())
  const pastingOwn = useRef(false)
  const logRef = useRef(log)
  useEffect(() => {
    logRef.current = log
  }, [log])
  const start = Date.parse(doc.startedAt)
  const now = () => Date.now() - start

  const push = (op: Op) => setLog((l) => [...l, op])

  // Speichern höchstens einmal pro Sekunde, beim Verlassen sofort
  useEffect(() => {
    const timer = window.setTimeout(() => docStore.update(doc.id, { log, title }), 1000)
    return () => window.clearTimeout(timer)
  }, [log, title, doc.id])
  useEffect(() => () => docStore.update(doc.id, { log: logRef.current }), [doc.id])

  // Fenster verlassen (anderer Tab, anderes Programm): Dauer als eigener Schritt
  useEffect(() => {
    let awaySince: number | null = null
    const leave = () => {
      if (awaySince === null) awaySince = Date.now()
    }
    const back = () => {
      if (awaySince === null) return
      const ms = Date.now() - awaySince
      awaySince = null
      if (ms >= AWAY_MIN_MS && logRef.current.length) push([now(), 0, ms, '', 'away'])
    }
    const vis = () => (document.visibilityState === 'hidden' ? leave() : back())
    window.addEventListener('blur', leave)
    window.addEventListener('focus', back)
    document.addEventListener('visibilitychange', vis)
    return () => {
      window.removeEventListener('blur', leave)
      window.removeEventListener('focus', back)
      document.removeEventListener('visibilitychange', vis)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 4000)
    return () => window.clearTimeout(timer)
  }, [notice])

  const s = stats(log)

  return (
    <main className="page editor-page">
      <header className="bar">
        <a href="#/" className="back">
          <ArrowLeft size={18} aria-hidden="true" /> {t('allTexts')}
        </a>
        <a className="button primary" href={`#/z/${doc.id}`} aria-disabled={!value.trim()} onClick={() => docStore.update(doc.id, { log, title })}>
          <Award size={18} aria-hidden="true" /> {t('issue')}
        </a>
      </header>
      <input className="title" value={title} placeholder={t('titlePlaceholder')} aria-label={t('titleLabel')} onChange={(e) => setTitle(e.target.value)} />
      <textarea
        className="writer"
        value={value}
        aria-label={t('textLabel')}
        placeholder={t('textPlaceholder')}
        autoFocus
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="sentences"
        spellCheck
        onCopy={() => {
          const sel = window.getSelection()?.toString()
          if (sel) ownClips.current.add(sel)
        }}
        onCut={(e) => {
          const el = e.currentTarget
          const sel = el.value.slice(el.selectionStart, el.selectionEnd)
          if (sel) ownClips.current.add(sel)
        }}
        onPaste={(e) => {
          const pasted = e.clipboardData.getData('text/plain')
          if (ownClips.current.has(pasted)) {
            pastingOwn.current = true
            return
          }
          e.preventDefault()
          setNotice(t('pasteBlocked'))
        }}
        onDrop={(e) => {
          e.preventDefault()
          setNotice(t('dropBlocked'))
        }}
        onChange={(e) => {
          const next = e.target.value
          const change = diff(text.current, next)
          text.current = next
          setValue(next)
          if (!change) return
          const kind = classify(change, pastingOwn.current)
          pastingOwn.current = false
          push([now(), change.pos, change.del, change.ins, kind])
          if (kind === 'big') setNotice(t('bigInsertNoted'))
        }}
      />
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <StatsLine s={s} />
    </main>
  )
}
