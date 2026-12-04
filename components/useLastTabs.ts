'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { type NavWorkspace, landingFor, tabFor, workspaceFor } from '@/lib/nav'

const KEY = 'unyfide:last-tabs'
const EVENT = 'unyfide:last-tabs'

function readRaw(): string {
  try {
    return window.localStorage.getItem(KEY) ?? '{}'
  } catch {
    return '{}'
  }
}

function parse(raw: string): Record<string, string> {
  try {
    const parsed: unknown = JSON.parse(raw)
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, string>) : {}
  } catch {
    return {}
  }
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

/**
 * Where each workspace should land: the tab you last had open in it.
 *
 * Switching from Interview Prep to Plan and back returns you to System Design,
 * not to DSA — the workspace keeps your place, the way a browser window keeps
 * its tabs. Only the tab is remembered, never a page deeper inside it, so the
 * landing is always somewhere the nav itself marks.
 *
 * The server always renders the first tab (it cannot see storage), and the
 * remembered one takes over after hydration. A remembered href that is no
 * longer one of the workspace's tabs is ignored. Storage that throws (private
 * mode, blocked site data) just means no memory.
 */
export function useLastTabs(pathname: string): (workspace: NavWorkspace) => string {
  const raw = useSyncExternalStore(subscribe, readRaw, () => '{}')

  // Record where you are. Storage is the external system here; the snapshot
  // above picks the change up through the event.
  useEffect(() => {
    const workspace = workspaceFor(pathname)
    const tab = workspace ? tabFor(pathname, workspace) : undefined
    if (!workspace || !tab) return
    const stored = parse(readRaw())
    if (stored[workspace.id] === tab.href) return
    stored[workspace.id] = tab.href
    try {
      window.localStorage.setItem(KEY, JSON.stringify(stored))
      window.dispatchEvent(new Event(EVENT))
    } catch {
      // No storage, no memory — the first tab is a fine landing.
    }
  }, [pathname])

  const last = parse(raw)
  return (workspace) => {
    const remembered = last[workspace.id]
    return remembered && workspace.tabs.some((t) => t.href === remembered)
      ? remembered
      : landingFor(workspace)
  }
}
