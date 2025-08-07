"use client"

import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, MessageCircle, FileText, Phone, ExternalLink } from 'lucide-react'

export default function AccountHelpPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50">
      <div className="max-w-4xl mx-auto p-4 pt-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button 
            variant="ghost" 
            onClick={() => router.back()}
            className="p-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Help & Support</h1>
            <p className="text-lg text-gray-600">お困りの際はこちらをご利用ください</p>
          </div>
        </div>

        {/* Help Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-blue-600" />
                Start Messaging
              </CardTitle>
              <CardDescription>
                チャットでご相談いただけます / Chat with our support team
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">
                Open Chat
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-600" />
                Booking Preparation
              </CardTitle>
              <CardDescription>
                予約準備の説明を確認 / Learn about booking preparation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">
                View Guide
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="w-5 h-5 text-purple-600" />
                Phone Support
              </CardTitle>
              <CardDescription>
                お電話でのサポート / Phone support available
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm text-gray-600">
                  📞 03-1234-5678<br />
                  🕒 平日 9:00-18:00 / Weekdays 9:00-18:00
                </p>
                <Button variant="outline" className="w-full">
                  Call Now
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-orange-600" />
                FAQ & Documentation
              </CardTitle>
              <CardDescription>
                よくある質問と資料 / Frequently asked questions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">
                Browse FAQ
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mt-8 border-emerald-200 bg-emerald-50">
          <CardHeader>
            <CardTitle className="text-emerald-800">Ready to Continue?</CardTitle>
            <CardDescription className="text-emerald-700">
              準備が整いましたら、お申し込みにお進みください
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                onClick={() => router.push('/account/eligibility-landing')}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                Back to Application Prep
              </Button>
              <Button 
                variant="outline"
                onClick={() => router.push('/application/eligibility-check')}
              >
                Skip to Application
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 