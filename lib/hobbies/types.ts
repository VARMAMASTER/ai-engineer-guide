export type HobbyStatus = 'tick' | 'cross'

export interface HobbyItem {
  id: string
  title: string
  category?: string
  createdAt: string
}

/** Map of workId -> { 'YYYY-MM-DD': 'tick' | 'cross' }. */
export type HobbyEntries = Record<string, Record<string, HobbyStatus>>

export interface HobbyStateBlob {
  version: 1
  items: HobbyItem[]
  entries: HobbyEntries
  morningSeeded?: boolean
}

export function emptyHobbyBlob(): HobbyStateBlob {
  return {
    version: 1,
    items: [],
    entries: {},
    morningSeeded: false,
  }
}
