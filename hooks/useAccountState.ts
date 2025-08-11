"use client"

import useSWR from 'swr'
import type { AccountState } from '@/types/account'

const fetcher = (url: string) => fetch(url).then((res) => res.json())

// Provide a complete, safe default shape so prerendering never crashes
const defaultAccountState: AccountState = {
  eligibility: { status: 'pending' },
  access: { allowed: false },
  notifications: {
    next_step_pre_viewing: {
      unread: false,
      updated_at: new Date(0).toISOString()
    }
  }
}

export function useAccountState() {
  const { data, error, mutate } = useSWR<AccountState>('/api/account/state', fetcher, {
    fallbackData: defaultAccountState,
    errorRetryCount: 2,
    onError: (err) => {
      console.warn('Failed to fetch account state:', err)
    }
  })

  // Harden the returned shape in case any nested fields are missing
  const safeData: AccountState = {
    eligibility: { status: data?.eligibility?.status ?? defaultAccountState.eligibility.status },
    access: { allowed: data?.access?.allowed ?? defaultAccountState.access.allowed },
    notifications: {
      next_step_pre_viewing: {
        unread: data?.notifications?.next_step_pre_viewing?.unread ?? defaultAccountState.notifications.next_step_pre_viewing.unread,
        updated_at: data?.notifications?.next_step_pre_viewing?.updated_at ?? defaultAccountState.notifications.next_step_pre_viewing.updated_at,
      }
    }
  }

  return {
    data: safeData,
    isLoading: !error && !data,
    isError: error,
    mutate
  }
}

// Small helper to update the notification state via our API
export async function markNotificationAsRead(): Promise<{ success: boolean; unread: boolean }>
{
  const response = await fetch('/api/account/notifications/next-step-pre-viewing', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ unread: false })
  })

  if (!response.ok) {
    const text = await response.text().catch(() => '')
    throw new Error(`Failed to mark notification as read: ${response.status} ${text}`)
  }

  return response.json()
}
