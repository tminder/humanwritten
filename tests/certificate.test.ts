import { describe, expect, it } from 'vitest'
import { issue, shortId, verify } from '../src/lib/certificate'
import type { Op } from '../src/lib/recorder'

const log: Op[] = [...'Mein Text'].map((ch, i) => [i * 300, i, 0, ch, 'type'] as Op)

describe('Zertifikat', () => {
  it('ausstellen und unverändert prüfen', async () => {
    const c = await issue('Aufsatz', '2026-12-01T09:00:00.000Z', log)
    expect(c.text).toBe('Mein Text')
    expect(shortId(c)).toMatch(/^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/)
    expect(await verify(JSON.stringify(c))).toEqual({ ok: true, cert: c })
  })

  it('erkennt geänderten Text, geänderte Kennzahlen und kaputte Dateien', async () => {
    const c = await issue('Aufsatz', '2026-12-01T09:00:00.000Z', log)
    expect((await verify(JSON.stringify({ ...c, text: 'Anderer Text' }))).ok).toBe(false)
    expect(await verify(JSON.stringify({ ...c, text: 'Anderer Text' }))).toMatchObject({ reason: 'replay' })
    expect(await verify(JSON.stringify({ ...c, stats: { ...c.stats, bigInserts: 0, typedChars: 9999 } }))).toMatchObject({ reason: 'stats' })
    expect(await verify(JSON.stringify({ ...c, textHash: 'abc' }))).toMatchObject({ reason: 'text' })
    expect(await verify('kein json')).toEqual({ ok: false, reason: 'format' })
    expect(await verify('{"format":"etwas"}')).toEqual({ ok: false, reason: 'format' })
  })
})
