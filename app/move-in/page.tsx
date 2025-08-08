"use client"

import { useState, useEffect, Suspense } from "react"
import { ArrowLeft, Clock, CheckCircle, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { useSearchParams, useRouter } from "next/navigation"
import { Toaster } from "@/components/ui/toaster"
import { useToast } from "@/hooks/use-toast"

// Import components
import KeyHandoverCard from "@/components/KeyHandoverCard"
import GoogleReviewCard from "@/components/GoogleReviewCard"
import UtilitiesCard from "@/components/UtilitiesCard"
import QuestionModal from "@/components/QuestionModal"
import DocumentTagButtons from "@/components/DocumentTagButtons"

// Import types
import { 
  KeyHandoverData, 
  ReviewGateData, 
  UtilitiesData, 
  DocTag, 
  DocumentStatus 
} from "@/lib/types/move-in"

// Document data for Move-in step
const DOCUMENTS = [
  {
    id: "handover",
    title: "Key Handover",
    titleJp: "鍵の受け渡し",
    summary: [
      "Choose pickup method: LetterPack or office pickup",
      "Review damage check guidelines",
      "Complete key receipt form"
    ],
    keyPoints: "Essential for move-in day preparation",
    details: "Key handover process and damage check procedures",
  },
  {
    id: "review",
    title: "Google Review",
    titleJp: "Googleレビュー", 
    summary: [
      "Share your experience with 4+ star rating",
      "Write review comment",
      "Unlock utilities setup guidance"
    ],
    keyPoints: "Required to access utility setup support",
    details: "Google review submission to unlock additional services",
  },
  {
    id: "utilities",
    title: "Utilities Setup",
    titleJp: "ライフライン設定",
    summary: [
      "Gas & electricity application",
      "Internet provider selection", 
      "Moving service options",
      "Setup support available"
    ],
    keyPoints: "Essential services for your new home",
    details: "Complete utility setup guidance and support options",
  },
]

// Step Tracker Component  
const StepTracker = ({ current, routes }: { current: number; routes?: (string | null)[] }) => {
  const router = useRouter()
  const enabled = process.env.NEXT_PUBLIC_ENABLE_STEP56_ROUTING === 'true'
  const steps = ["Application", "Documents", "Screening", "Approval", "Payment & Contract", "Move-in"]

  return (
    <div className="flex items-center justify-center space-x-2 py-4 overflow-x-auto">
      {steps.map((step, index) => (
        <div
          key={index}
          className={`flex items-center ${enabled && typeof (routes?.[index] || null) === 'string' ? 'cursor-pointer' : ''}`}
          onClick={() => {
            const target = routes?.[index] || null
            if (enabled && typeof target === 'string') {
              router.push(target)
            }
          }}
        >
          <div
            className={`
            flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium
            ${
              index + 1 === current
                ? "bg-emerald-500 text-white"
                : index + 1 < current
                  ? "bg-emerald-200 text-emerald-800"
                  : "bg-gray-200 text-gray-600"
            }
          `}
          >
            {index + 1}
          </div>
          {index < steps.length - 1 && (
            <div
              className={`
              w-8 h-0.5 mx-1
              ${
                index + 1 < current
                  ? "bg-emerald-200"
                  : "bg-gray-200"
              }
            `}
            />
          )}
          <span
            className={`
            text-xs ml-1 whitespace-nowrap
            ${
              index + 1 === current
                ? "text-emerald-600 font-medium"
                : index + 1 < current
                  ? "text-emerald-500"
                  : "text-gray-500"
            }
          `}
          >
            {step}
          </span>
        </div>
      ))}
    </div>
  )
}

function MoveInPageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { toast } = useToast()
  
  const [view, setView] = useState<"tenant" | "admin">(() => {
    return (searchParams.get("view") as "tenant" | "admin") || "tenant"
  })
  const [activeSubTab, setActiveSubTab] = useState("handover")
  const [questionModalOpen, setQuestionModalOpen] = useState(false)

  // Sample registered address for KeyHandoverCard
  const registeredAddress = "1-23-45 Shibuya, Shibuya-ku, Tokyo 150-0002"

  // Document statuses
  const [documentStatuses, setDocumentStatuses] = useState<Record<string, DocumentStatus>>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('move-in-documents') : null
    const parsed = saved ? JSON.parse(saved) : {}
    
    return DOCUMENTS.reduce((acc, doc) => {
      acc[doc.id] = {
        id: doc.id,
        tag: parsed[doc.id]?.tag || "pending",
        status: parsed[doc.id]?.status || "unchecked",
        sectionTags: parsed[doc.id]?.sectionTags || {}
      }
      return acc
    }, {} as Record<string, DocumentStatus>)
  })

  // Data states - Load from new localStorage keys
  const [handoverData, setHandoverData] = useState<KeyHandoverData>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('movein-handover')
      if (saved) {
        return JSON.parse(saved)
      }
    }
    return {
      method: "pickup",
      pickupLocation: "Tokyo Office, 1-2-3 Shibuya, Tokyo",
      pickupMapUrl: "https://maps.google.com/example",
      windowStart: "10:00",
      windowEnd: "19:00", 
      keyReceiptUrl: "https://drive.google.com/key-receipt",
      checkSheetUrl: "https://drive.google.com/damage-check",
      status: "unchecked",
      deliveryAddress: registeredAddress
    }
  })

  const [reviewData, setReviewData] = useState<ReviewGateData>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('movein-review')
      if (saved) {
        const parsed = JSON.parse(saved)
        return {
          reviewUrl: "https://maps.google.com/review-example",
          starCount: parsed.stars || 0,
          comment: parsed.comment || "",
          confirmedByAdmin: false,
          status: parsed.submitted ? "agreed" : "unchecked"
        }
      }
    }
    return {
      reviewUrl: "https://maps.google.com/review-example",
      starCount: 0,
      comment: "",
      confirmedByAdmin: false,
      status: "unchecked"
    }
  })

  const [utilitiesData, setUtilitiesData] = useState<UtilitiesData>({
    elecGasUrl: "https://tokyo-gas.co.jp/apply",
    waterUrl: "https://water-service.tokyo.jp", 
    ispNote: "Fiber optic available. NTT recommended for fastest setup.",
    moverUrl: "https://moving-services.jp",
    status: "unchecked"
  })

  // Utilities unlock and review states
  const [utilitiesUnlocked, setUtilitiesUnlocked] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem("movein-unlocked") === "true"
    }
    return false
  })

  const [googleReviewDone, setGoogleReviewDone] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('movein-review')
      if (saved) {
        const parsed = JSON.parse(saved)
        return parsed.submitted && parsed.stars === 5
      }
    }
    return false
  })

  // Save document statuses to localStorage
  useEffect(() => {
    localStorage.setItem('move-in-documents', JSON.stringify(documentStatuses))
  }, [documentStatuses])

  // Save movein status to localStorage
  useEffect(() => {
    const status = { utilitiesUnlocked, googleReviewDone }
    localStorage.setItem('movein-status', JSON.stringify(status))
  }, [utilitiesUnlocked, googleReviewDone])

  // Save utilities unlock status separately
  useEffect(() => {
    localStorage.setItem("movein-unlocked", utilitiesUnlocked.toString())
  }, [utilitiesUnlocked])

  // Save handover data to localStorage
  useEffect(() => {
    localStorage.setItem('movein-handover', JSON.stringify(handoverData))
  }, [handoverData])

  // Sync view state with URL params
  useEffect(() => {
    const viewParam = searchParams.get("view")
    if (viewParam === "admin") setView("admin")
    else setView("tenant")
  }, [searchParams])

  // Handle review submission callback
  const handleReviewSubmitted = (success: boolean) => {
    if (success) {
      setGoogleReviewDone(true)
      // Update reviewData to reflect the submitted state
      const reviewStorage = localStorage.getItem('movein-review')
      if (reviewStorage) {
        const parsed = JSON.parse(reviewStorage)
        setReviewData(prev => ({
          ...prev,
          starCount: parsed.stars || 5,
          comment: parsed.comment || "",
          status: "agreed"
        }))
      }
      toast({
        title: "Review Submitted Successfully",
        description: "Thank you for your 5-star review! Admin can now unlock utilities setup.",
      })
    }
  }

  // Admin function to unlock utilities
  const handleUnlockUtilities = () => {
    if (googleReviewDone && reviewData.starCount === 5) {
      setUtilitiesUnlocked(true)
      localStorage.setItem("movein-unlocked", "true")
      toast({
        title: "Utilities Unlocked",
        description: "Tenant can now access the utilities setup guide.",
      })
    } else {
      toast({
        title: "Cannot Unlock",
        description: "5-star review must be submitted first.",
        variant: "destructive"
      })
    }
  }

  // Question modal logic
  const needAskItems = [
    // Document-level tags
    ...DOCUMENTS
      .filter(d => documentStatuses[d.id]?.tag === "needAsk")
      .map(d => `${d.title}`),
    // Section-level tags for handover
    ...Object.entries(documentStatuses.handover?.sectionTags || {})
      .filter(([_, tag]) => tag === "needAsk")
      .map(([sectionKey]) => `Key Handover Section: ${sectionKey}`),
    // Section-level tags for review  
    ...Object.entries(documentStatuses.review?.sectionTags || {})
      .filter(([_, tag]) => tag === "needAsk") 
      .map(([sectionKey]) => `Google Review Section: ${sectionKey}`),
    // Section-level tags for utilities
    ...Object.entries(documentStatuses.utilities?.sectionTags || {})
      .filter(([_, tag]) => tag === "needAsk")
      .map(([sectionKey]) => `Utilities Section: ${sectionKey}`)
  ]

  useEffect(() => {
    const allDocsTagged = DOCUMENTS.every(d => documentStatuses[d.id]?.tag !== "pending")
    const allHandoverSectionsTagged = Object.values(documentStatuses.handover?.sectionTags || {}).every(tag => tag !== "pending")
    const allReviewSectionsTagged = Object.values(documentStatuses.review?.sectionTags || {}).every(tag => tag !== "pending")  
    const allUtilitiesSectionsTagged = Object.values(documentStatuses.utilities?.sectionTags || {}).every(tag => tag !== "pending")
    const allTagged = allDocsTagged && allHandoverSectionsTagged && allReviewSectionsTagged && allUtilitiesSectionsTagged
    
    if (allTagged && needAskItems.length > 0 && !questionModalOpen && view === "tenant") {
      setQuestionModalOpen(true)
    }
  }, [documentStatuses, needAskItems.length, questionModalOpen, view])

  // API simulation functions
  const updateHandoverData = async (diff: Partial<KeyHandoverData>) => {
    setHandoverData(prev => ({ ...prev, ...diff }))
    // TODO: API call
    console.log("Handover update:", diff)
  }

  const updateReviewData = async (diff: Partial<ReviewGateData>) => {
    setReviewData(prev => ({ ...prev, ...diff }))
    // TODO: API call
    console.log("Review update:", diff)
  }

  const updateUtilitiesData = async (diff: Partial<UtilitiesData>) => {
    setUtilitiesData(prev => ({ ...prev, ...diff }))
    // TODO: API call  
    console.log("Utilities update:", diff)
  }

  // Event handlers
  const handleAgree = (docId: string) => {
    setDocumentStatuses(prev => ({
      ...prev,
      [docId]: {
        ...prev[docId],
        status: "agreed"
      }
    }))

    toast({
      title: "Document Confirmed",
      description: `${DOCUMENTS.find(d => d.id === docId)?.title} has been confirmed.`,
    })

    // Auto-navigation logic
    if (docId === "handover") {
      setActiveSubTab("review")
    } else if (docId === "review") {
      if (reviewData.confirmedByAdmin) {
        setActiveSubTab("utilities")
      }
    }
  }

  const handleTagChange = (docId: string, tag: DocTag) => {
    setDocumentStatuses(prev => ({
      ...prev,
      [docId]: {
        ...prev[docId],
        tag
      }
    }))
  }

  const handleSectionTagChange = (docId: string) => (sectionKey: string, tag: DocTag) => {
    setDocumentStatuses(prev => ({
      ...prev,
      [docId]: {
        ...prev[docId],
        sectionTags: {
          ...prev[docId]?.sectionTags,
          [sectionKey]: tag
        }
      }
    }))
  }

  const handleSaveQuestions = (questions: string) => {
    localStorage.setItem('move-in-questions', questions)
    setQuestionModalOpen(false)
    toast({
      title: "Questions Saved",
      description: "Your questions have been saved for the move-in day.",
    })
  }

  const currentDocument = DOCUMENTS.find(d => d.id === activeSubTab)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <div>
                <h1 className="text-xl font-bold">Move-in / 入居準備</h1>
                <p className="text-sm text-gray-600">Complete your move-in preparations</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">Step 6</Badge>
              {view === "admin" && <Badge variant="secondary">Admin View</Badge>}
            </div>
          </div>
        </div>
      </div>

      {/* Step Tracker */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4">
          <StepTracker
            current={6}
            routes={process.env.NEXT_PUBLIC_ENABLE_STEP56_ROUTING === 'true' ? [
              null,
              null,
              null,
              null,
              "/",
              "/move-in?view=tenant",
            ] : undefined}
          />
        </div>
      </div>

      {/* View Toggle (for demo) */}
      <div className="max-w-4xl mx-auto p-4">
        <div className="flex space-x-2 mb-4">
          <Button 
            variant={view === "tenant" ? "default" : "outline"} 
            size="sm" 
            onClick={() => {
              setView("tenant")
              router.push("/move-in?view=tenant")
            }}
          >
            Tenant View
          </Button>
          <Button 
            variant={view === "admin" ? "default" : "outline"} 
            size="sm" 
            onClick={() => {
              setView("admin")
              router.push("/move-in?view=admin")
            }}
          >
            Admin View
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-4">
        {view === "tenant" && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-blue-900">Ready to Move In!</h3>
                <p className="text-blue-800 text-sm mt-1">
                  Complete these final steps to prepare for your move-in day. Review each section and tag any questions you have.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Document Tabs */}
        <Tabs value={activeSubTab} onValueChange={setActiveSubTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            {DOCUMENTS.map((doc) => (
              <TabsTrigger
                key={doc.id}
                value={doc.id}
                className="flex items-center gap-2 text-xs"
              >
                {documentStatuses[doc.id]?.status === "agreed" && (
                  <CheckCircle className="h-3 w-3 text-green-600" />
                )}
                <span className="hidden sm:inline">{doc.title}</span>
                <span className="sm:hidden">{doc.titleJp}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Tab Contents */}
          <div className="mt-6">
            <TabsContent value="handover" className="mt-0">
              <KeyHandoverCard
                data={handoverData}
                view={view}
                onAgree={() => handleAgree("handover")}
                onSave={updateHandoverData}
                tag={documentStatuses.handover?.tag || "pending"}
                onTagChange={(tag) => handleTagChange("handover", tag)}
                onSectionTagChange={handleSectionTagChange("handover")}
                sectionTags={documentStatuses.handover?.sectionTags || {}}
                registeredAddress={registeredAddress}
                termStartJP="2024年3月1日"
                readOnly={view === "tenant"}
              />
              {view === "tenant" && (
                <div className="mt-4">
                  <DocumentTagButtons
                    docId="handover"
                    tag={documentStatuses.handover?.tag || "pending"}
                    onTagChange={handleTagChange}
                  />
                </div>
              )}
            </TabsContent>

            <TabsContent value="review" className="mt-0">
              <GoogleReviewCard
                data={reviewData}
                view={view}
                onAgree={() => handleAgree("review")}
                onSave={updateReviewData}
                tag={documentStatuses.review?.tag || "pending"}
                onTagChange={(tag) => handleTagChange("review", tag)}
                onSectionTagChange={handleSectionTagChange("review")}
                sectionTags={documentStatuses.review?.sectionTags || {}}
                onReviewSubmitted={handleReviewSubmitted}
              />
              {view === "tenant" && (
                <div className="mt-4">
                  <DocumentTagButtons
                    docId="review"
                    tag={documentStatuses.review?.tag || "pending"}
                    onTagChange={handleTagChange}
                  />
                </div>
              )}
            </TabsContent>

            <TabsContent value="utilities" className="mt-0">
              {/* Utilities only show if review is confirmed by admin or if admin view */}
              {(view === "admin" || reviewData.confirmedByAdmin || utilitiesUnlocked) ? (
                <>
                  <UtilitiesCard
                    data={utilitiesData}
                    view={view}
                    onAgree={() => handleAgree("utilities")}
                    onSave={updateUtilitiesData}
                    tag={documentStatuses.utilities?.tag || "pending"}
                    onTagChange={(tag) => handleTagChange("utilities", tag)}
                    onSectionTagChange={handleSectionTagChange("utilities")}
                    sectionTags={documentStatuses.utilities?.sectionTags || {}}
                    locked={view === "tenant" && !utilitiesUnlocked}
                  />
                  {view === "tenant" && (
                    <div className="mt-4">
                      <DocumentTagButtons
                        docId="utilities"
                        tag={documentStatuses.utilities?.tag || "pending"}
                        onTagChange={handleTagChange}
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className="p-8 text-center bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg">
                  <div className="max-w-md mx-auto">
                    <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Utilities Setup Locked
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Complete your Google review (4+ stars) and wait for admin confirmation to unlock utilities setup guidance.
                    </p>
                    <p className="text-sm text-gray-500">
                      Googleレビュー（4つ星以上）を完了し、管理者の確認をお待ちください。
                    </p>
                    {/* モック用テストアンロック */}
                    <div className="mt-6">
                      <Button onClick={() => { setUtilitiesUnlocked(true); localStorage.setItem("movein-unlocked","true"); toast({ title: "Test Unlock", description: "Utilities unlocked for demo." }) }} className="w-full" variant="outline">
                        Unlock Utilities (Test) / テストで解錠
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Admin Panel */}
      {view === "admin" && (
        <div className="max-w-4xl mx-auto p-4 space-y-4">
          {/* Key Handover Admin Control */}
          <Card>
            <CardHeader>
              <CardTitle>Key Handover Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Method</label>
                  <div className="flex gap-2 mt-2">
                    <Button
                      variant={handoverData.method === "letterpack" ? "default" : "outline"}
                      size="sm"
                      onClick={() => updateHandoverData({ method: "letterpack" })}
                    >
                      LetterPack
                    </Button>
                    <Button
                      variant={handoverData.method === "pickup" ? "default" : "outline"}
                      size="sm"
                      onClick={() => updateHandoverData({ method: "pickup" })}
                    >
                      Pick-up
                    </Button>
                  </div>
                </div>
                
                {handoverData.method === "letterpack" && (
                  <div>
                    <label className="text-sm font-medium">Tracking Number (12 digits)</label>
                    <input
                      type="text"
                      className="mt-1 w-full px-3 py-2 border rounded-md"
                      value={handoverData.letterpackTracking || ""}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)
                        updateHandoverData({ letterpackTracking: value })
                      }}
                      placeholder="12桁英数字"
                      maxLength={12}
                    />
                  </div>
                )}
                
                {handoverData.method === "pickup" && (
                  <>
                    <div>
                      <label className="text-sm font-medium">Pickup Location</label>
                      <input
                        type="text"
                        className="mt-1 w-full px-3 py-2 border rounded-md"
                        value={handoverData.pickupLocation}
                        onChange={(e) => updateHandoverData({ pickupLocation: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Start Time</label>
                        <input
                          type="time"
                          className="mt-1 w-full px-3 py-2 border rounded-md"
                          value={handoverData.windowStart}
                          onChange={(e) => updateHandoverData({ windowStart: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">End Time</label>
                        <input
                          type="time"
                          className="mt-1 w-full px-3 py-2 border rounded-md"
                          value={handoverData.windowEnd}
                          onChange={(e) => updateHandoverData({ windowEnd: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Map URL</label>
                      <input
                        type="url"
                        className="mt-1 w-full px-3 py-2 border rounded-md"
                        value={handoverData.pickupMapUrl}
                        onChange={(e) => updateHandoverData({ pickupMapUrl: e.target.value })}
                        placeholder="https://maps.google.com/..."
                      />
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Utilities Unlock Control */}
          <Card>
            <CardHeader>
              <CardTitle>Utilities Unlock / ユーティリティ解錠</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Review Status:</span>
                  <span>{googleReviewDone ? "✅" : "❌"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Stars:</span>
                  <span>{reviewData.starCount}/5</span>
                </div>
                {utilitiesUnlocked ? (
                  <Badge variant="default" className="bg-green-600">
                    Unlocked / 解錠済み
                  </Badge>
                ) : (
                  <Button 
                    disabled={!googleReviewDone || reviewData.starCount < 5}
                    onClick={handleUnlockUtilities}
                    className="w-full"
                  >
                    Unlock Utilities / ユーティリティ解錠
                  </Button>
                )}
                <p className="text-xs text-gray-600">
                  Locked until 5-star review is confirmed. / ★5 レビュー確認までロック中。
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Question Modal */}
      <QuestionModal
        open={questionModalOpen}
        items={needAskItems}
        onSave={handleSaveQuestions}
      />

      <Toaster />
    </div>
  )
}

export default function MoveInPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <MoveInPageContent />
    </Suspense>
  )
} 