import { NextResponse } from 'next/server'

export async function GET() {
  // Mock response for development
  const accountState = {
    // Legacy fields for backward compatibility
    eligibility: { 
      status: "approved" as const // approved | pending | rejected
    },
    access: { 
      allowed: true 
    },
    notifications: {
      next_step_pre_viewing: { 
        unread: true, 
        updated_at: "2025-01-15T10:00:00Z" 
      }
    },
    // New fields for inline unlock card
    favorites_count: 7, // Mock: user has 7 favorites (for testing State B)
    unlock_status: "locked" as const, // locked | pending | unlocked
    id_submitted: false
  }

  return NextResponse.json(accountState)
} 