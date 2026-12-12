'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/db/client'
import { DB_CONFIGURED } from '@/lib/db/env'
import { useUser } from '@/lib/auth/useUser'

export interface ClientProfile {
  displayName: string | null
  targetRole: string | null
}

const listeners = new Set<() => void>()

/** Tell mounted TopBar / TodayAccountBar instances to re-read `learn_profile`. */
export function notifyProfileUpdated(): void {
  for (const fn of listeners) fn()
}

export function useProfile(): { profile: ClientProfile | null; ready: boolean } {
  const { user, ready: userReady } = useUser()
  const userId = user?.id ?? null
  const [state, setState] = useState<{ userId: string | null; profile: ClientProfile | null }>({
    userId: null,
    profile: null,
  })
  const [bump, setBump] = useState(0)

  useEffect(() => {
    const listener = () => setBump((n) => n + 1)
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }, [])

  useEffect(() => {
    if (!DB_CONFIGURED || !userReady || !userId) return

    let live = true
    const supabase = createClient()

    void (async () => {
      try {
        const { data } = await supabase
          .from('learn_profile')
          .select('display_name, target_role')
          .maybeSingle<{ display_name: string | null; target_role: string | null }>()

        if (!live) return
        let displayName = data?.display_name ?? null
        const targetRole = data?.target_role ?? null

        // If the user registered with a name before their profile row had one,
        // promote it once into `learn_profile` so the UI only reads Postgres.
        if (!displayName) {
          const { data: authData } = await supabase.auth.getUser()
          const metaName = authData.user?.user_metadata?.display_name
          if (typeof metaName === 'string' && metaName.trim()) {
            displayName = metaName.trim().slice(0, 80)
            await supabase
              .from('learn_profile')
              .upsert(
                { user_id: userId, display_name: displayName, updated_at: new Date().toISOString() },
                { onConflict: 'user_id' },
              )
          }
        }

        if (!live) return
        setState({ userId, profile: { displayName, targetRole } })
      } catch {
        if (live) setState({ userId, profile: { displayName: null, targetRole: null } })
      }
    })()

    return () => {
      live = false
    }
  }, [userId, userReady, bump])

  const ready = !DB_CONFIGURED || (userReady && (!userId || state.userId === userId))
  const profile = userId && state.userId === userId ? state.profile : null
  return { profile, ready }
}
