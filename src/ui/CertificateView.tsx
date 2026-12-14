// Zertifikat anzeigen (D-005, D-006, D-012): vorne eine Urkunde mit Verlaufskurve und drei Zahlen, die auch Laien lesen;
// Text und Abspielen darunter; alle Kennzahlen und die Grenzen des Zertifikats aufklappbar für Prüfende.
import { CheckCircle2, Download, Printer, XCircle } from 'lucide-react'
import { t, uiLang } from '../i18n'
import { downloadCertificate as download, shortId, type Check } from '../lib/certificate'
import { Curve } from './Curve'
import { Replay } from './Replay'
import { Highlights, StatsTable } from './StatsView'

const fmt = (iso: string) => new Date(iso).toLocaleString(uiLang() === 'de' ? 'de-CH' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })

export function CertificateView({ check, own }: { check: Check; own: boolean }) {
  const cert = check.cert
  return (
    <article className="certificate">
      {check.ok ? (
        <p className="verdict ok no-print">
          <CheckCircle2 size={20} aria-hidden="true" /> {t(own ? 'verdictOwn' : 'verdictOk')}
        </p>
      ) : (
        <p className="verdict bad">
          <XCircle size={20} aria-hidden="true" /> {t(`fail_${check.reason}`)}
        </p>
      )}
      {cert && (
        <>
          <section className="diploma">
            <header>
              <p className="kicker">{t('certKicker')}</p>
              <h1>{cert.title.trim() || t('untitled')}</h1>
              <p className="meta">{t('certMeta', { start: fmt(cert.startedAt), issued: fmt(cert.issuedAt) })}</p>
            </header>
            <Curve log={cert.log} />
            <Highlights s={cert.stats} />
            <p className="summary">{t('certSummary')}</p>
            <footer className="meta">
              <span>Human Written</span>
              <span>
                {t('checkNumber')} <code>{shortId(cert)}</code>
              </span>
            </footer>
          </section>
          {own && (
            <div className="actions no-print">
              <button className="primary icon-text" onClick={() => download(cert)}>
                <Download size={18} aria-hidden="true" /> {t('downloadCert')}
              </button>
              <button className="icon-text" onClick={() => window.print()}>
                <Printer size={18} aria-hidden="true" /> {t('print')}
              </button>
            </div>
          )}
          {own && <p className="hint no-print">{t('shareHint')}</p>}
          <h2>{t('textTitle')}</h2>
          <div className="final-text">{cert.text}</div>
          <h2 className="no-print">{t('replayTitle')}</h2>
          <div className="no-print">
            <Replay log={cert.log} />
          </div>
          <details className="for-checkers">
            <summary>{t('detailsTitle')}</summary>
            <section className="claims">
              <div>
                <h2>{t('confirmsTitle')}</h2>
                <p>{t('confirms')}</p>
              </div>
              <div>
                <h2>{t('notConfirmsTitle')}</h2>
                <p>{t('notConfirms')}</p>
              </div>
            </section>
            <StatsTable s={cert.stats} />
          </details>
        </>
      )}
    </article>
  )
}
