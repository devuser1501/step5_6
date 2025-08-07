import { NextRequest, NextResponse } from 'next/server'

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate request body
    if (typeof body.unread !== 'boolean') {
      return NextResponse.json(
        { error: 'Invalid request body' }, 
        { status: 400 }
      )
    }

    // Mock: Mark notification as read
    console.log('Marking next-step-pre-viewing notification as read:', body.unread)
    
    return NextResponse.json({ 
      success: true,
      unread: body.unread 
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update notification' }, 
      { status: 500 }
    )
  }
} 