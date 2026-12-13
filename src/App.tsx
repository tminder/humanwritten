import { ArrowLeft, FileCheck2, PenLine, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { t, uiLang } from './i18n'
import { issue, verify, type Check } from './lib/certificate'
import { docStore, useDocs } from './lib/docs'
import { replay } from './lib/recorder'
import { CertificateView } from './ui/CertificateView'
import { Editor } from './ui/Editor'

function useRoute(): string[] {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const on = () => setHash(location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return hash.replace(/^#\/?/, '').split('/').filter(Boolean)
}

export default function App() {
  const [view, id] = useRoute()
  useDocs()
  if (view === 't' && id) {
    const doc = docStore.get(id)
    return doc ? <Editor key={doc.id} doc={doc} /> : <NotFound />
  }
  if (view === 'z' && id) return <OwnCertificate id={id} />
  if (view === 'pruefen') return <VerifyPage />
  return <Home />
}

function NotFound() {
  return (
    <main className="page narrow">
      <a href="#/" className="back">
        <ArrowLeft size={18} aria-hidden="true" /> {t('allTexts')}
      </a>
      <p className="card">{t('notFound')}</p>
    </main>
  )
}

function Home() {
  const docs = useDocs()
  return (
    <main className="page narrow">
      <header className="brand">
        <span className="logo" aria-hidden="true">
          <PenLine size={20} />
        </span>
        <span>Human Written</span>
      </header>
      <section className="intro">
        <h1>{t('homeTitle')}</h1>
        <p>{t('homeLead')}</p>
        <div className="actions">
          <button
            className="primary icon-text"
            onClick={() => {
              const doc = docStore.create()
              location.hash = `#/t/${doc.id}`
            }}
          >
            <Plus size={18} aria-hidden="true" /> {t('newText')}
          </button>
          <a className="button icon-text" href="#/pruefen">
            <FileCheck2 size={18} aria-hidden="true" /> {t('verifyCert')}
          </a>
        </div>
      </section>
      {docs.length > 0 && (
        <section>
          <h2>{t('yourTexts')}</h2>
          <ul className="doc-list">
            {docs.map((d) => {
              const chars = replay(d.log).length
              return (
                <li key={d.id}>
                  <a href={`#/t/${d.id}`}>
                    <strong>{d.title.trim() || t('untitled')}</strong>
                    <span className="meta">
                      {t('chars', { n: chars })} · {new Date(d.updatedAt).toLocaleDateString(uiLang() === 'de' ? 'de-CH' : 'en-GB')}
                    </span>
                  </a>
                  <button
                    className="icon"
                    aria-label={t('deleteText')}
                    onClick={() => {
                      if (confirm(t('deleteConfirm'))) docStore.remove(d.id)
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      <p className="hint">{t('localHint')}</p>
    </main>
  )
}

/** Zertifikat für einen eigenen Text: frisch ausstellen und anzeigen */
function OwnCertificate({ id }: { id: string }) {
  const doc = docStore.get(id)
  const [check, setCheck] = useState<Check | null>(null)
  useEffect(() => {
    if (!doc) return
    void issue(doc.title, doc.startedAt, doc.log).then((cert) => setCheck({ ok: true, cert }))
  }, [doc])
  if (!doc) return <NotFound />
  return (
    <main className="page">
      <a href={`#/t/${id}`} className="back no-print">
        <ArrowLeft size={18} aria-hidden="true" /> {t('backToText')}
      </a>
      {check && <CertificateView check={check} own />}
    </main>
  )
}

function VerifyPage() {
  const [check, setCheck] = useState<Check | null>(null)
  const [busy, setBusy] = useState(false)
  const read = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setCheck(await verify(await file.text()))
    setBusy(false)
  }
  return (
    <main className="page">
      <a href="#/" className="back no-print">
        <ArrowLeft size={18} aria-hidden="true" /> {t('allTexts')}
      </a>
      <h1>{t('verifyTitle')}</h1>
      <p>{t('verifyLead')}</p>
      <label
        className="dropzone no-print"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          void read(e.dataTransfer.files[0])
        }}
      >
        <FileCheck2 size={22} aria-hidden="true" />
        <span>{busy ? t('checking') : t('chooseFile')}</span>
        <input type="file" accept=".json,application/json" onChange={(e) => void read(e.target.files?.[0])} />
      </label>
      {check && <CertificateView check={check} own={false} />}
    </main>
  )
}
