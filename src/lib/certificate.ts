// Zertifikat (D-005, D-006): bestätigt den Schreibverlauf, nicht „ohne KI“. Eine Datei mit Text, Verlauf und Prüfsummen,
// die jede Person auf der Prüfseite öffnen, nachrechnen und abspielen kann.
import { replay, stats, type Op, type Stats } from './recorder'

export type Certificate = {
  format: 'humanwritten-certificate'
  version: 1
  title: string
  /** Beginn des Schreibens und Ausstellung, ISO-Zeit */
  startedAt: string
  issuedAt: string
  text: string
  /** SHA-256 des Texts und des Verlaufs, hexadezimal */
  textHash: string
  logHash: string
  stats: Stats
  log: Op[]
}

export async function sha256(s: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function issue(title: string, startedAt: string, log: Op[], now = new Date()): Promise<Certificate> {
  const text = replay(log)
  return {
    format: 'humanwritten-certificate',
    version: 1,
    title,
    startedAt,
    issuedAt: now.toISOString(),
    text,
    textHash: await sha256(text),
    logHash: await sha256(JSON.stringify(log)),
    stats: stats(log),
    log,
  }
}

/** Kurze Prüfnummer zum Vorlesen und Vergleichen, z. B. „3F2A-91C0-7B44“ */
export function shortId(c: Pick<Certificate, 'logHash'>): string {
  return c.logHash.slice(0, 12).toUpperCase().replace(/(.{4})(?=.)/g, '$1-')
}

export type Check =
  | { ok: true; cert: Certificate }
  | { ok: false; reason: 'format' | 'text' | 'log' | 'replay' | 'stats'; cert?: Certificate }

/**
 * Datei prüfen: Format, Verlauf ergibt den Text, Prüfsummen und Kennzahlen stimmen.
 * Erkennt nachträgliche Änderungen an Text oder Kennzahlen. Einen von Grund auf gefälschten Verlauf erkennt es nicht (S-001).
 */
export async function verify(json: string): Promise<Check> {
  let cert: Certificate
  try {
    cert = JSON.parse(json) as Certificate
  } catch {
    return { ok: false, reason: 'format' }
  }
  if (cert?.format !== 'humanwritten-certificate' || cert.version !== 1 || !Array.isArray(cert.log) || typeof cert.text !== 'string')
    return { ok: false, reason: 'format' }
  if (replay(cert.log) !== cert.text) return { ok: false, reason: 'replay', cert }
  if ((await sha256(cert.text)) !== cert.textHash) return { ok: false, reason: 'text', cert }
  if ((await sha256(JSON.stringify(cert.log))) !== cert.logHash) return { ok: false, reason: 'log', cert }
  if (JSON.stringify(stats(cert.log)) !== JSON.stringify(cert.stats)) return { ok: false, reason: 'stats', cert }
  return { ok: true, cert }
}

/** Zertifikat als Datei speichern: „titel-zertifikat.json“ */
export function downloadCertificate(cert: Certificate) {
  const name = (cert.title.trim() || 'text').replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()
  const blob = new Blob([JSON.stringify(cert)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${name}-zertifikat.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
