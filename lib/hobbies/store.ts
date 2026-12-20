'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { todayIso } from '@/lib/date'
import { safeGet, safeRemove, safeSet } from '@/lib/progress/storage'
import { cycleStatus } from './analytics'
import { MORNING_HABITS } from './morning'
import { emptyHobbyBlob } from './types'
import type { HobbyItem, HobbyStateBlob, HobbyStatus } from './types'

export const HOBBIES_STORAGE_KEY = 'aeg.hobbies.v1'

function makeId(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24)
  const suffix =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)
  return slug ? `${slug}-${suffix}` : `work-${suffix}`
}

interface HobbyActions {
  addWork: (title: string, category?: string) => HobbyItem | null
  ensureMorningHabits: () => void
  updateWork: (id: string, patch: { title?: string; category?: string }) => void
  removeWork: (id: string) => void
  setEntry: (workId: string, date: string, status: HobbyStatus | undefined) => void
  cycleEntry: (workId: string, date: string) => void
  reset: () => void
}

export type HobbyState = HobbyStateBlob & HobbyActions

export const useHobbies = create<HobbyState>()(
  persist(
    (set) => ({
      ...emptyHobbyBlob(),

      addWork: (title, category) => {
        const cleanTitle = title.trim()
        if (!cleanTitle) return null
        const cleanCategory = category?.trim() || undefined
        const item: HobbyItem = {
          id: makeId(cleanTitle),
          title: cleanTitle,
          ...(cleanCategory ? { category: cleanCategory } : {}),
          createdAt: todayIso(),
        }
        set((s) => ({
          items: [...s.items, item],
        }))
        return item
      },

      ensureMorningHabits: () =>
        set((s) => {
          if (s.morningSeeded) return s
          const existing = new Set(s.items.map((item) => item.id))
          const today = todayIso()
          const additions: HobbyItem[] = MORNING_HABITS.filter((h) => !existing.has(h.id)).map(
            (h) => ({
              id: h.id,
              title: h.title,
              category: h.category,
              createdAt: today,
            }),
          )
          return {
            items: [...additions, ...s.items],
            morningSeeded: true,
          }
        }),

      updateWork: (id, patch) =>
        set((s) => ({
          items: s.items.map((item) => {
            if (item.id !== id) return item
            const nextTitle = patch.title !== undefined ? patch.title.trim() || item.title : item.title
            const nextCategory =
              patch.category !== undefined ? patch.category.trim() || undefined : item.category
            const updated: HobbyItem = {
              id: item.id,
              title: nextTitle,
              createdAt: item.createdAt,
              ...(nextCategory ? { category: nextCategory } : {}),
            }
            return updated
          }),
        })),

      removeWork: (id) =>
        set((s) => {
          const nextEntries = { ...s.entries }
          delete nextEntries[id]
          return {
            items: s.items.filter((item) => item.id !== id),
            entries: nextEntries,
          }
        }),

      setEntry: (workId, date, status) =>
        set((s) => {
          const workMap = { ...(s.entries[workId] ?? {}) }
          if (status === undefined) {
            delete workMap[date]
          } else {
            workMap[date] = status
          }
          const nextEntries = { ...s.entries }
          if (Object.keys(workMap).length === 0) {
            delete nextEntries[workId]
          } else {
            nextEntries[workId] = workMap
          }
          return { entries: nextEntries }
        }),

      cycleEntry: (workId, date) =>
        set((s) => {
          const workMap = { ...(s.entries[workId] ?? {}) }
          const next = cycleStatus(workMap[date])
          if (next === undefined) {
            delete workMap[date]
          } else {
            workMap[date] = next
          }
          const nextEntries = { ...s.entries }
          if (Object.keys(workMap).length === 0) {
            delete nextEntries[workId]
          } else {
            nextEntries[workId] = workMap
          }
          return { entries: nextEntries }
        }),

      reset: () => {
        safeRemove(HOBBIES_STORAGE_KEY)
        set(emptyHobbyBlob())
      },
    }),
    {
      name: HOBBIES_STORAGE_KEY,
      storage: createJSONStorage(() => ({
        getItem: safeGet,
        setItem: safeSet,
        removeItem: safeRemove,
      })),
      partialize: (s) => ({
        version: s.version,
        items: s.items,
        entries: s.entries,
        morningSeeded: s.morningSeeded,
      }),
    },
  ),
)
