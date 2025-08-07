"use client"

import { useState, useEffect } from "react"
import {
  FileText,
  Check,
  Eye,
  X,
  ChevronRight,
  MapPin,
  User,
  CreditCard,
  ExternalLink,
  Paperclip,
  ToggleLeft,
  ToggleRight,
  Video,
  Calendar,
  Clock,
  HelpCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

// New components
import OverviewCard, { type OverviewData } from "@/components/OverviewCard"
import LeaseAgreementCard, { type LeaseData } from "@/components/LeaseAgreementCard"
import ImportantMattersCard, { type ImportantMattersData } from "@/components/ImportantMattersCard"
import TokyoRuleCard, { type TokyoRuleData } from "@/components/TokyoRuleCard"
import RentGuaranteeCard, { type GuaranteeData } from "@/components/RentGuaranteeCard"
import FireInsuranceCard, { type FireInsuranceData } from "@/components/FireInsuranceCard"
import LeaseAgreementEditor from "@/components/admin/LeaseAgreementEditor"
import DocumentCard from "@/components/DocumentCard"
import DocumentTagButtons from "@/components/DocumentTagButtons"
import QuestionModal from "@/components/QuestionModal"
import DriveFolderButton from "@/components/DriveFolderButton"
import LocationInput from "@/components/appointment/LocationInput"
import TimePickerRange from "@/components/appointment/TimePickerRange"
import LetterPackInput from "@/components/appointment/LetterPackInput"
import { Toaster } from "@/components/ui/toaster"
import { useToast } from "@/hooks/use-toast"

// Types
export type DocTag = "pending" | "reviewed" | "needAsk";

interface DocumentStatus {
  id: string
  tag: DocTag
  status: "unchecked" | "agreed"
  driveLink?: string
  uploadStatus?: "Not Uploaded" | "Pending" | "Completed"
  sendToTenant?: boolean
  internalNote?: string
  sectionTags?: Record<string, DocTag>
}

interface MeetingPlace {
  type: "offline" | "online"
  // Offline meeting
  name?: string
  url?: string
  lat?: number
  lng?: number
  // Online meeting
  meetingUrl?: string
  dateTime?: string // ISO string: "2024-12-09T17:30:00"
}

// Appointment type for Step 5 overhaul
type Appointment = {
  type: "offline" | "online";
  location?: string;
  time?: { start: string; end: string }; // "HH:mm"
  trackingNo?: string;
  etaDate?: string;      // "YYYY-MM-DD"
  status?: "pending" | "approved";
}

// Document data with detailed specifications
const DOCUMENTS = [
  {
    id: "overview",
    title: "Overview",
    titleJp: "契約概要",
    summary: ["Property, Owner, Brokerage, and Tenant information"],
    keyPoints: "Contract parties and property details",
    details: "Complete overview of all contract parties and property information",
  },
  {
    id: "invoice",
    title: "Invoice", 
    titleJp: "請求書",
    summary: [
      "Lease type: Regular rental contract",
      "Monthly rent: ¥180,000 + Management fee: ¥15,000",
      "Deposit: ¥360,000 (2 months)",
      "Key money: ¥180,000 (1 month)",
      "Renewal fee: ¥180,000 (if renewed)",
      "Termination notice: 60 days required",
    ],
    keyPoints: "At-a-glance before you click Sign",
    details: "Auto-rendered table from Admin's invoice.csv showing amounts, tax, and payment status",
  },
  {
    id: "lease",
    title: "Lease Agreement",
    titleJp: "賃貸借契約書",

    // --- NEW ---
    keyPoints: "2-year regular lease, ¥152,000 rent, 60-day notice, CASA guarantor",

    summary: [
      // 期間・更新
      "Term: 30 Sep 2024 → 30 Sep 2026 (2-year regular lease)",
      "Renewal fee: 1 month of new rent on each renewal",

      // 賃料・初期費用
      "Monthly rent: ¥152,000 (first month prorated ¥116,532)",
      "Deposit / Key money: ¥0 / ¥0",

      // 解約通知・違約金
      "Tenant termination notice: ≥60 days before move-out",
      "Early-termination penalty: <1 yr = 2 months rent; <2 yrs = 1 month; after renewal = none",

      // 保証会社
      "Guarantor (CASA): 50% initial fee; ¥10,000 renewal each year",

      // 禁止事項
      "Prohibited: Airbnb / sub-lease, pets, musical instruments, dangerous items",

      // 修理・鍵
      "Locks: cylinder replacement at tenant cost if key lost",

      // 貸主負担／入居者負担
      "Normal wear = landlord cost; intentional damage = tenant cost (Tokyo Rule)"
    ],
    details: "Complete rental agreement between tenant and property owner",
  },
  {
    id: "important",
    title: "Important Matters",
    titleJp: "重要事項説明書",
    summary: [
      "Licensed agent (宅建士) briefing document",
      "Property: 2LDK, 65㎡, RC structure, built 2018",
      "Location: Shibuya-ku, near station 5min walk",
      "Utilities: Gas, water, electricity setup required",
      "No cooling-off period after signing",
      "Hazard map & zoning information included",
    ],
    keyPoints: "Mandatory pre-contract briefing by law",
    details: "Legal disclosure document explaining all property and contract details",
  },
  {
    id: "tokyo-rule",
    title: "Tokyo Rule Sheet",
    titleJp: "東京ルール説明書",
    summary: [
      "Tokyo metropolitan dispute prevention guidelines",
      "Move-in evidence requirements",
      "Fair cost allocation between tenant and landlord",
    ],
    keyPoints: "Protects from unfair charges",
    details: "Tokyo Rule guidelines for fair rental property cost allocation",
  },
  {
    id: "rent-guarantee",
    title: "Rent Guarantee Agreement",
    titleJp: "家賃保証サービス契約書",
    summary: [
      "CASA guarantees rent payments to landlord",
      "Initial fee: 50% of rent+management fee (¥134,000)",
      "Monthly service fee: 1% of total rent (¥2,680)",
      "Annual renewal: ¥10,000",
      "Coverage: Unpaid rent, late fees, eviction costs",
      "Phone screening required for approval",
    ],
    keyPoints: "CASA guarantees rent to landlord, reduces risk for both parties",
    details: "Comprehensive rent guarantee service with CASA including payment protection",
  },
  {
    id: "fire",
    title: "Fire Insurance",
    titleJp: "火災保険",
    summary: [
      "Provider: Rakuten Home Support Lite", 
      "Premium: ¥20,000 for 2 years",
      "Earthquake coverage: +¥4,000 (optional)",
      "Contract numbers: Main & Sub/QR required",
      "Coverage: Fire, Lightning, Explosion, Liability ¥10M",
      "Apply online → Submit contract numbers to app",
    ],
    keyPoints: "Buy before key hand-over. 2-yr plan ≈ ¥20k (¥24k with earthquake)",
    details: "Mandatory fire and liability insurance for rental property",
  },
]

// Step Tracker Component
const StepTracker = ({ current }: { current: number }) => {
  const steps = ["Application", "Documents", "Screening", "Approval", "Payment & Contract", "Move-in"]

  return (
    <div className="flex items-center justify-center space-x-2 py-4 overflow-x-auto">
      {steps.map((step, index) => (
        <div key={index} className="flex items-center">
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
            {index + 1 < current ? <Check className="w-4 h-4" /> : index + 1}
          </div>
          <span className={`ml-2 text-sm ${index + 1 === current ? "font-medium" : "text-gray-600"}`}>{step}</span>
          {index < steps.length - 1 && <ChevronRight className="w-4 h-4 text-gray-400 mx-2" />}
        </div>
      ))}
    </div>
  )
}

// Primary Tabs Component
const PrimaryTabs = ({
  activeTab,
  onTabChange,
}: {
  activeTab: string
  onTabChange: (tab: string) => void
}) => {
  return (
    <div className="flex border-b border-gray-200">
      {["Payment", "Appointment", "Documents"].map((tab) => (
        <button
          key={tab}
          onClick={() => onTabChange(tab)}
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
            activeTab === tab
              ? "border-emerald-500 text-emerald-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  )
}

// Sub Tabs Component
const SubTabs = ({
  items,
  activeTab,
  onTabChange,
  documentStatuses,
}: {
  items: typeof DOCUMENTS
  activeTab: string
  onTabChange: (tab: string) => void
  documentStatuses: Record<string, DocumentStatus>
}) => {
  return (
    <div className="flex space-x-1 overflow-x-auto py-2 border-b border-gray-100">
      {items.map((item) => {
        const status = documentStatuses[item.id]?.status || "unchecked"
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`
              flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap
              transition-colors ${
                activeTab === item.id ? "bg-emerald-100 text-emerald-700" : "text-gray-600 hover:bg-gray-100"
              }
            `}
          >
            <span>{item.title}</span>
            {status === "agreed" && <Check className="w-4 h-4 text-emerald-600" />}
          </button>
        )
      })}
    </div>
  )
}

// PDF Modal Component
const PDFModal = ({
  isOpen,
  onClose,
  title,
}: {
  isOpen: boolean
  onClose: () => void
  title: string
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold">{title} - PDF Preview</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 flex items-center justify-center h-96 bg-gray-50">
          <div className="text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">PDF Preview Placeholder</p>
            <p className="text-sm text-gray-500 mt-2">In production, this would show the actual PDF document</p>
          </div>
        </div>
      </div>
    </div>
  )
}



// Drive Link Input Component
const DriveLinkInput = ({
  value,
  onChange,
  uploadStatus,
  onUploadStatusChange,
  sendToTenant,
  onSendToTenantChange,
  internalNote,
  onInternalNoteChange,
}: {
  value: string
  onChange: (value: string) => void
  uploadStatus: string
  onUploadStatusChange: (status: string) => void
  sendToTenant: boolean
  onSendToTenantChange: (value: boolean) => void
  internalNote: string
  onInternalNoteChange: (value: string) => void
}) => {
  return (
    <div className="space-y-4">
      <div className="flex space-x-2">
        <Input
          placeholder="Google Drive link..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1"
        />
        <Button variant="outline" size="sm">
          <Paperclip className="w-4 h-4 mr-2" />
          Attach
        </Button>
      </div>

      <div className="flex items-center space-x-4">
        <Select value={uploadStatus} onValueChange={onUploadStatusChange}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Not Uploaded">Not Uploaded</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
          </SelectContent>
        </Select>

        <button onClick={() => onSendToTenantChange(!sendToTenant)} className="flex items-center space-x-2">
          {sendToTenant ? (
            <ToggleRight className="w-6 h-6 text-emerald-500" />
          ) : (
            <ToggleLeft className="w-6 h-6 text-gray-400" />
          )}
          <span className="text-sm">Send to Tenant</span>
        </button>
      </div>

      <Textarea
        placeholder="Internal note..."
        value={internalNote}
        onChange={(e) => onInternalNoteChange(e.target.value)}
        rows={3}
      />
    </div>
  )
}

// Meeting Place Component
const MeetingPlace = ({
  place,
  onPlaceChange,
  isEditable = false,
}: {
  place: MeetingPlace
  onPlaceChange?: (place: MeetingPlace) => void
  isEditable?: boolean
}) => {
  const formatDateTime = (isoString: string) => {
    const date = new Date(isoString)
    return {
      date: date.toLocaleDateString('ja-JP', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric', 
        weekday: 'short' 
      }),
      time: date.toLocaleTimeString('ja-JP', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    }
  }

  const getDateTimeParts = (isoString: string) => {
    const date = new Date(isoString)
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      hour: date.getHours(),
      minute: date.getMinutes()
    }
  }

  const setDateTime = (field: 'year' | 'month' | 'day' | 'hour' | 'minute', value: number) => {
    const currentDate = new Date(place.dateTime || new Date())
    
    if (field === 'year') currentDate.setFullYear(value)
    if (field === 'month') currentDate.setMonth(value - 1)
    if (field === 'day') currentDate.setDate(value)
    if (field === 'hour') currentDate.setHours(value)
    if (field === 'minute') currentDate.setMinutes(value)
    
    onPlaceChange?.({ ...place, dateTime: currentDate.toISOString() })
  }

  // Generate options for date/time selectors
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 2 }, (_, i) => currentYear + i)
  const months = Array.from({ length: 12 }, (_, i) => i + 1)
  const days = Array.from({ length: 31 }, (_, i) => i + 1)
  const hours = Array.from({ length: 24 }, (_, i) => i)
  const minutes = [0, 15, 30, 45]

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="text-lg flex items-center space-x-2">
          {place.type === "online" ? <Video className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}
          <span>{place.type === "online" ? "Online Meeting" : "Meeting Place"}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Meeting Type Selection (Admin only) */}
        {isEditable && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Meeting Type / ミーティング形式</label>
            <div className="flex gap-4">
              <Button
                variant={place.type === "offline" ? "default" : "outline"}
                size="sm"
                onClick={() => onPlaceChange?.({ ...place, type: "offline" })}
                className="flex items-center gap-2"
              >
                <MapPin className="w-4 h-4" />
                Offline
              </Button>
              <Button
                variant={place.type === "online" ? "default" : "outline"}
                size="sm"
                onClick={() => onPlaceChange?.({ ...place, type: "online" })}
                className="flex items-center gap-2"
              >
                <Video className="w-4 h-4" />
                Online
              </Button>
            </div>
          </div>
        )}

        {place.type === "offline" ? (
          /* Offline Meeting Content */
          <>
            {isEditable ? (
              <Input
                value={place.name || ""}
                onChange={(e) => onPlaceChange?.({ ...place, name: e.target.value })}
                placeholder="Search location..."
              />
            ) : (
              <div>
                <p className="font-medium">{place.name}</p>
                <a
                  href={place.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline text-sm flex items-center space-x-1"
                >
                  <span>View on Google Maps</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}

            <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
              <div className="text-center text-gray-500">
                <MapPin className="w-8 h-8 mx-auto mb-2" />
                <p className="text-sm">Map Preview</p>
                <p className="text-xs">Google Maps iframe would be here</p>
              </div>
            </div>
          </>
        ) : (
          /* Online Meeting Content */
          <>
            {/* Google Meet URL */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Video className="w-4 h-4 text-blue-600" />
                <span className="font-medium text-blue-800">Google Meet</span>
              </div>
              <a
                href={place.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline text-sm flex items-center space-x-1"
              >
                <span>{place.meetingUrl}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Date and Time Selection (Admin) or Display (Tenant) */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span className="font-medium">Meeting Date & Time / 会議日時</span>
              </div>
              
              {isEditable ? (
                /* Admin: Editable Date/Time Selectors */
                <div className="grid grid-cols-2 gap-4">
                  {/* Date Selection */}
                  <div className="space-y-2">
                    <label className="text-sm text-gray-600">Date / 日付</label>
                    <div className="flex gap-1">
                      <Select 
                        value={getDateTimeParts(place.dateTime || "").year.toString()} 
                        onValueChange={(v) => setDateTime("year", Number(v))}
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {years.map(year => (
                            <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      <Select 
                        value={getDateTimeParts(place.dateTime || "").month.toString()} 
                        onValueChange={(v) => setDateTime("month", Number(v))}
                      >
                        <SelectTrigger className="w-16">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {months.map(month => (
                            <SelectItem key={month} value={month.toString()}>{month}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      <Select 
                        value={getDateTimeParts(place.dateTime || "").day.toString()} 
                        onValueChange={(v) => setDateTime("day", Number(v))}
                      >
                        <SelectTrigger className="w-16">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {days.map(day => (
                            <SelectItem key={day} value={day.toString()}>{day}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Time Selection */}
                  <div className="space-y-2">
                    <label className="text-sm text-gray-600">Time / 時間</label>
                    <div className="flex gap-1 items-center">
                      <Select 
                        value={getDateTimeParts(place.dateTime || "").hour.toString()} 
                        onValueChange={(v) => setDateTime("hour", Number(v))}
                      >
                        <SelectTrigger className="w-16">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {hours.map(hour => (
                            <SelectItem key={hour} value={hour.toString()}>{hour.toString().padStart(2, '0')}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      <span>:</span>
                      
                      <Select 
                        value={getDateTimeParts(place.dateTime || "").minute.toString()} 
                        onValueChange={(v) => setDateTime("minute", Number(v))}
                      >
                        <SelectTrigger className="w-16">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {minutes.map(minute => (
                            <SelectItem key={minute} value={minute.toString()}>{minute.toString().padStart(2, '0')}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      <span className="text-sm text-gray-500 ml-2">- 19:00</span>
                    </div>
                  </div>
                </div>
              ) : (
                /* Tenant: Read-only Date/Time Display */
                place.dateTime && (
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-600" />
                      <div>
                        <p className="font-medium">{formatDateTime(place.dateTime).date}</p>
                        <p className="text-sm text-gray-600">{formatDateTime(place.dateTime).time} - 19:00</p>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

// Main Component
export default function PaymentContract() {
  const { toast } = useToast()
  const [view, setView] = useState<"tenant" | "admin">("tenant")
  const [primaryTab, setPrimaryTab] = useState("Payment")
  const [activeSubTab, setActiveSubTab] = useState("overview")
  const [documentStatuses, setDocumentStatuses] = useState<Record<string, DocumentStatus>>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('rental-documents') : null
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
  const [pdfModalOpen, setPdfModalOpen] = useState(false)
  const [pdfModalTitle, setPdfModalTitle] = useState("")
  const [questionModalOpen, setQuestionModalOpen] = useState(false)
  
  // Save document statuses to localStorage
  useEffect(() => {
    localStorage.setItem('rental-documents', JSON.stringify(documentStatuses))
  }, [documentStatuses])
  
  // Get current date and set default meeting time to 17:30-19:00 today
  const getDefaultDateTime = () => {
    const now = new Date()
    now.setHours(17, 30, 0, 0) // 17:30:00
    return now.toISOString()
  }

  const [meetingPlace, setMeetingPlace] = useState<MeetingPlace>({
    type: "offline",
    name: "Starbucks @ Shibuya Stream",
    url: "https://g.co/kgs/h5BL6Rx",
    lat: 35.6580339,
    lng: 139.7016358,
    meetingUrl: "https://meet.google.com/nbi-rnxk-rgg",
    dateTime: getDefaultDateTime(),
  })

  // New state for Step 5 overhaul
  const [documentsFolderUrl, setDocumentsFolderUrl] = useState("")
  const [appointment, setAppointment] = useState<Appointment>({
    type: "offline",
    location: "新高円寺駅 1番出口",
    time: { start: "10:00", end: "19:00" },
    status: "pending"
  })

  // Sample data for overview and lease
  const [overviewData] = useState<OverviewData>({
    property: {
      addressJP: "東京都渋谷区恵比寿4-20-3 恵比寿ガーデンプレイスタワー",
      addressEN: "4-20-3 Ebisu, Shibuya-ku, Tokyo, Ebisu Garden Place Tower",
      room: "2101",
      sizeM2: 65,
      structure: "RC"
    },
    owner: {
      name: "株式会社 不動産オーナー",
      phone: "03-1234-5678",
      address: "東京都渋谷区恵比寿1-1-1"
    },
    brokerage: {
      nameJP: "アットハース株式会社",
      nameEN: "AtHearth Inc.",
      phone: "03-8765-4321", 
      address: "東京都渋谷区恵比寿2-2-2"
    },
    tenant: {
      name: "山田 太郎",
      phone: "090-1234-5678",
      emergencyContact: "090-8765-4321"
    }
  })

  const [leaseData] = useState<LeaseData>({
    termStart: "2024-09-30",
    termEnd: "2026-09-30", 
    rent: 152000,
    deposit: 0,
    keyMoney: 0,
    renewalFeeMonths: 1,
    noticeTenantDays: 60,
    noticeLandlordMonths: 6,
    penaltyPreMoveInMonths: 1,
    penaltyWithin1YrMonths: 2,
    penaltyWithin2YrsMonths: 1,
    guarantorInitialPercent: 50,
    guarantorRenewalFee: 10000,
    prohibited: ["Airbnb", "Pets", "Musical instruments", "Dangerous items"],
    landlordRepair: "Normal wear = landlord cost",
    tenantRepair: "Intentional damage = tenant cost (Tokyo Rule)"
  })

  const [importantMattersData] = useState<ImportantMattersData>({
    structure: "RC",
    seismicCode: "New",
    zone: "第一種住居地域",
    rent: 152000,
    leaseYears: 2,
    noticeTenantDays: 60,
    floodRisk: "0.5-1m",
    floodHistory10yrs: false,
    legalRestrictions: [],
    equipmentRepair: "Owner",
    driveLink: "",
    status: "unchecked",
    // New fields for 5-section breakdown
    legalZone: "第一種住居地域",
    rebuildRestriction: false,
    asbestos: false,
    floodRiskLevel: "0.5-1m",
    equipmentOwner: "Owner",
    psychologicalStigma: false,
    nearbyRiskFacility: "なし"
  })

  const [tokyoRuleData] = useState<TokyoRuleData>({
    exitCleaningCapYen: 76000,
    acCleanInterval: 24,
    disputeContact: "03-5320-4958",
    adrURL: "https://tokyo-adr.com"
  })

  const [guaranteeData, setGuaranteeData] = useState<GuaranteeData>({
    company: "Orico Rent Insure",
    initialPercent: 50,
    renewalFee: 10000,
    coverage: "Unpaid rent, damages, legal fees"
  })

  const [fireInsuranceData, setFireInsuranceData] = useState<FireInsuranceData>({
    provider: "Rakuten Home Support Lite",
    contractNoMain: "8369287",
    contractNoSub: "QR-123456",
    premium: 20000,
    earthquakeAddOn: false,
    liability: 10000000,
    personalBelongings: 1000000,
    url: "https://www.tokyu-housing-lease.co.jp/contractor/insurance/safety/",
    status: "unchecked"
  })

  // Initialize from URL and localStorage
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const viewParam = urlParams.get("view")
    if (viewParam === "admin") setView("admin")

    // Load document statuses from localStorage
    const saved = localStorage.getItem("rental-document-statuses")
    if (saved) {
      setDocumentStatuses(JSON.parse(saved))
    } else {
      // Initialize default statuses
      const initial: Record<string, DocumentStatus> = {}
      DOCUMENTS.forEach((doc) => {
        initial[doc.id] = {
          id: doc.id,
          tag: "pending",
          status: "unchecked",
          driveLink: "",
          uploadStatus: "Not Uploaded",
          sendToTenant: false,
          internalNote: "",
          // Initialize sectionTags for lease and tokyo-rule documents
          sectionTags: doc.id === "lease" ? {
            term: "pending",
            notice: "pending", 
            penalty: "pending",
            renewal: "pending",
            rent: "pending",
            guarantor: "pending",
            prohibited: "pending",
            repairs: "pending"
          } : doc.id === "tokyo-rule" ? {
            "A1": "pending",
            "A2": "pending",
            "A3": "pending",
            "A4": "pending",
            "B1": "pending",
            "B2": "pending",
            "B3": "pending",
            "C1": "pending",
            "C2": "pending"
          } : doc.id === "rent-guarantee" ? {
            "keypoints": "pending",
            "summary": "pending",
            "phonefaq": "pending"
          } : doc.id === "fire" ? {
            "coverage": "pending",
            "addons": "pending",
            "application": "pending",
            "renewal": "pending"
          } : undefined
        }
      })
      setDocumentStatuses(initial)
    }
  }, [])

  // Save to localStorage when statuses change
  useEffect(() => {
    localStorage.setItem("rental-document-statuses", JSON.stringify(documentStatuses))
  }, [documentStatuses])

  // Important Matters section tags
  const [importantSectionTags, setImportantSectionTags] = useState<Record<string, DocTag>>({
    legal: "pending",
    risk: "pending", 
    building: "pending",
    equipment: "pending",
    psycho: "pending"
  })

  const handleImportantTagChange = (key: string, tag: DocTag) => {
    setImportantSectionTags(prev => ({ ...prev, [key]: tag }))
  }

  const handleTokyoTagChange = (key: string, tag: DocTag) => {
    updateDocumentStatus("tokyo-rule", {
      sectionTags: { 
        ...documentStatuses["tokyo-rule"]?.sectionTags, 
        [key]: tag 
      }
    })
  }

  const handleRentGuaranteeTagChange = (key: string, tag: DocTag) => {
    updateDocumentStatus("rent-guarantee", {
      sectionTags: { 
        ...documentStatuses["rent-guarantee"]?.sectionTags, 
        [key]: tag 
      }
    })
  }

  const handleFireTagChange = (key: string, tag: DocTag) => {
    updateDocumentStatus("fire", {
      sectionTags: { 
        ...documentStatuses["fire"]?.sectionTags, 
        [key]: tag 
      }
    })
  }

  // Check if all documents are tagged and show question modal
  const needAskItems = [
    // Document-level tags
    ...DOCUMENTS.filter(d => documentStatuses[d.id]?.tag === "needAsk").map(d => d.title),
    // Section-level tags for lease
    ...Object.entries(documentStatuses.lease?.sectionTags || {})
      .filter(([_, tag]) => tag === "needAsk")
      .map(([sectionKey]) => `Lease Section: ${sectionKey}`),
    // Section-level tags for important matters
    ...Object.entries(importantSectionTags)
      .filter(([_, tag]) => tag === "needAsk")
      .map(([sectionKey]) => `Important Matters Section: ${sectionKey}`),
    // Section-level tags for tokyo rule
    ...Object.entries(documentStatuses["tokyo-rule"]?.sectionTags || {})
      .filter(([_, tag]) => tag === "needAsk")
      .map(([sectionKey]) => `Tokyo Rule Section: ${sectionKey}`),
    // Section-level tags for rent guarantee
    ...Object.entries(documentStatuses["rent-guarantee"]?.sectionTags || {})
      .filter(([_, tag]) => tag === "needAsk")
      .map(([sectionKey]) => `Rent Guarantee Section: ${sectionKey}`),
    // Section-level tags for fire insurance
    ...Object.entries(documentStatuses["fire"]?.sectionTags || {})
      .filter(([_, tag]) => tag === "needAsk")
      .map(([sectionKey]) => `Fire Insurance Section: ${sectionKey}`)
  ];
  
  useEffect(() => {
    const allDocsTagged = DOCUMENTS.every(d => documentStatuses[d.id]?.tag !== "pending");
    const allLeaseSectionsTagged = Object.values(documentStatuses.lease?.sectionTags || {}).every(tag => tag !== "pending");
    const allImportantSectionsTagged = Object.values(importantSectionTags).every(tag => tag !== "pending");
    const allTokyoSectionsTagged = Object.values(documentStatuses["tokyo-rule"]?.sectionTags || {}).every(tag => tag !== "pending");
    const allRentGuaranteeSectionsTagged = Object.values(documentStatuses["rent-guarantee"]?.sectionTags || {}).every(tag => tag !== "pending");
    const allFireSectionsTagged = Object.values(documentStatuses["fire"]?.sectionTags || {}).every(tag => tag !== "pending");
    const allTagged = allDocsTagged && allLeaseSectionsTagged && allImportantSectionsTagged && allTokyoSectionsTagged && allRentGuaranteeSectionsTagged && allFireSectionsTagged;
    
    if (allTagged && needAskItems.length > 0 && !questionModalOpen && view === "tenant") {
      setQuestionModalOpen(true);
    }
  }, [documentStatuses, importantSectionTags, needAskItems.length, questionModalOpen, view])



  const updateDocumentStatus = (docId: string, updates: Partial<DocumentStatus>) => {
    setDocumentStatuses((prev) => ({
      ...prev,
      [docId]: { ...prev[docId], ...updates },
    }))
  }

  const handleSectionTagChange = (sectionKey: string, tag: DocTag) => {
    updateDocumentStatus("lease", {
      sectionTags: { 
        ...documentStatuses.lease?.sectionTags, 
        [sectionKey]: tag 
      }
    })
  }

  const handleAgree = (docId: string) => {
    updateDocumentStatus(docId, { status: "agreed" })
    
    // Auto-navigation for tenant flow
    if (view === "tenant") {
      if (docId === "important") {
        // Important Matters confirmed → navigate to lease
        console.log("Important Matters confirmed - navigating to Lease Agreement")
        setTimeout(() => setActiveSubTab("lease"), 500)
      } else if (docId === "lease") {
        // Lease → e-signature flow
        console.log("Proceeding to e-signature - ready for Step 6")
        // TODO: openSignatureModal() → onSuccess → stepWizard.next()
      }
    }
  }

  const handleTagChange = (docId: string, tag: DocTag) => {
    updateDocumentStatus(docId, { tag })
  }

  const handleSaveQuestions = (questionText: string) => {
    if (questionText.trim()) {
      // Save questions to localStorage or API
      localStorage.setItem("rental-tenant-questions", questionText)
      console.log("Tenant questions saved:", questionText)
    }
    setQuestionModalOpen(false)
  }

  const handlePreview = (title: string) => {
    setPdfModalTitle(title)
    setPdfModalOpen(true)
  }

  // TODO: Replace with actual API calls
  const updateOverview = (diff: Partial<OverviewData>) => {
    console.log("Update overview:", diff)
    // TODO: API call to update overview data
  }

  const updateLeaseData = async (diff: Partial<LeaseData>) => {
    console.log("Update lease data:", diff)
    // TODO: API call to update lease data
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
  }

  const updateImportantMattersData = async (diff: Partial<ImportantMattersData>) => {
    console.log("Update important matters data:", diff)
    // TODO: API call to update important matters data
  }

  const updateTokyoRuleData = async (diff: Partial<TokyoRuleData>) => {
    console.log("Update Tokyo Rule data:", diff)
    // TODO: API call to update Tokyo Rule data
  }

  const updateGuaranteeData = async (diff: Partial<GuaranteeData>) => {
    setGuaranteeData(prev => ({ ...prev, ...diff }))
    console.log("Update Guarantee data:", diff)
    // TODO: API call to update Guarantee data
  }

  const updateFireInsuranceData = async (diff: Partial<FireInsuranceData>) => {
    setFireInsuranceData(prev => ({ ...prev, ...diff }))
    console.log("Update Fire Insurance data:", diff)
    // TODO: API call to update Fire Insurance data
  }

  // New function for Step 5 overhaul
  const saveAppointment = async (diff: Partial<Appointment>) => {
    setAppointment(prev => ({ ...prev, ...diff }))
    console.log("Save appointment:", diff)
    // TODO: API call to save appointment data
    
    if (diff.status === "approved") {
      toast({
        title: "Appointment Approved",
        description: "Tenant has been notified of the appointment details.",
      })
      console.log("Send notification")
    }
  }

  const isAllAgreed = DOCUMENTS.every((doc) => documentStatuses[doc.id]?.status === "agreed")

  const currentDocument = DOCUMENTS.find((doc) => doc.id === activeSubTab)

  const themeClass = view === "tenant" ? "bg-emerald-50" : "bg-teal-50"

  return (
    <div className={`min-h-screen ${themeClass}`}>
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto">
          <StepTracker current={5} />
        </div>
      </div>

      {/* View Toggle (for demo) */}
      <div className="max-w-6xl mx-auto p-4">
        <div className="flex space-x-2 mb-4">
          <Button variant={view === "tenant" ? "default" : "outline"} size="sm" onClick={() => setView("tenant")}>
            Tenant View
          </Button>
          <Button variant={view === "admin" ? "default" : "outline"} size="sm" onClick={() => setView("admin")}>
            Admin View
          </Button>
        </div>
      </div>

      {/* Banner for Tenant View */}
      {view === "tenant" && (
        <div className="bg-emerald-100 border border-emerald-200 rounded-2xl mx-4 mb-6 p-4">
          <div className="flex items-start space-x-3">
            <FileText className="w-6 h-6 text-emerald-600 mt-0.5" />
            <div>
              <p className="font-medium text-emerald-800">
                🇺🇸 Here's a quick outline of what we'll cover on signing day.  
                Tag each section as "Reviewed" or "Need to Ask" so the appointment can be faster.
              </p>
              <p className="text-emerald-700 mt-1">
                🇯🇵 当日の説明内容をざっくりまとめました。各セクションを「確認済み」または「当日質問あり」にタグ付けしてください。
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 pb-8">
        <Card className="rounded-2xl shadow-sm">
          <div className="border-b">
            <PrimaryTabs activeTab={primaryTab} onTabChange={setPrimaryTab} />
          </div>

          {primaryTab === "Documents" && (
            <>
              <div className="p-6">
                {/* Drive Folder Button */}
                <DriveFolderButton url={documentsFolderUrl} />
                
                {/* Admin: Drive Folder URL Input */}
                {view === "admin" && (
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Documents Folder URL
                    </label>
                    <Input
                      value={documentsFolderUrl}
                      onChange={(e) => setDocumentsFolderUrl(e.target.value)}
                      placeholder="https://drive.google.com/drive/folders/..."
                      className="w-full"
                    />
                  </div>
                )}
              </div>
              
              <div className="p-4 border-b">
                <SubTabs
                  items={DOCUMENTS}
                  activeTab={activeSubTab}
                  onTabChange={setActiveSubTab}
                  documentStatuses={documentStatuses}
                />
              </div>

              <div className="p-6">
                {view === "tenant" ? (
                  // Tenant View
                  <div className="space-y-6">
                    {activeSubTab === "overview" && (
                      <>
                        <OverviewCard
                          data={overviewData}
                          view={view}
                        />
                        {view === "tenant" && (
                          <DocumentTagButtons
                            docId="overview"
                            tag={documentStatuses.overview?.tag || "pending"}
                            onTagChange={handleTagChange}
                          />
                        )}
                      </>
                    )}
                    
                    {activeSubTab === "lease" && (
                      <>
                        <LeaseAgreementCard
                          data={leaseData}
                          view={view}
                          status={documentStatuses.lease?.status === "agreed" ? "agreed" : "pending"}
                          onAgree={() => handleAgree("lease")}
                          sectionTags={documentStatuses.lease?.sectionTags || {}}
                          onSectionTagChange={handleSectionTagChange}
                        />
                        {view === "tenant" && (
                          <DocumentTagButtons
                            docId="lease"
                            tag={documentStatuses.lease?.tag || "pending"}
                            onTagChange={handleTagChange}
                          />
                        )}
                      </>
                    )}

                    {activeSubTab === "important" && (
                      <>
                        <ImportantMattersCard
                          data={importantMattersData}
                          view={view}
                          status={documentStatuses.important?.status === "agreed" ? "agreed" : "pending"}
                          onAgree={() => handleAgree("important")}
                          sectionTags={importantSectionTags}
                          onSectionTagChange={handleImportantTagChange}
                        />
                        {view === "tenant" && (
                          <DocumentTagButtons
                            docId="important"
                            tag={documentStatuses.important?.tag || "pending"}
                            onTagChange={handleTagChange}
                          />
                        )}
                      </>
                    )}

                    {activeSubTab === "tokyo-rule" && (
                      <>
                        <TokyoRuleCard
                          data={tokyoRuleData}
                          view={view}
                          status={documentStatuses["tokyo-rule"]?.status === "agreed" ? "agreed" : "pending"}
                          tags={documentStatuses["tokyo-rule"]?.sectionTags || {}}
                          onSectionTagChange={handleTokyoTagChange}
                        />
                        {view === "tenant" && (
                          <DocumentTagButtons
                            docId="tokyo-rule"
                            tag={documentStatuses["tokyo-rule"]?.tag || "pending"}
                            onTagChange={handleTagChange}
                          />
                        )}
                      </>
                    )}

                    {activeSubTab === "rent-guarantee" && (
                      <>
                        <RentGuaranteeCard
                          data={guaranteeData}
                          view={view}
                          status={documentStatuses["rent-guarantee"]?.status === "agreed" ? "agreed" : "pending"}
                          tags={documentStatuses["rent-guarantee"]?.sectionTags || {}}
                          onSectionTagChange={handleRentGuaranteeTagChange}
                          onSave={updateGuaranteeData}
                        />
                        {view === "tenant" && (
                          <DocumentTagButtons
                            docId="rent-guarantee"
                            tag={documentStatuses["rent-guarantee"]?.tag || "pending"}
                            onTagChange={handleTagChange}
                          />
                        )}
                      </>
                    )}

                    {activeSubTab === "fire" && (
                      <>
                        <FireInsuranceCard
                          data={fireInsuranceData}
                          view={view}
                          onAgree={() => handleAgree("fire")}
                          onSave={updateFireInsuranceData}
                          tag={documentStatuses["fire"]?.tag || "pending"}
                          onTagChange={(tag) => handleTagChange("fire", tag)}
                          onSectionTagChange={handleFireTagChange}
                          sectionTags={documentStatuses["fire"]?.sectionTags || {}}
                        />
                        {view === "tenant" && (
                          <DocumentTagButtons
                            docId="fire"
                            tag={documentStatuses["fire"]?.tag || "pending"}
                            onTagChange={handleTagChange}
                          />
                        )}
                      </>
                    )}

                    {currentDocument && !["overview", "lease", "important", "tokyo-rule", "rent-guarantee", "fire"].includes(activeSubTab) && (
                      <DocumentCard
                        document={currentDocument}
                        status={documentStatuses[currentDocument.id] || { id: currentDocument.id, tag: "pending", status: "unchecked" }}
                        onPreview={() => handlePreview(currentDocument.title)}
                        onTagChange={handleTagChange}
                      />
                    )}

                    <MeetingPlace place={meetingPlace} />
                  </div>
                ) : (
                  // Admin View
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                      <MeetingPlace place={meetingPlace} onPlaceChange={setMeetingPlace} isEditable={true} />

                      {activeSubTab === "overview" && (
                        <OverviewCard
                          data={overviewData}
                          view={view}
                          onSaveOverview={updateOverview}
                        />
                      )}
                      
                      {activeSubTab === "lease" && (
                        <LeaseAgreementEditor
                          data={leaseData}
                          onSave={updateLeaseData}
                        />
                      )}

                      {activeSubTab === "important" && (
                        <ImportantMattersCard
                          data={importantMattersData}
                          view={view}
                          status={documentStatuses.important?.status === "agreed" ? "agreed" : "pending"}
                          onAgree={() => handleAgree("important")}
                          onSave={updateImportantMattersData}
                          sectionTags={importantSectionTags}
                          onSectionTagChange={handleImportantTagChange}
                        />
                      )}

                      {activeSubTab === "tokyo-rule" && (
                        <TokyoRuleCard
                          data={tokyoRuleData}
                          view="admin"
                          status={documentStatuses["tokyo-rule"]?.status === "agreed" ? "agreed" : "pending"}
                          onSave={updateTokyoRuleData}
                        />
                      )}

                      {currentDocument && !["overview", "lease", "important", "tokyo-rule", "rent-guarantee"].includes(activeSubTab) && (
                        <Card className="rounded-2xl">
                          <CardHeader>
                            <CardTitle>{currentDocument.title}</CardTitle>
                            <p className="text-sm text-gray-600">{currentDocument.titleJp}</p>
                          </CardHeader>
                          <CardContent>
                            <DriveLinkInput
                              value={documentStatuses[currentDocument.id]?.driveLink || ""}
                              onChange={(value) => updateDocumentStatus(currentDocument.id, { driveLink: value })}
                              uploadStatus={documentStatuses[currentDocument.id]?.uploadStatus || "Not Uploaded"}
                              onUploadStatusChange={(status) =>
                                updateDocumentStatus(currentDocument.id, { uploadStatus: status as any })
                              }
                              sendToTenant={documentStatuses[currentDocument.id]?.sendToTenant || false}
                              onSendToTenantChange={(value) =>
                                updateDocumentStatus(currentDocument.id, { sendToTenant: value })
                              }
                              internalNote={documentStatuses[currentDocument.id]?.internalNote || ""}
                              onInternalNoteChange={(value) =>
                                updateDocumentStatus(currentDocument.id, { internalNote: value })
                              }
                            />
                          </CardContent>
                        </Card>
                      )}
                    </div>

                    {/* Admin Sidebar */}
                    <div className="space-y-4">
                      <Card className="rounded-2xl">
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center space-x-2">
                            <User className="w-5 h-5" />
                            <span>Tenant Info</span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div>
                            <p className="text-sm font-medium">John Smith</p>
                            <p className="text-sm text-gray-600">john.smith@email.com</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">Property</p>
                            <p className="text-sm text-gray-600">Shibuya 2LDK</p>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="rounded-2xl">
                        <CardHeader>
                          <CardTitle className="text-lg">Document Status</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            {DOCUMENTS.map((doc) => {
                              const docStatus = documentStatuses[doc.id]
                              const tag = docStatus?.tag || "pending"
                              const tagMap = {
                                reviewed: { label: "Reviewed", cls: "bg-emerald-500 text-white" },
                                needAsk: { label: "Need Ask", cls: "bg-amber-400 text-white" },
                                pending: { label: "Pending", cls: "bg-gray-200 text-gray-700" }
                              }
                              const badge = tagMap[tag]
                              
                              return (
                                <div key={doc.id} className="flex items-center justify-between">
                                  <span className="text-sm">{doc.title}</span>
                                  <Badge className={badge.cls}>
                                    {badge.label}
                                  </Badge>
                                </div>
                              )
                            })}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {primaryTab === "Appointment" && (
            <div className="p-6">
              {view === "admin" ? (
                // Admin View
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Preferred slots (Tenant)</h3>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Sample tenant preference: Weekdays 15:00-19:00</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900">Delivery Method</h4>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-3">
                        <input
                          type="radio"
                          id="offline"
                          checked={appointment.type === "offline"}
                          onChange={() => saveAppointment({ type: "offline" })}
                          className="h-4 w-4 text-emerald-600"
                        />
                        <label htmlFor="offline" className="font-medium">Offline hand-over</label>
                      </div>
                      
                      {appointment.type === "offline" && (
                        <div className="ml-7 space-y-4">
                          <LocationInput
                            value={appointment.location || ""}
                            onChange={(value) => saveAppointment({ location: value })}
                          />
                          <TimePickerRange
                            startTime={appointment.time?.start || "10:00"}
                            endTime={appointment.time?.end || "19:00"}
                                                       onStartTimeChange={(start) => saveAppointment({ time: { start, end: appointment.time?.end || "19:00" } })}
                           onEndTimeChange={(end) => saveAppointment({ time: { start: appointment.time?.start || "10:00", end } })}
                          />
                        </div>
                      )}

                      <div className="flex items-center space-x-3">
                        <input
                          type="radio"
                          id="online"
                          checked={appointment.type === "online"}
                          onChange={() => saveAppointment({ type: "online" })}
                          className="h-4 w-4 text-emerald-600"
                        />
                        <label htmlFor="online" className="font-medium">Online (Letter Pack)</label>
                      </div>
                      
                      {appointment.type === "online" && (
                        <div className="ml-7 space-y-4">
                          <LetterPackInput
                            trackingNo={appointment.trackingNo || ""}
                            etaDate={appointment.etaDate || ""}
                            onTrackingNoChange={(value) => saveAppointment({ trackingNo: value })}
                            onEtaDateChange={(value) => saveAppointment({ etaDate: value })}
                          />
                        </div>
                      )}
                    </div>

                    <Button
                      onClick={() => saveAppointment({ status: "approved" })}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl"
                    >
                      Approve & Notify
                    </Button>
                  </div>
                </div>
              ) : (
                // Tenant View
                <div className="text-center py-8">
                  {appointment.status === "approved" ? (
                    <div className="space-y-4">
                      <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                        <Check className="w-8 h-8 text-emerald-600" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900">🎉 Appointment confirmed!</h3>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="font-medium">Type: {appointment.type === "offline" ? "Offline hand-over" : "Online (Letter Pack)"}</p>
                        {appointment.type === "offline" ? (
                          <>
                            <p>Place: {appointment.location}</p>
                            <p>Time: {appointment.time?.start} – {appointment.time?.end}</p>
                          </>
                        ) : (
                          <>
                            <p>Tracking No: {appointment.trackingNo}</p>
                            <p>ETA Date: {appointment.etaDate}</p>
                          </>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Clock className="w-16 h-16 text-gray-400 mx-auto" />
                      <h3 className="text-lg font-medium text-gray-900">Pending approval by AtHearth</h3>
                      <p className="text-gray-600">Your appointment request is being processed</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {primaryTab === "Payment" && (
            <div className="p-6">
              <div className="text-center py-12">
                <CreditCard className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Payment Section</h3>
                <p className="text-gray-600">Payment processing interface would be implemented here</p>
              </div>
            </div>
          )}
        </Card>

        {/* Continue Button for Tenant */}
        {view === "tenant" && primaryTab === "Documents" && isAllAgreed && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4">
            <div className="max-w-6xl mx-auto">
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-2xl">
                Continue to Next Step
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* PDF Modal */}
      <PDFModal isOpen={pdfModalOpen} onClose={() => setPdfModalOpen(false)} title={pdfModalTitle} />
      
      {/* Question Modal */}
      <QuestionModal 
        open={questionModalOpen}
        items={needAskItems}
        onSave={handleSaveQuestions}
      />
      
      {/* Toast Notifications */}
      <Toaster />
    </div>
  )
}
