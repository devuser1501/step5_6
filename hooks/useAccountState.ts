"use client"

import useSWR from 'swr'

interface AccountState {
  favorites_count?: number
  unlock_status?: 'locked' | 'pending' | 'unlocked'
  id_submitted?: boolean
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useAccountState() {
  const { data, error, mutate } = useSWR('/api/account/state', fetcher, {
    fallbackData: {
      favorites_count: 0,
      unlock_status: 'locked' as const,
      id_submitted: false
    },
    errorRetryCount: 2,
    onError: (error) => {
      console.warn('Failed to fetch account state:', error)
    }
  })

  // Ensure safe defaults even if API returns undefined values
  const safeData: AccountState = {
    favorites_count: data?.favorites_count ?? 0,
    unlock_status: data?.unlock_status ?? 'locked',
    id_submitted: data?.id_submitted ?? false
  }

  return {
    data: safeData,
    isLoading: !error && !data,
    isError: error,
    mutate
  }
}

 