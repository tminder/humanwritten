import { describe, expect, it } from 'vitest'
import { BIG_INSERT, classify, diff, curve, replay, stats, type Op } from '../src/lib/recorder'

/** Text Zeichen für Zeichen tippen, alle `ms` Millisekunden ein Zeichen */
function typed(text: string, start = 0, ms = 200, at = 0): Op[] {
  return [...text].map((ch, i) => [start + i * ms, at + i, 0, ch, 'type'] as Op)
}

describe('diff', () => {
  it('erkennt Tippen, Löschen und Ersetzen', () => {
    expect(diff('Hallo', 'Hallo!')).toEqual({ pos: 5, del: 0, ins: '!' })
    expect(diff('Hallo', 'Hallo')).toBeNull()
    expect(diff('Hallo Welt', 'Hallo')).toEqual({ pos: 5, del: 5, ins: '' })
    expect(diff('Das ist gut', 'Das war gut')).toEqual({ pos: 4, del: 3, ins: 'war' })
    // Gleiche Buchstaben: eindeutig vorne angefügt
    expect(diff('aa', 'aaa')).toEqual({ pos: 2, del: 0, ins: 'a' })
  })
})

describe('replay', () => {
  it('ergibt den Text Schritt für Schritt', () => {
    const log: Op[] = [...typed('Hallo Welt'), [3000, 6, 4, 'Zürich', 'type'], [4000, 0, 0, '', 'away']]
    expect(replay(log)).toBe('Hallo Zürich')
    expect(replay(log, 5)).toBe('Hallo')
  })
})

describe('classify', () => {
  it('trennt Tippen, eigenes Einfügen und grosse Einfügungen', () => {
    expect(classify({ del: 0, ins: 'a' }, false)).toBe('type')
    expect(classify({ del: 0, ins: 'x'.repeat(BIG_INSERT) }, false)).toBe('big')
    expect(classify({ del: 0, ins: 'x'.repeat(200) }, true)).toBe('own')
  })
})

describe('stats', () => {
  it('zählt Zeiten, Zeichen, Einfügungen und Abwesenheit', () => {
    const log: Op[] = [
      ...typed('Hallo', 0, 1000), // 5 Zeichen in 4 Sekunden
      [5000, 5, 0, ' ein langer eingefügter Textblock', 'big'],
      [6000, 0, 5, '', 'type'],
      [7000, 0, 0, 'Hallo', 'own'],
      [8000, 0, 30_000, '', 'away'],
      // nach 40 Minuten Pause: neuer Block, Pause zählt nicht als aktive Zeit
      [7000 + 40 * 60_000, 0, 0, 'X', 'type'],
    ]
    const s = stats(log)
    expect(s.sessions).toBe(2)
    expect(s.activeMs).toBe(7000)
    expect(s.totalMs).toBe(7000 + 40 * 60_000)
    expect(s.typedChars).toBe(6)
    expect(s.deletedChars).toBe(5)
    expect(s.bigInserts).toBe(1)
    expect(s.ownPastedChars).toBe(5)
    expect(s.awayCount).toBe(1)
    expect(s.awayMs).toBe(30_000)
    expect(s.finalChars).toBe(replay(log).length)
    expect(s.maxCpm).toBe(5)
  })

  it('leerer Verlauf', () => {
    expect(stats([]).steps).toBe(0)
  })
})

describe('curve', () => {
  it('Textlänge über die aktive Zeit, lange Pausen weggelassen, Vermerke', () => {
    const log: Op[] = [
      ...typed('Hallo', 0, 1000),
      [5000, 5, 0, ' ein langer eingefügter Textblock', 'big'],
      [6000, 0, 5, '', 'type'],
      [8000, 0, 30_000, '', 'away'],
      [7000 + 40 * 60_000, 0, 0, 'X', 'type'],
    ]
    const c = curve(log)
    expect(c.activeMs).toBe(stats(log).activeMs)
    expect(c.points.at(-1)).toEqual([c.activeMs, replay(log).length])
    expect(c.maxChars).toBe(5 + ' ein langer eingefügter Textblock'.length)
    expect(c.marks.map((m) => m.kind)).toEqual(['big', 'away', 'session'])
  })

  it('dünnt lange Verläufe aus und behält den letzten Punkt', () => {
    const log = typed('x'.repeat(1000), 0, 100)
    const c = curve(log, 100)
    expect(c.points.length).toBeLessThanOrEqual(101)
    expect(c.points.at(-1)).toEqual([99_900, 1000])
  })

  it('leerer Verlauf', () => {
    expect(curve([])).toEqual({ points: [], marks: [], activeMs: 0, maxChars: 0 })
  })
})
