"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAccountState, markNotificationAsRead } from '@/hooks/useAccountState'
import { RefreshCw, Bell, BellOff } from 'lucide-react'

export default function AccountStateSandbox() {
  const { data, isLoading, error, mutate } = useAccountState()
  const [isMarkingRead, setIsMarkingRead] = useState(false)

  const handleMarkAsRead = async () => {
    setIsMarkingRead(true)
    try {
      await markNotificationAsRead()
      mutate() // Refresh the data
    } catch (error) {
      console.error('Failed to mark as read:', error)
    } finally {
      setIsMarkingRead(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-500'
      case 'pending': return 'bg-yellow-500'
      case 'rejected': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Account State Sandbox</h1>
          <p className="text-gray-600">Test the account state API and notification management</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Account State Display */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Account State</CardTitle>
              <Button 
                onClick={mutate} 
                disabled={isLoading}
                variant="outline"
                size="sm"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
            </CardHeader>
            <CardContent>
              {isLoading && (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-600">Loading...</p>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-800 font-medium">Error loading account state</p>
                  <p className="text-red-600 text-sm mt-1">{error.message}</p>
                </div>
              )}

              {data && (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Eligibility Status</label>
                    <div className="mt-1">
                      <Badge className={`${getStatusColor(data.eligibility.status)} text-white`}>
                        {data.eligibility.status.toUpperCase()}
                      </Badge>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Access Allowed</label>
                    <div className="mt-1">
                      <Badge className={data.access.allowed ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'}>
                        {data.access.allowed ? 'YES' : 'NO'}
                      </Badge>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Notification Status</label>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge className={data.notifications.next_step_pre_viewing.unread ? 'bg-red-500 text-white' : 'bg-gray-500 text-white'}>
                        {data.notifications.next_step_pre_viewing.unread ? 'UNREAD' : 'READ'}
                      </Badge>
                      {data.notifications.next_step_pre_viewing.unread ? (
                        <Bell className="w-4 h-4 text-red-500" />
                      ) : (
                        <BellOff className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Updated: {new Date(data.notifications.next_step_pre_viewing.updated_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={handleMarkAsRead}
                disabled={isMarkingRead || !data?.notifications.next_step_pre_viewing.unread}
                className="w-full"
              >
                {isMarkingRead ? 'Marking as Read...' : 'Mark Notification as Read'}
              </Button>

              <div className="text-sm text-gray-600">
                <p><strong>Current conditions:</strong></p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>Status: {data?.eligibility.status || 'loading...'}</li>
                  <li>Access: {data?.access.allowed ? 'Allowed' : 'Not allowed'}</li>
                  <li>Can proceed to /application: {
                    (data?.eligibility.status === 'approved' && data?.access.allowed) ? 'Yes' : 'No'
                  }</li>
                </ul>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Test Navigation</p>
                <div className="space-y-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => window.location.href = '/account/eligibility-landing'}
                    className="w-full"
                  >
                    Go to Eligibility Landing
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => window.location.href = '/application/pre-viewing'}
                    className="w-full"
                    disabled={!(data?.eligibility.status === 'approved' && data?.access.allowed)}
                  >
                    Go to Application (Protected)
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Raw JSON Display */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Raw JSON Response</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 rounded p-4 text-sm overflow-auto">
              {data ? JSON.stringify(data, null, 2) : 'Loading...'}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 