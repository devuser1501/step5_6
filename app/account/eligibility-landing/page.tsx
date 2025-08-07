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
    console.log('eligibility.inline_card_click_keep')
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
        {/* ① Warning & Alternatives */}
        <div className="text-center mb-8 p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            ⚠️ Thank you for your submission.
          </h1>
          
          <p className="text-lg text-gray-700 mb-4 max-w-3xl mx-auto">
            Unfortunately, we are currently unable to offer our standard rental brokerage services based on your current situation.
          </p>
          
          <div className="text-lg font-semibold text-gray-900 mb-6 underline">
            Please check below for details and alternatives.
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200 text-left max-w-2xl mx-auto">
            <div className="font-semibold text-gray-900 mb-3">
              🐶 Pet-friendly: Limited options.
            </div>
            <ul className="text-gray-700 space-y-2 list-disc ml-6">
              <li>Pet-friendly homes are limited (≈10%) and may cost more (1.8–2.5×).</li>
              <li>Availability is further restricted for larger pets or when traveling with more than two animals.</li>
            </ul>
          </div>
        </div>

        {/* ② Loom Video */}
        <div className="mb-8">
          <div className="relative w-full overflow-hidden rounded-xl border bg-black" style={{aspectRatio: "16 / 9"}}>
            <iframe
              className="absolute inset-0 h-full w-full"
              src="https://www.loom.com/embed/6686cd1892374618ad56ceed6168c323"
              title="ID verification video"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </div>

        {/* ③ Next-Step Card */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <div className="text-sm text-gray-700 leading-relaxed">
            <div className="text-center mb-6">
              <strong className="text-lg">Next step 🚀 / 次のステップ 🚀</strong><br/>
              <em className="text-gray-600">Smooth viewing prep / 内覧準備をもっとスムーズに</em>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                1. <a href="https://www.athearth.com/account/favorites" className="text-blue-600 hover:text-blue-800 underline">Add &amp; score 6+ favourites ⭐</a><br/>
                &nbsp;&nbsp;&nbsp;&nbsp;/ お気に入りを 6 件以上選んで ★スコア
              </div>

              <div>
                2. Pre-register your ID now so we can begin property checks right away<br/>
                &nbsp;&nbsp;&nbsp;&nbsp;/ 本人確認を事前登録すると、物件可否チェックをすぐ開始できます
              </div>

              <div>
                3. Our team 📞 calls each property and notifies you here or by email 📧<br/>
                &nbsp;&nbsp;&nbsp;&nbsp;/ スタッフが 📞 各物件に確認し、結果を この画面／📧 メール でお知らせ
              </div>
            </div>

            <div className="border-t border-blue-200 pt-4 mb-6">
              <div className="text-center">
                🔒 ID verification is required before viewing &amp; screening.<br/>
                🔒 内覧・審査前には本人確認が必須です。
              </div>
              <div className="text-xs text-gray-500 text-center mt-2">
                <em>
                  Malicious fake registrations may be reported to the relevant authorities. /<br/>
                  悪質な虚偽登録が判明した場合、所管機関へ報告することがあります。
                </em>
              </div>
            </div>

            <div className="text-center">
              <button 
                onClick={handleFastTrack}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-md text-sm font-medium transition-colors w-full"
              >
                Pre-register ID / 本人確認を事前登録する
              </button>
            </div>
          </div>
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



        <div id="id-upload" hidden={!expanded} className="mt-6 p-6 border border-gray-200 rounded-lg">
          {/* Title */}
          <div className="mb-4">
            <strong>ファイルをアップロード / Upload files</strong><br/>
            JPEG/PNG/PDF（最大8 MB） / JPEG/PNG/PDF (max 8 MB)<br/><br/>
          </div>

          {/* Document-type selector */}
          <div className="mb-4">
            <strong>書類の種類 / Document type</strong><br/>
            ・在留カード（表/裏）<br/>&nbsp;&nbsp;/ Residence Card (front &amp; back)<br/>
            ・在留資格認定証明書（CoE）<br/>&nbsp;&nbsp;/ Certificate of Eligibility (CoE)<br/>
            ・パスポート顔写真ページ<br/>&nbsp;&nbsp;/ Passport ID page<br/><br/>
          </div>

          {/* Uploader */}
          <div className="mb-6">
            <label className="block mb-2">ファイルを選択 / Choose file</label>
            <input 
              type="file" 
              accept="image/*,.pdf"
              onChange={handleFileChange}
              className="border border-gray-300 rounded p-2 w-full"
            />
          </div>

          {/* Referral */}
          <div>
            <strong>紹介（任意）：会社/学校名 と 紹介者氏名<br/>
            Referral (optional): Company/School &amp; Referrer's name</strong><br/><br/>

            <label className="block mb-2">会社/学校名 / Company or School</label>
            <input 
              className="border border-gray-300 rounded p-2 w-full mb-4"
              placeholder="株式会社〇〇 / ABC Company, ABC University"
              value={referralData.company}
              onChange={(e) => setReferralData(prev => ({ ...prev, company: e.target.value }))}
            />

            <label className="block mb-2">紹介者氏名 / Referrer's name</label>
            <input 
              className="border border-gray-300 rounded p-2 w-full"
              placeholder="田中太郎 / John Smith"
              value={referralData.person}
              onChange={(e) => setReferralData(prev => ({ ...prev, person: e.target.value }))}
            />
          </div>
        </div>


      </div>
    </div>
  )
} 