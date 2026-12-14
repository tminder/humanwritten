// Schreibverlauf (D-003): Jede Änderung am Text wird als kleiner Schritt mit Zeit gespeichert.
// Reine Funktionen ohne Oberfläche und Speicher, damit Aufzeichnen, Abspielen und Auswerten in tests/ geprüft werden können.

/**
 * Art eines Schritts.
 * type = getippt (auch Löschen, Autokorrektur einzelner Wörter) · own = eigener Text eingefügt (vorher hier kopiert oder ausgeschnitten)
 * · big = grosse Einfügung ohne Einfügen-Befehl (z. B. Erweiterung, Diktat, Textbaustein) · away = Fenster verlassen (Dauer in `del`)
 */
export type OpKind = 'type' | 'own' | 'big' | 'away'

/** Ein Schritt: [ms seit Beginn, Position, Anzahl gelöschter Zeichen, eingefügter Text, Art]. Kompakt, weil es Tausende werden. */
export type Op = [t: number, pos: number, del: number, ins: string, kind: OpKind]

/** Ab so vielen Zeichen auf einmal gilt eine Eingabe ohne Einfügen-Befehl als „grosse Einfügung“ (D-004) */
export const BIG_INSERT = 20

/** Unterschied zwischen altem und neuem Text als ein Schritt: gemeinsamer Anfang und gemeinsames Ende bleiben */
export function diff(before: string, after: string): { pos: number; del: number; ins: string } | null {
  if (before === after) return null
  let start = 0
  const max = Math.min(before.length, after.length)
  while (start < max && before[start] === after[start]) start++
  let endB = before.length
  let endA = after.length
  while (endB > start && endA > start && before[endB - 1] === after[endA - 1]) {
    endB--
    endA--
  }
  return { pos: start, del: endB - start, ins: after.slice(start, endA) }
}

export function apply(text: string, op: Op): string {
  if (op[4] === 'away') return text
  return text.slice(0, op[1]) + op[3] + text.slice(op[1] + op[2])
}

/** Text nach den ersten `count` Schritten (zum Abspielen) */
export function replay(log: Op[], count = log.length): string {
  let text = ''
  for (let i = 0; i < count && i < log.length; i++) text = apply(text, log[i])
  return text
}

/**
 * Schritt für eine Änderung im Editor bestimmen.
 * `ownClips` = Texte, die in diesem Editor kopiert oder ausgeschnitten wurden; nur die dürfen eingefügt werden (D-004).
 */
export function classify(change: { del: number; ins: string }, pasted: boolean): OpKind {
  if (pasted) return 'own'
  return change.ins.length >= BIG_INSERT ? 'big' : 'type'
}

export type Stats = {
  /** Zeit zwischen erstem und letztem Schritt */
  totalMs: number
  /** Zeit mit Schreiben: Pausen über 2 Minuten zählen nicht */
  activeMs: number
  /** Arbeitsblöcke, getrennt durch Pausen über 30 Minuten */
  sessions: number
  /** Schritte (Tastendrücke, Löschungen, Korrekturen) */
  steps: number
  typedChars: number
  deletedChars: number
  /** Eigener Text, der verschoben oder kopiert wurde */
  ownPastedChars: number
  /** Grosse Einfügungen ohne Einfügen-Befehl: Anzahl und Zeichen */
  bigInserts: number
  bigInsertChars: number
  /** Fenster verlassen: wie oft und wie lange */
  awayCount: number
  awayMs: number
  /** Getippte Zeichen pro Minute: Mittel über die aktive Zeit und schnellste Minute */
  avgCpm: number
  maxCpm: number
  finalChars: number
}

const ACTIVE_GAP = 2 * 60_000
const SESSION_GAP = 30 * 60_000

export function stats(log: Op[]): Stats {
  const s: Stats = {
    totalMs: 0,
    activeMs: 0,
    sessions: 0,
    steps: 0,
    typedChars: 0,
    deletedChars: 0,
    ownPastedChars: 0,
    bigInserts: 0,
    bigInsertChars: 0,
    awayCount: 0,
    awayMs: 0,
    avgCpm: 0,
    maxCpm: 0,
    finalChars: replay(log).length,
  }
  let last: number | null = null
  const perMinute = new Map<number, number>()
  for (const [t, , del, ins, kind] of log) {
    if (kind === 'away') {
      s.awayCount++
      s.awayMs += del
      continue
    }
    if (last === null || t - last > SESSION_GAP) s.sessions++
    if (last !== null && t - last <= ACTIVE_GAP) s.activeMs += t - last
    last = t
    s.steps++
    s.deletedChars += del
    if (kind === 'type') {
      s.typedChars += ins.length
      const m = Math.floor(t / 60_000)
      perMinute.set(m, (perMinute.get(m) ?? 0) + ins.length)
    } else if (kind === 'own') s.ownPastedChars += ins.length
    else if (kind === 'big') {
      s.bigInserts++
      s.bigInsertChars += ins.length
    }
  }
  const timed = log.filter((o) => o[4] !== 'away')
  if (timed.length) s.totalMs = timed[timed.length - 1][0] - timed[0][0]
  s.avgCpm = s.activeMs > 0 ? Math.round(s.typedChars / (s.activeMs / 60_000)) : 0
  s.maxCpm = Math.max(0, ...perMinute.values())
  return s
}

/** Ein Punkt der Verlaufskurve: aktive Schreibzeit in ms und Länge des Texts in diesem Moment */
export type CurvePoint = [t: number, chars: number]

export type Curve = {
  points: CurvePoint[]
  /** Vermerke auf der Zeitachse: grosse Einfügung, Fenster verlassen, neuer Arbeitsblock */
  marks: { t: number; kind: 'big' | 'away' | 'session' }[]
  /** Länge der Zeitachse (aktive Schreibzeit) und längster Stand des Texts */
  activeMs: number
  maxChars: number
}

/**
 * Verlaufskurve fürs Zertifikat (D-012): Länge des Texts über die aktive Schreibzeit.
 * Pausen über 2 Minuten werden wie in `stats()` weggelassen, damit Texte über mehrere Tage lesbar bleiben;
 * neue Arbeitsblöcke erscheinen als Vermerk. Höchstens `maxPoints` Punkte, damit die Grafik klein bleibt.
 */
export function curve(log: Op[], maxPoints = 240): Curve {
  const all: CurvePoint[] = []
  const marks: Curve['marks'] = []
  let clock = 0
  let last: number | null = null
  let chars = 0
  let maxChars = 0
  for (const [t, , del, ins, kind] of log) {
    if (kind === 'away') {
      marks.push({ t: clock, kind: 'away' })
      continue
    }
    if (last !== null) {
      const gap = t - last
      if (gap <= ACTIVE_GAP) clock += gap
      else if (gap > SESSION_GAP) marks.push({ t: clock, kind: 'session' })
    }
    last = t
    chars += ins.length - del
    maxChars = Math.max(maxChars, chars)
    if (kind === 'big') marks.push({ t: clock, kind: 'big' })
    all.push([clock, chars])
  }
  // Ausdünnen: gleichmässig verteilte Punkte, der letzte immer dabei
  const step = Math.max(1, Math.ceil(all.length / maxPoints))
  const points = all.filter((_, i) => i % step === 0 || i === all.length - 1)
  return { points, marks, activeMs: clock, maxChars }
}
