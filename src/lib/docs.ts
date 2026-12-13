// Texte auf diesem Gerät (D-007): localStorage, ein Eintrag pro Text mit Verlauf. Später optional Supabase (F-003).
import { useSyncExternalStore } from 'react'
import type { Op } from './recorder'

export type Doc = { id: string; title: string; startedAt: string; updatedAt: string; log: Op[] }

const KEY = 'hw:docs1'
let docs: Doc[] = load()
const listeners = new Set<() => void>()

function load(): Doc[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Doc[]
  } catch {
    return []
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(docs))
  } catch {
    // Speicher voll: Text bleibt bis zum Schliessen erhalten (S-003)
  }
  listeners.forEach((l) => l())
}

export const docStore = {
  all: () => docs,
  get: (id: string) => docs.find((d) => d.id === id),
  create(): Doc {
    const now = new Date().toISOString()
    const doc: Doc = { id: crypto.randomUUID(), title: '', startedAt: now, updatedAt: now, log: [] }
    docs = [doc, ...docs]
    save()
    return doc
  },
  update(id: string, patch: Partial<Pick<Doc, 'title' | 'log'>>) {
    docs = docs.map((d) => (d.id === id ? { ...d, ...patch, updatedAt: new Date().toISOString() } : d))
    save()
  },
  remove(id: string) {
    docs = docs.filter((d) => d.id !== id)
    save()
  },
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}

export function useDocs(): Doc[] {
  return useSyncExternalStore(docStore.subscribe, docStore.all)
}
