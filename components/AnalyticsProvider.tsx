"use client"

import { useEffect } from 'react'

export default function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Analytics event listener
    const handleAnalyticsEvent = (event: CustomEvent) => {
      const { event: eventName, ...data } = event.detail
      console.log('Analytics Event:', eventName, data)
      
      // Here you would typically send to your analytics service
      // Example: gtag('event', eventName, data)
      // Example: amplitude.track(eventName, data)
      // Example: mixpanel.track(eventName, data)
    }

    // Add event listener for custom analytics events
    window.addEventListener('analytics', handleAnalyticsEvent as EventListener)

    // Cleanup on unmount
    return () => {
      window.removeEventListener('analytics', handleAnalyticsEvent as EventListener)
    }
  }, [])

  return <>{children}</>
} 