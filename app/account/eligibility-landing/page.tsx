"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { useAccountState } from '@/hooks/useAccountState'
import { DocumentType, Locale } from '@/types/account'
import InlineUnlockCard from '@/components/InlineUnlockCard'
import TrustedWhyVideo from '@/components/TrustedWhyVideo'
import { Upload, FileText, Users, AlertCircle, CheckCircle, Clock } from 'lucide-react'

// i18n text constants
const texts = {
  en: {
    title: "Get ready for your application",
    description: "Upload a Residence Card to speed things up. No card yet? CoE or passport ID page is fine. You can skip now; ID is required before viewing & screening.",
    note: "You may mask numbers except name / status / expiry.",
    referralTitle: "Referral (optional): Company/School & Referrer's name",
    uploadTitle: "Document Upload (Optional)",
    residenceCard: "Residence Card",
    coe: "Certificate of Eligibility (CoE)",
    passportPhoto: "Passport Photo Page",
    company: "Company/School Name",
    referrer: "Referrer's Name",
    primary: "Continue",
    secondary: "Fast-track verification (optional)",
    skip: "Skip for now",
    approved: "Application Ready",
    pending: "Application Under Review",
    rejected: "Application Requires Attention",
    approvedDesc: "Great! You can now proceed to pre-viewing and application steps.",
    pendingDesc: "Your application is being reviewed. You'll be notified once approved.",
    rejectedDesc: "Please contact support for assistance with your application.",
    proceedToApp: "Go to Application",
    contactSupport: "Contact Support",
    loading: "Loading...",
    uploadSuccess: "Document uploaded successfully",
    uploadError: "Failed to upload document",
  },
  ja: {
    title: "お申し込みの準備をはじめましょう",
    description: "在留カードで手続きが早くなります。未取得の方は CoE／パスポート顔写真ページでも可。今はスキップ可。内覧・審査前には提出が必須です。",
    note: "氏名・在留資格・有効期限以外の番号はマスキング可。",
    referralTitle: "紹介（任意）：会社/学校名 と 紹介者氏名",
    uploadTitle: "書類アップロード（任意）",
    residenceCard: "在留カード",
    coe: "在留資格認定証明書（CoE）",
    passportPhoto: "パスポート顔写真ページ",
    company: "会社/学校名",
    referrer: "紹介者氏名",
    primary: "続ける",
    secondary: "審査を最短化（任意）",
    skip: "今はスキップする",
    approved: "お申し込み準備完了",
    pending: "審査中",
    rejected: "お申し込みに関するご相談",
    approvedDesc: "素晴らしい！内覧準備とお申し込みステップに進めます。",
    pendingDesc: "お申し込みを審査中です。承認され次第ご連絡いたします。",
    rejectedDesc: "お申し込みについてサポートまでお問い合わせください。",
    proceedToApp: "お申し込みへ進む",
    contactSupport: "サポートに連絡",
    loading: "読み込み中...",
    uploadSuccess: "書類のアップロードが完了しました",
    uploadError: "書類のアップロードに失敗しました",
  }
}

export default function EligibilityLandingPage() {
  const router = useRouter()
  const { data: accountState, isLoading, isError, mutate } = useAccountState()
  const [locale] = useState<Locale>('ja') // Default to Japanese, could be dynamic
  const [selectedDocType, setSelectedDocType] = useState<DocumentType>('residence_card')
  const [referralData, setReferralData] = useState({ company: '', person: '' })
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [expanded, setExpanded] = useState(false)

  const t = texts[locale]

  // Analytics tracking
  useEffect(() => {
    // Track page impression
    window.dispatchEvent(new CustomEvent('analytics', {
      detail: { event: 'account.eligibility_landing_impression' }
    }))
    // Track inline card impression
    console.log('eligibility.inline_card_impression')
  }, [])

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setUploadedFile(file)
      setUploadSuccess(false)
    }
  }

  const handleUpload = async () => {
    if (!uploadedFile) return

    setIsUploading(true)
    try {
      // Mock upload - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      setUploadSuccess(true)
      window.dispatchEvent(new CustomEvent('analytics', {
        detail: { event: 'account.eligibility_landing_upload_success' }
      }))
    } catch (error) {
      console.error('Upload failed:', error)
    } finally {
      setIsUploading(false)
    }
  }



  // InlineUnlockCard handlers
  const handleFastTrack = () => {
    // Expand the upload and referral section
    setExpanded(true)
    console.log('eligibility.inline_card_click_fasttrack')
    // Scroll to upload section after expansion
    setTimeout(() => {
      const uploadElement = document.getElementById('id-upload')
      if (uploadElement) {
        uploadElement.scrollIntoView({ behavior: 'smooth' })
      }
    }, 100)
  }

  const handleKeepBrowsing = () => {
    // Stay on the current page - no action needed
    console.log('eligibility.inline_card_click_keep_browsing')
  }

  const handleHelp = () => {
    // Open help video
    window.open('https://www.loom.com/share/your-video', '_blank')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Clock className="w-12 h-12 text-emerald-600 mx-auto mb-4 animate-spin" />
          <p className="text-lg text-gray-600">{t.loading}</p>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 p-4">
        <div className="max-w-4xl mx-auto pt-8">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Failed to load account state. Please try refreshing the page.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    )
  }

  // Simplified status checks - using unlock_status as primary indicator
  const isApproved = accountState?.unlock_status === 'unlocked'
  const isPending = accountState?.unlock_status === 'pending'
  const isRejected = false // Simplify for now

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50">
      <div className="max-w-4xl mx-auto p-4 pt-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            ご回答ありがとうございました — 次の進め方
          </h1>
          <div className="text-xl text-gray-700 mb-4">
            Thanks — How to move forward
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            まずはお気に入りを集めて候補を整えましょう。身分証は任意で今登録でき、内覧前に必須です。<br/>
            <span className="text-gray-500">Keep building your shortlist. ID can be registered now (optional) and is required before viewing.</span>
          </p>
        </div>

        {/* Status Card */}
        {isApproved && (
          <Card className="mb-6 border-emerald-200 bg-emerald-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-emerald-800">
                <CheckCircle className="w-6 h-6" />
                {t.approved}
              </CardTitle>
              <CardDescription className="text-emerald-700">
                {t.approvedDesc}
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {isPending && (
          <Card className="mb-6 border-amber-200 bg-amber-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-800">
                <Clock className="w-6 h-6" />
                {t.pending}
              </CardTitle>
              <CardDescription className="text-amber-700">
                {t.pendingDesc}
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {isRejected && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-800">
                <AlertCircle className="w-6 h-6" />
                {t.rejected}
              </CardTitle>
              <CardDescription className="text-red-700">
                {t.rejectedDesc}
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {/* Why Video Section */}
        <TrustedWhyVideo />
        
        {/* Warning Text */}
        <div className="text-center mb-6">
          <p className="text-xs text-gray-500 max-w-2xl mx-auto">
            本気で住まい探しをされている方を最優先でご案内します。テスト的な登録・いたずらの送信はアカウント制限の可能性があります。<br/>
            <span className="text-gray-400">We prioritize genuine home searches. Test or playful submissions may lead to account limitations.</span>
          </p>
        </div>

        {/* Inline Unlock Card */}
        <InlineUnlockCard
          favorites={accountState?.favorites_count ?? 0}
          unlock={accountState?.unlock_status ?? 'locked'}
          onExpand={handleFastTrack}
        />

        {expanded && (
          <div id="id-upload" data-id-upload className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Document Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                ファイルをアップロード / Upload files
              </CardTitle>
              <CardDescription>
                JPEG/PNG/PDF（最大8MB）。<br/>
                JPEG/PNG/PDF (max 8MB).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Document Type Selection */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">書類の種類 / Document type</Label>
                <Tabs value={selectedDocType} onValueChange={(value) => setSelectedDocType(value as DocumentType)}>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="residence_card">在留カード（表/裏） / Residence Card (front & back)</TabsTrigger>
                    <TabsTrigger value="coe">在留資格認定証明書（CoE） / Certificate of Eligibility (CoE)</TabsTrigger>
                    <TabsTrigger value="passport_photo">パスポート顔写真ページ / Passport ID page</TabsTrigger>
                  </TabsList>

                <TabsContent value={selectedDocType} className="mt-4">
                  <div className="space-y-3">
                    <Label htmlFor="file-upload" className="cursor-pointer">
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-emerald-400 transition-colors">
                        <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">
                          {uploadedFile ? uploadedFile.name : 'ファイルを選択 / Choose file'}
                        </p>
                      </div>
                      <input
                        id="file-upload"
                        type="file"
                        accept="image/*,.pdf"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </Label>

                    {uploadedFile && (
                      <Button 
                        onClick={handleUpload} 
                        disabled={isUploading}
                        className="w-full"
                      >
                        {isUploading ? 'Uploading...' : 'Upload Document'}
                      </Button>
                    )}

                    {uploadSuccess && (
                      <Alert>
                        <CheckCircle className="h-4 w-4" />
                        <AlertDescription>{t.uploadSuccess}</AlertDescription>
                      </Alert>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
              </div>
            </CardContent>
          </Card>

          {/* Referral Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                {t.referralTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="company">{t.company}</Label>
                <Input
                  id="company"
                  value={referralData.company}
                  onChange={(e) => setReferralData(prev => ({ ...prev, company: e.target.value }))}
                  placeholder="株式会社○○ / ABC University"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="referrer">{t.referrer}</Label>
                <Input
                  id="referrer"
                  value={referralData.person}
                  onChange={(e) => setReferralData(prev => ({ ...prev, person: e.target.value }))}
                  placeholder="田中太郎 / John Smith"
                />
              </div>
            </CardContent>
          </Card>
          </div>
        )}


      </div>
    </div>
  )
} 