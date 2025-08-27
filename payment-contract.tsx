"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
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
import { PaymentCard, type PaymentData } from "@/components/PaymentCard"
import { ContractDocsNav, type DocTab } from "@/components/ContractDocsNav"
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
import AppointmentCard, { type AppointmentData } from "@/components/AppointmentCard"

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

// --- ADD: lightweight read-only banner component ---
const ReadOnlyBanner = ({
  emoji,
  titleEn,
  titleJp,
  noteEn,
  noteJp,
  ctaLabel,
  onCta,
  tone = "amber", // "amber" | "blue"
}: {
  emoji: string
  titleEn: string
  titleJp: string
  noteEn?: string
  noteJp?: string
  ctaLabel?: string
  onCta?: () => void
  tone?: "amber" | "blue"
}) => {
  const toneClass =
    tone === "blue"
      ? "border-blue-200 bg-blue-50"
      : "border-amber-200 bg-amber-50"

  return (
    <div className={`mb-4 rounded-xl border p-4 ${toneClass}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="text-sm">
          <div className="font-semibold flex items-center gap-2">
            <span className="text-base">{emoji}</span>
            <span>{titleEn}</span>
          </div>
          <div className="text-gray-700">{titleJp}</div>
          {(noteEn || noteJp) && (
            <div className="mt-2 text-xs text-gray-600 space-y-1">
              {noteEn && <div>{noteEn}</div>}
              {noteJp && <div>{noteJp}</div>}
            </div>
          )}
        </div>
        {ctaLabel && onCta && (
          <Button size="sm" variant="outline" onClick={onCta}>
            {ctaLabel}
          </Button>
        )}
      </div>
    </div>
  )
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

// --- Invoice types ---
type InvoiceData = {
  // Totals
  monthlyTotal: number
  initialTotal: number
  // Basic fees
  rentMonthly: number
  managementFee: number
  guarantorMonthlyRatePercent: 1 | 2
  // Payee for monthly items
  rentMonthlyPayee?: "athearth" | "management"
  managementFeePayee?: "athearth" | "management"
  guarantorMonthlyPayee?: "athearth" | "management"
  proratedRent: number
  proratedMgmt: number
  keyMoney: number
  deposit: number
  advertisingFee: number
  // Additional costs
  brokerFee: number
  keyExchangeFee: number
  insuranceFee: number
  guarantorFee: number
  miscFee: number
  // Payee for one-time items
  proratedRentPayee?: "athearth" | "management"
  proratedMgmtPayee?: "athearth" | "management"
  keyMoneyPayee?: "athearth" | "management"
  depositPayee?: "athearth" | "management"
  advertisingFeePayee?: "athearth" | "management"
  brokerFeePayee?: "athearth" | "management"
  keyExchangeFeePayee?: "athearth" | "management"
  insuranceFeePayee?: "athearth" | "management"
  guarantorFeePayee?: "athearth" | "management"
  miscFeePayee?: "athearth" | "management"
  otherFeesText: string
  utilitiesEstimate: number
  // Monetary conditions / notes
  depositForfeit: number
  guaranteeText: string
  maintenanceText: string
  freeRentMonths: number
  renewalFeeText: string
  creditCardText: string
  negotiationText: string
  freeRentDetail: string
  moveInGuaranteeText: string
  // Tenant visible extra
  contractFixedTerm: string // e.g., "No (renewable)"
  freeRent: string          // e.g., "None"
  moveInConditions: string  // e.g., pets policy
}

const defaultInvoiceData: InvoiceData = {
  monthlyTotal: 233000,
  initialTotal: 771238,
  rentMonthly: 218000,
  managementFee: 15000,
  guarantorMonthlyRatePercent: 1,
  rentMonthlyPayee: "management",
  managementFeePayee: "management",
  guarantorMonthlyPayee: "management",
  proratedRent: 168775,
  proratedMgmt: 11613,
  keyMoney: 0,
  deposit: 218000,
  advertisingFee: 218000,
  brokerFee: 239800,
  keyExchangeFee: 0,
  insuranceFee: 16550,
  guarantorFee: 116500,
  miscFee: 0,
  proratedRentPayee: "management",
  proratedMgmtPayee: "management",
  keyMoneyPayee: "management",
  depositPayee: "management",
  advertisingFeePayee: "management",
  brokerFeePayee: "athearth",
  keyExchangeFeePayee: "management",
  insuranceFeePayee: "management",
  guarantorFeePayee: "management",
  miscFeePayee: "management",
  otherFeesText: "清掃費：44,000円、　エアコン清掃費：22,000円",
  utilitiesEstimate: 0,
  depositForfeit: 0,
  guaranteeText: "¥0",
  maintenanceText: "N/A",
  freeRentMonths: 0,
  renewalFeeText: "新賃料 1ヶ月",
  creditCardText: "N/A",
  negotiationText: "N/A",
  freeRentDetail: "N/A",
  moveInGuaranteeText: "加入要 レジデンシャルパートナーズ　保証料：賃料等の50％(最低2万)、月額保証・事務手数料：賃料等の1％(",
  contractFixedTerm: "No (renewable)",
  freeRent: "None",
  moveInConditions: "ペット相談：小型犬可　猫可　小型犬又は猫1匹迄",
}

const InvoiceEditor = ({ data, onSave }: { data: InvoiceData, onSave: (d: Partial<InvoiceData>) => void }) => {
  const [draft, setDraft] = useState<InvoiceData>(data)
  const computeGuarantorMonthly = (d: InvoiceData) => Math.round(((d.rentMonthly || 0) + (d.managementFee || 0)) * (d.guarantorMonthlyRatePercent || 1) / 100)

  const numberInput = (label: string, value: number, onChange: (v: number) => void, placeholder?: string) => (
    <div>
      <label className="text-sm font-medium">{label}</label>
      <Input type="number" value={value} onChange={(e) => onChange(Number(e.target.value || 0))} placeholder={placeholder} />
    </div>
  )

  const save = () => onSave(draft)
  const recalcMonthly = () => setDraft(prev => ({ ...prev, monthlyTotal: (prev.rentMonthly || 0) + (prev.managementFee || 0) + computeGuarantorMonthly(prev) }))
  const recalcInitial = () => {
    const sum = (draft.proratedRent||0)+(draft.proratedMgmt||0)+(draft.deposit||0)+(draft.keyMoney||0)+(draft.keyExchangeFee||0)+(draft.guarantorFee||0)+(draft.insuranceFee||0)+(draft.brokerFee||0)+(draft.miscFee||0)
    setDraft(prev => ({ ...prev, initialTotal: sum }))
  }

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle>Invoice Editor / 請求内訳（管理）</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 支払先タブ（AtHearth / 管理会社） */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly / 月次 */}
          <div className="border rounded-lg p-4">
            <h4 className="font-medium mb-3">Monthly / 月次</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {numberInput("月額家賃 / Rent", draft.rentMonthly, v => setDraft(prev => { const next={ ...prev, rentMonthly: v }; next.monthlyTotal = (next.rentMonthly||0)+(next.managementFee||0)+computeGuarantorMonthly(next); return next }))}
              {numberInput("管理費 / Management fee", draft.managementFee, v => setDraft(prev => { const next={ ...prev, managementFee: v }; next.monthlyTotal = (next.rentMonthly||0)+(next.managementFee||0)+computeGuarantorMonthly(next); return next }))}
              <div>
                <label className="text-sm font-medium">保証会社 月額料 / Guarantor monthly</label>
                <div className="flex items-center gap-2">
                  <Select value={String(draft.guarantorMonthlyRatePercent)} onValueChange={(val) => setDraft(prev => { const next={ ...prev, guarantorMonthlyRatePercent: (val === "2" ? 2 : 1) as 1 | 2 }; next.monthlyTotal = (next.rentMonthly||0)+(next.managementFee||0)+computeGuarantorMonthly(next); return next })}>
                    <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1%</SelectItem>
                      <SelectItem value="2">2%</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-sm text-gray-700">= ¥ {computeGuarantorMonthly(draft).toLocaleString()}</span>
                </div>
              </div>
            </div>
            {/* Payee selectors */}
            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-gray-700">
              <div className="flex items-center justify-between gap-2">
                <span>Rent payee</span>
                <Select value={draft.rentMonthlyPayee || "management"} onValueChange={(v) => setDraft({ ...draft, rentMonthlyPayee: v as any })}>
                  <SelectTrigger className="h-8 w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="athearth">AtHearth</SelectItem>
                    <SelectItem value="management">Management Co.</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>Mgmt payee</span>
                <Select value={draft.managementFeePayee || "management"} onValueChange={(v) => setDraft({ ...draft, managementFeePayee: v as any })}>
                  <SelectTrigger className="h-8 w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="athearth">AtHearth</SelectItem>
                    <SelectItem value="management">Management Co.</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>Guarantor monthly payee</span>
                <Select value={draft.guarantorMonthlyPayee || "management"} onValueChange={(v) => setDraft({ ...draft, guarantorMonthlyPayee: v as any })}>
                  <SelectTrigger className="h-8 w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="athearth">AtHearth</SelectItem>
                    <SelectItem value="management">Management Co.</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="mt-3">
              <label className="text-sm font-medium">月額費用合計 / Monthly total</label>
              <div className="flex gap-2">
                <Input type="number" value={draft.monthlyTotal} onChange={(e) => setDraft({ ...draft, monthlyTotal: Number(e.target.value||0) })} />
                <Button variant="outline" onClick={recalcMonthly}>Recalc</Button>
              </div>
            </div>
          </div>
          {/* One-time / 一回 */}
          <div className="border rounded-lg p-4">
            <h4 className="font-medium mb-3">One-time (initial) / 初期費用（概算）</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {numberInput("日割り家賃", draft.proratedRent, v => setDraft({ ...draft, proratedRent: v }))}
              {numberInput("日割り管理費", draft.proratedMgmt, v => setDraft({ ...draft, proratedMgmt: v }))}
              {numberInput("礼金 / Key money", draft.keyMoney, v => setDraft({ ...draft, keyMoney: v }))}
              {numberInput("敷金 / Deposit", draft.deposit, v => setDraft({ ...draft, deposit: v }))}
              {numberInput("仲介手数料 / Broker fee", draft.brokerFee, v => setDraft({ ...draft, brokerFee: v }))}
              {numberInput("鍵交換費用 / Key exchange", draft.keyExchangeFee, v => setDraft({ ...draft, keyExchangeFee: v }))}
              {numberInput("保証会社費用 / Guarantor fee", draft.guarantorFee, v => setDraft({ ...draft, guarantorFee: v }))}
              {numberInput("火災保険料 / Insurance", draft.insuranceFee, v => setDraft({ ...draft, insuranceFee: v }))}
              {numberInput("雑費 / Misc", draft.miscFee, v => setDraft({ ...draft, miscFee: v }))}
            </div>
            {/* Payee selectors */}
            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-gray-700">
              {[
                ["proratedRentPayee","Prorated rent"],
                ["proratedMgmtPayee","Prorated mgmt"],
                ["keyMoneyPayee","Key money"],
                ["depositPayee","Deposit"],
                ["advertisingFeePayee","Advertising"],
                ["brokerFeePayee","Broker fee"],
                ["keyExchangeFeePayee","Key exchange"],
                ["insuranceFeePayee","Insurance"],
                ["guarantorFeePayee","Guarantor fee"],
                ["miscFeePayee","Misc"],
              ].map(([field,label]) => (
                <div key={String(field)} className="flex items-center justify-between gap-2">
                  <span>{String(label)} payee</span>
                  <Select value={(draft as any)[field] || "management"} onValueChange={(v) => setDraft({ ...draft, [field as any]: v as any })}>
                    <SelectTrigger className="h-8 w-40"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="athearth">AtHearth</SelectItem>
                      <SelectItem value="management">Management Co.</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
            <div className="mt-3">
              <label className="text-sm font-medium">初期費用合計 / Initial total</label>
              <div className="flex gap-2">
                <Input type="number" value={draft.initialTotal} onChange={(e) => setDraft({ ...draft, initialTotal: Number(e.target.value||0) })} />
                <Button variant="outline" onClick={recalcInitial}>Recalc</Button>
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {numberInput("月額家賃 / Rent", draft.rentMonthly, v => setDraft(prev => { const next={ ...prev, rentMonthly: v }; next.monthlyTotal = (next.rentMonthly||0)+(next.managementFee||0)+computeGuarantorMonthly(next); return next }))}
          {numberInput("管理費 / Management fee", draft.managementFee, v => setDraft(prev => { const next={ ...prev, managementFee: v }; next.monthlyTotal = (next.rentMonthly||0)+(next.managementFee||0)+computeGuarantorMonthly(next); return next }))}
          <div>
            <label className="text-sm font-medium">保証会社 月額料 / Guarantor monthly</label>
            <div className="flex items-center gap-2">
              <Select value={String(draft.guarantorMonthlyRatePercent)} onValueChange={(val) => setDraft(prev => { const next={ ...prev, guarantorMonthlyRatePercent: (val === "2" ? 2 : 1) as 1 | 2 }; next.monthlyTotal = (next.rentMonthly||0)+(next.managementFee||0)+computeGuarantorMonthly(next); return next })}>
                <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1%</SelectItem>
                  <SelectItem value="2">2%</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-sm text-gray-700">= ¥ {computeGuarantorMonthly(draft).toLocaleString()}</span>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">月額費用合計 / Monthly total</label>
            <div className="flex gap-2">
              <Input type="number" value={draft.monthlyTotal} onChange={(e) => setDraft({ ...draft, monthlyTotal: Number(e.target.value||0) })} />
              <Button variant="outline" onClick={recalcMonthly}>Recalc</Button>
            </div>
          </div>
        </div>

        {/* 旧ブロックは統合済み */}

        <div>
          <label className="text-sm font-medium">その他費用（テキスト）/ Other fees text</label>
          <Input value={draft.otherFeesText} onChange={(e) => setDraft({ ...draft, otherFeesText: e.target.value })} placeholder="清掃費：44,000円、エアコン清掃費：22,000円" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {numberInput("光熱費概算", draft.utilitiesEstimate, v => setDraft({ ...draft, utilitiesEstimate: v }))}
          {numberInput("敷金償却", draft.depositForfeit, v => setDraft({ ...draft, depositForfeit: v }))}
          {numberInput("フリーレント月数", draft.freeRentMonths, v => setDraft({ ...draft, freeRentMonths: v }))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">固定期間契約 / Fixed term</label>
            <Input value={draft.contractFixedTerm} onChange={(e) => setDraft({ ...draft, contractFixedTerm: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">フリーレント / Free rent</label>
            <Input value={draft.freeRent} onChange={(e) => setDraft({ ...draft, freeRent: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">更新料 / Renewal fee</label>
            <Input value={draft.renewalFeeText} onChange={(e) => setDraft({ ...draft, renewalFeeText: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">入居条件 / Move-in conditions</label>
            <Input value={draft.moveInConditions} onChange={(e) => setDraft({ ...draft, moveInConditions: e.target.value })} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">保証 / Guarantee</label>
            <Input value={draft.guaranteeText} onChange={(e) => setDraft({ ...draft, guaranteeText: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">維持費 / Maintenance</label>
            <Input value={draft.maintenanceText} onChange={(e) => setDraft({ ...draft, maintenanceText: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">クレジットカード決済 / Credit card</label>
            <Input value={draft.creditCardText} onChange={(e) => setDraft({ ...draft, creditCardText: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">交渉 / Negotiation</label>
            <Input value={draft.negotiationText} onChange={(e) => setDraft({ ...draft, negotiationText: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">フリーレント詳細</label>
            <Input value={draft.freeRentDetail} onChange={(e) => setDraft({ ...draft, freeRentDetail: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">入居保証 / Move-in guarantee</label>
            <Textarea rows={2} value={draft.moveInGuaranteeText} onChange={(e) => setDraft({ ...draft, moveInGuaranteeText: e.target.value })} />
          </div>
        </div>

        {/* 旧初期費用合計も上部へ移動済み */}

        <div className="pt-2">
          <Button onClick={save} className="w-full">Save Invoice / 請求を保存</Button>
        </div>
      </CardContent>
    </Card>
  )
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
  const items = [
    { id: "Payment", en: "Payment", jp: "支払い" },
    { id: "Documents", en: "Documents", jp: "書類" },
    { id: "Contract place & time / 契約場所と日時", en: "Contract place & time", jp: "契約場所と日時" },
  ]
  return (
    <div className="flex items-stretch border-b border-gray-200">
      {items.map((it, idx) => (
        <>
          <button
            key={it.id}
            onClick={() => onTabChange(it.id)}
            className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === it.id
                ? "border-emerald-500 text-emerald-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <span className="leading-tight flex flex-col">
              <span>{it.en}</span>
              <span className="text-xs text-gray-500">{it.jp}</span>
            </span>
          </button>
          {idx < items.length - 1 && (
            <div className="flex items-center text-gray-400">&nbsp;&gt;&nbsp;</div>
          )}
        </>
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
      {items.map((item, idx) => {
        const status = documentStatuses[item.id]?.status || "unchecked"
        const isActive = activeTab === item.id
        const isAgreed = status === "agreed"
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`
              flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap
              transition-colors ${isActive ? "bg-emerald-100 text-emerald-700" : isAgreed ? "bg-emerald-50 text-emerald-700" : "text-gray-600 hover:bg-gray-100"}
            `}
          >
            <span className="leading-tight flex flex-col text-left">
              <span>{`${idx + 1}. ${item.title}`}</span>
              <span className="text-xs text-gray-500">{`${idx + 1}. ${item.titleJp}`}</span>
            </span>
            {isAgreed && <Check className="w-4 h-4 text-emerald-600" />}
          </button>
        )
      })}
    </div>
  )
}

// Top progress bar (color-only) for Documents
const DocumentProgressBar = ({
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
    <div className="px-6 pt-2">
      <div className="flex items-center gap-2">
        {items.map((item, idx) => {
          const status = documentStatuses[item.id]?.status || "unchecked"
          const isActive = activeTab === item.id
          const color = status === "agreed" ? "bg-emerald-500" : isActive ? "bg-emerald-300" : "bg-gray-300"
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`h-2 flex-1 rounded-full ${color}`}
              title={`${idx + 1}. ${item.title} / ${item.titleJp}`}
              aria-label={`${idx + 1}. ${item.title}`}
            />
          )
        })}
      </div>
    </div>
  )
}

// Lightweight action/done hint
const ActionHint = ({
  emoji,
  actionEN,
  actionJP,
  doneEN,
  doneJP,
  done,
}: {
  emoji: string
  actionEN: string
  actionJP: string
  doneEN: string
  doneJP: string
  done: boolean
}) => (
  <div className={`mb-4 rounded-xl border p-4 ${done ? "border-emerald-300 bg-emerald-50" : "border-sky-200 bg-sky-50"}`}>
    <div className="text-sm">
      <div className="font-semibold flex items-center gap-2">
        <span>{emoji}</span>
        <span>{done ? "Done / 完了" : "Action / やること"}</span>
      </div>
      {!done ? (
        <div className="mt-1">
          <div>{actionEN}</div>
          <div className="text-gray-700">{actionJP}</div>
        </div>
      ) : (
        <div className="mt-1">
          <div>✅ {doneEN}</div>
          <div className="text-gray-700">✅ {doneJP}</div>
        </div>
      )}
    </div>
  </div>
)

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
  const { toast } = useToast()
  return (
    <div className="space-y-4">
      <div className="text-xs text-gray-600 bg-yellow-50 border border-yellow-200 rounded-md p-2">
        この参照ファイルはテナントにも表示され、同時に社内のLLMが読み取り・下の入力欄を自動下書きします。人間が微調整し「保存」を押して確定してください。
      </div>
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

      {/* モック: LLM下書きトリガー */}
      <div className="flex justify-end">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            console.log("LLM autofill simulated for this section")
            // 実際はAPI呼び出しでdiffを返す。ここでは通知のみ。
            toast({ title: "Auto-fill started", description: "LLM が書類を解析し下書きを作成中（モック）" })
          }}
        >
          Run Auto-fill (LLM) / 自動下書き（モック）
        </Button>
      </div>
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
  const SAFE = process.env.NEXT_PUBLIC_STEP5_SAFE_MODE === 'true'
  const [primaryTab, setPrimaryTab] = useState("Payment")
  const [activeSubTab, setActiveSubTab] = useState<DocTab>("overview")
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

  // POLISH: テナント側に詳細支払い情報を表示するための機能フラグ
  const [polishPaymentEnabled, setPolishPaymentEnabled] = useState(false)
  useEffect(() => {
    const envOn = process.env.NEXT_PUBLIC_POLISH_PAYMENT_TENANT === 'true'
    const lsOn = typeof window !== 'undefined' && localStorage.getItem('POLISH_PAYMENT') === 'true'
    setPolishPaymentEnabled(Boolean(envOn || lsOn))
  }, [])
  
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

  // Invoice data state
  const [invoiceData, setInvoiceData] = useState<InvoiceData>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('rental-invoice-data') : null
    return saved ? JSON.parse(saved) : defaultInvoiceData
  })

  // SAFEモード用: Payment 表示用のドラフト（既存キーは不変更。新キーのみ使用可）
  const [paymentData, setPaymentData] = useState<PaymentData>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('rental-payment-data') : null
    return saved ? JSON.parse(saved) : {
      mgmtTotalDue: 735000,
      mgmtBank: {
        bankName: "Rakuten Bank",
        branch: "Jazz Branch (203)",
        accountType: "ordinary",
        accountNumber: "1234567",
        beneficiary: "Tokyo Property Management Co., Ltd."
      },
      athearthTotalDue: 50000,
      athearthNote: "AtHearth fee details and admin note"
    }
  })
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('rental-payment-data', JSON.stringify(paymentData))
    }
  }, [paymentData])

  useEffect(() => {
    localStorage.setItem('rental-invoice-data', JSON.stringify(invoiceData))
  }, [invoiceData])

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
    toast({ title: "Saved / 保存しました", description: "Overview updated / 概要を更新しました" })
  }

  const updateLeaseData = async (diff: Partial<LeaseData>) => {
    console.log("Update lease data:", diff)
    // TODO: API call to update lease data
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
    toast({ title: "Saved / 保存しました", description: "Lease updated / 契約情報を更新しました" })
  }

  const updateImportantMattersData = async (diff: Partial<ImportantMattersData>) => {
    console.log("Update important matters data:", diff)
    // TODO: API call to update important matters data
    toast({ title: "Saved / 保存しました", description: "Important Matters updated / 重要事項を更新しました" })
  }

  const updateTokyoRuleData = async (diff: Partial<TokyoRuleData>) => {
    console.log("Update Tokyo Rule data:", diff)
    // TODO: API call to update Tokyo Rule data
    toast({ title: "Saved / 保存しました", description: "Tokyo Rule updated / 東京ルールを更新しました" })
  }

  const updateGuaranteeData = async (diff: Partial<GuaranteeData>) => {
    setGuaranteeData(prev => ({ ...prev, ...diff }))
    console.log("Update Guarantee data:", diff)
    // TODO: API call to update Guarantee data
    toast({ title: "Saved / 保存しました", description: "Rent Guarantee updated / 保証会社情報を更新しました" })
  }

  const updateFireInsuranceData = async (diff: Partial<FireInsuranceData>) => {
    setFireInsuranceData(prev => ({ ...prev, ...diff }))
    console.log("Update Fire Insurance data:", diff)
    // TODO: API call to update Fire Insurance data
    toast({ title: "Saved / 保存しました", description: "Fire Insurance updated / 火災保険情報を更新しました" })
  }

  // New function for Step 5 overhaul
  const saveAppointment = async (diff: Partial<Appointment>) => {
    setAppointment(prev => ({ ...prev, ...diff }))
    console.log("Save appointment:", diff)
    // TODO: API call to save appointment data
    
    toast({
      title: "Appointment saved / 予定を保存しました",
      description: "Changes are visible to tenant. / 変更は入居者画面にも反映されます。",
    })
    console.log("Send notification")
  }

  const isAllAgreed = DOCUMENTS.every((doc) => documentStatuses[doc.id]?.status === "agreed")

  const currentDocument = DOCUMENTS.find((doc) => doc.id === activeSubTab)

  const themeClass = view === "tenant" ? "bg-emerald-50" : "bg-teal-50"

  // Documents 完了判定（ActionHint 用）
  const documentsAllTagged = (() => {
    const allDocsTagged = DOCUMENTS.every(d => (documentStatuses[d.id]?.tag || "pending") !== "pending")
    const allLeaseSectionsTagged = Object.values(documentStatuses.lease?.sectionTags || {}).every(tag => tag !== "pending")
    const allImportantSectionsTagged = Object.values(importantSectionTags).every(tag => tag !== "pending")
    const allTokyoSectionsTagged = Object.values(documentStatuses["tokyo-rule"]?.sectionTags || {}).every(tag => tag !== "pending")
    const allRentGuaranteeSectionsTagged = Object.values(documentStatuses["rent-guarantee"]?.sectionTags || {}).every(tag => tag !== "pending")
    const allFireSectionsTagged = Object.values(documentStatuses["fire"]?.sectionTags || {}).every(tag => tag !== "pending")
    return allDocsTagged && allLeaseSectionsTagged && allImportantSectionsTagged && allTokyoSectionsTagged && allRentGuaranteeSectionsTagged && allFireSectionsTagged
  })()

  return (
    <div className={`min-h-screen ${themeClass}`}>
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto">
          <StepTracker
            current={5}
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
      <div className="max-w-7xl mx-auto p-4">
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
        <div className="bg-emerald-100 border border-emerald-200 rounded-2xl max-w-7xl mx-auto mb-6 p-5 text-center text-[15px]">
          <div className="flex items-center justify-center space-x-3">
            <FileText className="w-6 h-6 text-emerald-600" />
            <div className="text-center">
              <p className="font-semibold text-emerald-900">
                🇺🇸 Here's a quick outline of what we'll cover on signing day. Tag each section as "Reviewed" or "Need to Ask" so the appointment can be faster. Items marked as ASK will be explained in extra detail during the appointment.
              </p>
              <p className="text-emerald-800 mt-1">
                🇯🇵 当日の説明内容をざっくりまとめました。各セクションを「確認済み」または「当日質問あり」にタグ付けしてください。ASK を付けた項目は当日に重点的にご説明します。
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-[1200px] lg:max-w-[1280px] xl:max-w-[1400px] mx-auto px-4 pb-8">
        <Card className="rounded-2xl shadow-sm">
          <div className="border-b">
            <PrimaryTabs activeTab={primaryTab} onTabChange={setPrimaryTab} />
          </div>

          {primaryTab === "Payment" && (
            SAFE ? (
              <div className="p-6">
                <ActionHint
                  emoji="💳"
                  actionEN='Complete both payments (management & AtHearth), then tap "Mark as Paid" for each.'
                  actionJP="管理会社とAtHearthの2件を支払い、各行の「支払い完了」を押してください。"
                  doneEN="All payments confirmed. You're set for the next step."
                  doneJP="すべての支払いを確認しました。次のステップへ進めます。"
                  done={documentStatuses?.invoice?.status === "agreed"}
                />
                <PaymentCard
                  data={paymentData}
                  view={view}
                  onSave={(diff) => {
                    setPaymentData(prev => ({ ...prev, ...diff }))
                    toast({ title: "Saved / 保存しました", description: "Payment info updated / 支払い情報を更新しました" })
                  }}
                />
              </div>
            ) : (
              <div className="p-6 space-y-8">
                {/* Tenant View: 既存の簡潔表示 + （POLISH時のみ）詳細PaymentCard */}
                {view === "tenant" ? (
                  <>
                    <Card className="rounded-2xl border-2 border-emerald-400 bg-emerald-50">
                      <CardHeader>
                        <CardTitle className="flex items-center justify-center space-x-6">
                          <span>Payment</span>
                          <span className="text-gray-400">/</span>
                          <span>支払い</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-700 mb-6">EN: Please transfer the total amount to the management company's bank account.<br/>JP: 管理会社の指定口座へ合計金額をお振込みください。</p>
                        <div className="space-y-4">
                          <div className="border rounded-xl p-4">
                            <h3 className="text-lg font-semibold mb-2">Management-Company Payment</h3>
                            <p className="text-sm text-gray-700">EN: Please transfer the total amount to the management company's bank account.<br/>JP: 管理会社の指定口座へ合計金額をお振込みください。</p>
                          </div>
                          <div className="border rounded-xl p-4">
                            <h3 className="text-lg font-semibold mb-2">AtHearth Fee</h3>
                            <p className="text-sm text-gray-700">EN: Pay AtHearth service fee (brokerage, etc.).<br/>JP: アットハースへのサービス料（仲介等）をお支払いください。</p>
                          </div>
                        </div>
                        
                        {/* POLISHモード（process.env.NEXT_PUBLIC_POLISH_PAYMENT_TENANT === 'true'）で詳細情報を表示 */}
                        {polishPaymentEnabled && (
                          <div className="mt-6 border-t pt-6">
                            <div className="mb-3 text-sm text-gray-600">
                              詳細の支払い内訳と口座情報（参照専用）/ Detailed payment breakdown & bank info (read-only)
                            </div>
                            <PaymentCard
                              data={paymentData}
                              view={view}
                              onSave={(diff) => {
                                setPaymentData(prev => ({ ...prev, ...diff }))
                                toast({ title: "Saved / 保存しました", description: "Payment info updated / 支払い情報を更新しました" })
                              }}
                            />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </>
                ) : (
                  // Admin view
                  <div className="space-y-6">
                    <Card className="rounded-2xl">
                      <CardHeader>
                        <CardTitle>Management Company Payment / 管理会社への支払い</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3 text-sm">
                        <p>
                          EN: Configure the management company's payment details. Tenant transfers the full amount.<br/>
                          JP: 管理会社の支払い詳細を設定します。テナントが合計金額を振り込みます。
                        </p>
                      </CardContent>
                    </Card>
                    <Card className="rounded-2xl">
                      <CardHeader>
                        <CardTitle>AtHearth Fee / アットハース支払い</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3 text-sm">
                        <p>
                          EN: Configure AtHearth's service fee details (brokerage, etc.).<br/>
                          JP: アットハースのサービス料（仲介等）の詳細を設定します。
                        </p>
                      </CardContent>
                    </Card>
                    <PaymentCard
                      data={paymentData}
                      view={view}
                      onSave={(diff) => {
                        setPaymentData(prev => ({ ...prev, ...diff }))
                        toast({ title: "Saved / 保存しました", description: "Payment info updated / 支払い情報を更新しました" })
                      }}
                    />
                  </div>
                )}
              </div>
            )
          )}

          {primaryTab === "Documents" && (
            <>
              <div className="p-6">
                <ActionHint
                  emoji="📄"
                  actionEN='Open each document, skim key points, then tag "Reviewed" or "Ask later". Tag all before signing.'
                  actionJP='各書類の要点を確認し、"Reviewed" / "Ask later" を選択。署名前に全てタグ付けしてください。'
                  doneEN='All sections tagged. We’ll cover your "Ask later" items in detail at the appointment.'
                  doneJP='全セクションのタグ付けが完了しました。"Ask later" の項目は当日に詳しく説明します。'
                  done={documentsAllTagged}
                />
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
              
              {/* 上部プログレスバーは不要（タブの背景色で状態を表現） */}
              <div className="p-4 border-b">
                {SAFE ? (
                  <ContractDocsNav active={activeSubTab} onChange={(d) => setActiveSubTab(d)} />
                ) : (
                  <SubTabs
                    items={DOCUMENTS}
                    activeTab={activeSubTab}
                    onTabChange={(tab) => setActiveSubTab(tab as DocTab)}
                    documentStatuses={documentStatuses}
                  />
                )}
              </div>

              <div className="p-6">
                {view === "tenant" ? (
                  // Tenant View
                  <div className="space-y-6">
                    {activeSubTab === "overview" && (
                      <>
                        {/* --- ADD: Overview top message (read-only) --- */}
                        <ReadOnlyBanner
                          emoji="🧭"
                          titleEn="Overview / Contract snapshot (read-only)"
                          titleJp="契約概要（参照専用）"
                          noteEn="This is a read-only snapshot of who/what/where for your contract. Skim the key facts and tag this section “Reviewed” or “Ask later.” Changes are managed by the agent."
                          noteJp="契約の「だれ・なに・どこ」をまとめた参照専用スナップショットです。主要情報をざっと確認し、「Reviewed」または「Ask later」を選択してください。修正は管理側で行います。"
                          tone="amber"
                        />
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
                    {activeSubTab === "invoice" && (
                      <Card className="rounded-2xl">
                        <CardHeader>
                          <CardTitle>費用情報 / Cost Summary</CardTitle>
                        </CardHeader>
                        <CardContent>
                          {/* --- ADD: Invoice top message (read-only + CTA) --- */}
                          <ReadOnlyBanner
                            emoji="💳"
                            titleEn="Cost Summary (read-only)"
                            titleJp="費用サマリー（参照専用）"
                            noteEn="This page shows monthly and initial costs for review. Actual payments are handled in the Payment tab. Tag this section “Reviewed” or “Ask later.” If any amount or payee looks wrong, mark Ask later."
                            noteJp="月額費用・初期費用の確認ページです。支払い操作は「Payment」タブで行います。内容を確認し「Reviewed」または「Ask later」を選択してください。金額や支払先に不明点があれば Ask later にしてください。"
                            ctaLabel="Go to Payment / 支払い画面へ"
                            onCta={() => setPrimaryTab("Payment")}
                            tone="amber"
                          />

                          {/* 既存の金額サマリーUI（そのまま） */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <h4 className="font-medium mb-2">月額費用</h4>
                              <p className="text-2xl font-semibold">¥ {invoiceData.monthlyTotal.toLocaleString()}</p>
                              <div className="mt-3 text-sm text-gray-700 space-y-1">
                                <div>家賃: ¥ {invoiceData.rentMonthly.toLocaleString()}</div>
                                <div>管理費: ¥ {invoiceData.managementFee.toLocaleString()}</div>
                                <div>
                                  保証会社月額({invoiceData.guarantorMonthlyRatePercent || 0}%): ¥ {
                                    Math.round(((invoiceData.rentMonthly||0) + (invoiceData.managementFee||0)) * ((invoiceData.guarantorMonthlyRatePercent||0) as number) / 100).toLocaleString()
                                  }
                                </div>
                              </div>
                            </div>
                            <div>
                              <h4 className="font-medium mb-2">入居時にかかる一回限りの費用 (概算)</h4>
                              <p className="text-2xl font-semibold">¥ {invoiceData.initialTotal.toLocaleString()}</p>
                              <div className="mt-3 text-sm text-gray-700 space-y-1">
                                <div>日割り家賃: ¥ {invoiceData.proratedRent.toLocaleString()}</div>
                                <div>日割りメンテナンス料: ¥ {invoiceData.proratedMgmt.toLocaleString()}</div>
                                <div>敷金: ¥ {invoiceData.deposit.toLocaleString()}</div>
                                <div>礼金: ¥ {invoiceData.keyMoney.toLocaleString()}</div>
                                <div>鍵交換費用: ¥ {invoiceData.keyExchangeFee.toLocaleString()}</div>
                                <div>保証会社費用: ¥ {invoiceData.guarantorFee.toLocaleString()}</div>
                                <div>火災保険料 (概算): ¥ {invoiceData.insuranceFee.toLocaleString()}</div>
                                <div>仲介手数料: ¥ {invoiceData.brokerFee.toLocaleString()}</div>
                                <div>雑費: ¥ {invoiceData.miscFee.toLocaleString()}</div>
                              </div>
                              {invoiceData.otherFeesText && (
                                <p className="text-sm text-gray-600 mt-2">追加費用詳細: {invoiceData.otherFeesText}</p>
                              )}
                            </div>
                          </div>
                          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-700">
                            <div>
                              <div>固定期間契約: {invoiceData.contractFixedTerm}</div>
                              <div>フリーレント: {invoiceData.freeRent}</div>
                              <div>入居条件: {invoiceData.moveInConditions}</div>
                            </div>
                            <div>
                              <div>敷金償却 (適用の場合): ¥ {invoiceData.depositForfeit.toLocaleString()}</div>
                              <div>雑費: ¥ {invoiceData.miscFee.toLocaleString()}</div>
                            </div>
                          </div>
                          {/* Read-only notice for Documents > Invoice */}
                          <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700">
                            <div><strong>Read-only:</strong> Payments are handled in the <em>Payment</em> tab.</div>
                            <div>参照専用：支払い操作は「Payment」タブで行います。</div>
                          </div>
                        </CardContent>
                      </Card>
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
                         {/* Admin-only quick control to mirror monthly guarantor rate (keeps Invoice as source of truth) */}
                         {view === ("admin" as typeof view) && (
                           <Card className="rounded-2xl">
                             <CardHeader>
                               <CardTitle>Guarantor Monthly Fee Rate / 月次料率（1% or 2%）</CardTitle>
                             </CardHeader>
                             <CardContent className="flex items-center gap-3">
                               <span className="text-sm text-gray-700">Current: {invoiceData.guarantorMonthlyRatePercent}%</span>
                               <Select
                                 value={String(invoiceData.guarantorMonthlyRatePercent)}
                                 onValueChange={(v) => {
                                   setInvoiceData(prev => ({ ...prev, guarantorMonthlyRatePercent: (v === '2' ? 2 : 1) as 1 | 2, monthlyTotal: (prev.rentMonthly||0)+(prev.managementFee||0)+Math.round(((prev.rentMonthly||0)+(prev.managementFee||0))*((v==='2'?2:1))/100) }))
                                   toast({ title: "Saved / 保存しました", description: "Guarantor monthly rate updated / 月次料率を更新しました" })
                                 }}
                               >
                                 <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                                 <SelectContent>
                                   <SelectItem value="1">1%</SelectItem>
                                   <SelectItem value="2">2%</SelectItem>
                                 </SelectContent>
                               </Select>
                             </CardContent>
                           </Card>
                         )}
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

                    {currentDocument && !["overview", "invoice", "lease", "important", "tokyo-rule", "rent-guarantee", "fire"].includes(activeSubTab) && (
                      <DocumentCard
                        document={currentDocument}
                        status={documentStatuses[currentDocument.id] || { id: currentDocument.id, tag: "pending", status: "unchecked" }}
                        onPreview={() => handlePreview(currentDocument.title)}
                        onTagChange={handleTagChange}
                      />
                    )}

                    {/* Signing-day checklist for tenant view */}
                    <Card className="rounded-2xl">
                      <CardHeader>
                        <CardTitle>Signing-day checklist / 契約当日に確認すべき項目</CardTitle>
                      </CardHeader>
                      <CardContent className="text-sm text-gray-700 space-y-2">
                    {DOCUMENTS.map((doc) => {
                      // ドキュメント全体タグ
                      const tag = documentStatuses[doc.id]?.tag || "pending"
                      const sectionTags = documentStatuses[doc.id]?.sectionTags || {}
                      const okArr = Object.entries(sectionTags).filter(([,v]) => v === "reviewed").map(([k]) => k)
                      const askArr = Object.entries(sectionTags).filter(([,v]) => v === "needAsk").map(([k]) => k)
                      const hasAny = tag !== "pending" || okArr.length > 0 || askArr.length > 0
                      if (!hasAny) return null
                      return (
                        <div key={doc.id} className="py-2 border-b last:border-b-0">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{`${DOCUMENTS.findIndex(d => d.id === doc.id) + 1}. ${doc.title}`}</span>
                            {tag !== "pending" && (
                              <span className={tag === "reviewed" ? "text-emerald-600" : "text-amber-600"}>
                                {tag === "reviewed" ? "OK / 確認" : "ASK / 質問"}
                              </span>
                            )}
                          </div>
                          {(okArr.length > 0 || askArr.length > 0) && (() => {
                            // 並び順と表示ラベル（特に Tokyo Rule は 1〜 の数字で表示）
                            const orderForTokyo = ["A1","A2","A3","A4","B1","B2","B3","C1","C2"]
                            const idx = (k: string) => {
                              const i = orderForTokyo.indexOf(k)
                              return i === -1 ? 999 : i
                            }
                            const mapLabel = (k: string) => {
                              const tokyoMap: Record<string,string> = { A1:"1", A2:"2", A3:"3", A4:"4", B1:"5", B2:"6", B3:"7", C1:"8", C2:"9" }
                              return doc.id === "tokyo-rule" ? tokyoMap[k] || k : k
                            }
                            const fmt = (arr: string[]) => arr
                              .slice()
                              .sort((a,b)=> doc.id === "tokyo-rule" ? idx(a)-idx(b) : a.localeCompare(b))
                              .map(k => `(${mapLabel(k)})`)
                              .join(", ")
                            return (
                              <div className="mt-1 text-xs text-gray-700 space-y-1">
                                <div>
                                  <span className="font-semibold">OK:</span> {okArr.length} {okArr.length>0 && <span> / {fmt(okArr)}</span>}
                                </div>
                                <div className="text-amber-700">
                                  <span className="font-semibold">ASK:</span> {askArr.length} {askArr.length>0 && <span> / {fmt(askArr)}</span>}
                                </div>
                              </div>
                            )
                          })()}
                        </div>
                      )
                    })}
                        {!DOCUMENTS.some(d => (documentStatuses[d.id]?.tag || "pending") !== "pending") && (
                          <p className="text-gray-500">未選択です。各セクションで OK / ASK を選んでください。</p>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  // Admin View
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-6">
                      {/* Universal file upload controls at top of each section */}
                      <Card className="rounded-2xl">
                        <CardHeader>
                          <CardTitle>Attachments / 参照ファイル</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <DriveLinkInput
                            value={documentStatuses[activeSubTab]?.driveLink || ""}
                            onChange={(value) => updateDocumentStatus(activeSubTab, { driveLink: value })}
                            uploadStatus={documentStatuses[activeSubTab]?.uploadStatus || "Not Uploaded"}
                            onUploadStatusChange={(status) => updateDocumentStatus(activeSubTab, { uploadStatus: status as any })}
                            sendToTenant={documentStatuses[activeSubTab]?.sendToTenant || false}
                            onSendToTenantChange={(value) => updateDocumentStatus(activeSubTab, { sendToTenant: value })}
                            internalNote={documentStatuses[activeSubTab]?.internalNote || ""}
                            onInternalNoteChange={(value) => updateDocumentStatus(activeSubTab, { internalNote: value })}
                          />
                        </CardContent>
                      </Card>

                      {/* Removed MeetingPlace below Documents in admin view as well */}

                      {activeSubTab === "overview" && (
                        <>
                          {/* --- ADD: Overview top message (read-only) --- */}
                          <ReadOnlyBanner
                            emoji="🧭"
                            titleEn="Overview / Contract snapshot (read-only)"
                            titleJp="契約概要（参照専用）"
                            noteEn="This is a read-only snapshot of who/what/where for your contract. Skim the key facts and tag this section “Reviewed” or “Ask later.” Changes are managed by the agent."
                            noteJp="契約の「だれ・なに・どこ」をまとめた参照専用スナップショットです。主要情報をざっと確認し、「Reviewed」または「Ask later」を選択してください。修正は管理側で行います。"
                            tone="amber"
                          />
                          <OverviewCard
                            data={overviewData}
                            view={view}
                            onSaveOverview={updateOverview}
                          />
                        </>
                      )}
                      
                      {activeSubTab === "invoice" && (
                        <>
                          {/* --- ADD: Invoice top message (read-only + CTA) --- */}
                          <ReadOnlyBanner
                            emoji="💳"
                            titleEn="Cost Summary (read-only)"
                            titleJp="費用サマリー（参照専用）"
                            noteEn="This page shows monthly and initial costs for review. Actual payments are handled in the Payment tab. Tag this section “Reviewed” or “Ask later.” If any amount or payee looks wrong, mark Ask later."
                            noteJp="月額費用・初期費用の確認ページです。支払い操作は「Payment」タブで行います。内容を確認し「Reviewed」または「Ask later」を選択してください。金額や支払先に不明点があれば Ask later にしてください。"
                            ctaLabel="Go to Payment / 支払い画面へ"
                            onCta={() => setPrimaryTab("Payment")}
                            tone="amber"
                          />
                          <InvoiceEditor 
                            data={invoiceData} 
                            onSave={(d) => {
                              setInvoiceData(prev => ({ ...prev, ...d }))
                              toast({ title: "Saved / 保存しました", description: "Invoice updated / 請求情報を更新しました" })
                            }} 
                          />
                        </>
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

                      {activeSubTab === "rent-guarantee" && (
                        <>
                          <Card className="rounded-2xl">
                            <CardHeader>
                              <CardTitle>Guarantor Monthly Fee Rate / 月次料率（1% or 2%）</CardTitle>
                            </CardHeader>
                            <CardContent className="flex items-center gap-3">
                              <span className="text-sm text-gray-700">Current: {invoiceData.guarantorMonthlyRatePercent}%</span>
                              <Select
                                value={String(invoiceData.guarantorMonthlyRatePercent)}
                                onValueChange={(v) => {
                                  setInvoiceData(prev => ({ ...prev, guarantorMonthlyRatePercent: (v === '2' ? 2 : 1) as 1 | 2, monthlyTotal: (prev.rentMonthly||0)+(prev.managementFee||0)+Math.round(((prev.rentMonthly||0)+(prev.managementFee||0))*((v==='2'?2:1))/100) }))
                                  toast({ title: "Saved / 保存しました", description: "Guarantor monthly rate updated / 月次料率を更新しました" })
                                }}
                              >
                                <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="1">1%</SelectItem>
                                  <SelectItem value="2">2%</SelectItem>
                                </SelectContent>
                              </Select>
                            </CardContent>
                          </Card>
                          <RentGuaranteeCard
                            data={guaranteeData}
                            view="admin"
                            status={documentStatuses["rent-guarantee"]?.status === "agreed" ? "agreed" : "pending"}
                            onSave={updateGuaranteeData}
                          />
                        </>
                      )}

                      {activeSubTab === "fire" && (
                        <FireInsuranceCard
                          data={fireInsuranceData}
                          view="admin"
                          onAgree={() => handleAgree("fire")}
                          onSave={updateFireInsuranceData}
                          tag={documentStatuses["fire"]?.tag || "pending"}
                          onTagChange={(tag) => handleTagChange("fire", tag)}
                          onSectionTagChange={handleFireTagChange}
                          sectionTags={documentStatuses["fire"]?.sectionTags || {}}
                        />
                      )}

                      {currentDocument && !["overview", "invoice", "lease", "important", "tokyo-rule", "rent-guarantee", "fire"].includes(activeSubTab) && (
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

                    {/* 管理画面の右側の進捗カードは廃止。上部の色バーに集約 */}
                  </div>
                )}
              </div>
            </>
          )}

          {primaryTab === "Contract place & time / 契約場所と日時" && (
            <div className="p-6">
              <ActionHint
                emoji="📅"
                actionEN='Check the confirmed time & place and add to your calendar. If anything’s off, tag "Ask later".'
                actionJP='確定した日時・場所を確認し、カレンダーに保存してください。変更希望があれば "Ask later" を選択。'
                doneEN="Appointment confirmed. See you at the set time (offline or online)."
                doneJP="予約が確定しました。指定の時間に（対面／オンライン）でお会いしましょう。"
                done={appointment?.status === "approved"}
              />
              {/* Use rich AppointmentCard for both views */}
              <AppointmentCard
                view={view}
                data={{
                  type: appointment.type,
                  place: appointment.location || "",
                  timeWindowStart: appointment.time?.start || "10:00",
                  timeWindowEnd: appointment.time?.end || "19:00",
                  mapUrl: "",
                  requiredItems: [],
                  requiredItemsNote: "",
                }}
                onSave={(diff) => {
                  // Maintain separate local reflection for tenant while preserving existing state shape
                  if (diff.type) saveAppointment({ type: diff.type as any })
                  if (diff.place !== undefined) saveAppointment({ location: diff.place })
                  if (diff.timeWindowStart || diff.timeWindowEnd) {
                    saveAppointment({ time: { start: diff.timeWindowStart || appointment.time?.start || "10:00", end: diff.timeWindowEnd || appointment.time?.end || "19:00" } })
                  }
                  // mapUrl is used as Meeting URL when online
                  if (diff.mapUrl !== undefined) saveAppointment({ location: diff.type === "online" ? diff.mapUrl : (diff.place || appointment.location) })
                }}
              />
            </div>
          )}

          {primaryTab === "Payment" && (
            <div className="p-6 space-y-8">
              {/* Tenant View: 既存の簡潔表示 + （POLISH時のみ）詳細PaymentCard */}
              {view === "tenant" ? (
                <Card className="rounded-2xl">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-center space-x-6">
                      <span>Payment</span>
                      <span className="text-gray-400">/</span>
                      <span>支払い</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {/* 簡潔表示: 管理会社とアットハースの要約のみ */}
                    <div className="space-y-6">
                      <div className="border rounded-xl p-4">
                        <h3 className="text-lg font-semibold mb-2">Management-Company Payment</h3>
                        <p className="text-sm text-gray-700">EN: Please transfer the total amount to the management company's bank account.<br/>JP: 管理会社指定口座へ合計金額をお振込みください。</p>
                      </div>
                      <div className="border rounded-xl p-4">
                        <h3 className="text-lg font-semibold mb-2">AtHearth Fee</h3>
                        <p className="text-sm text-gray-700">EN: Pay AtHearth service fee (brokerage, etc.).<br/>JP: アットハースへのサービス料（仲介等）をお支払いください。</p>
                      </div>
                    </div>

                    {/* POLISHフラグON時のみ、テナントにも詳細を表示（追加のみ・既存文言は保持）*/}
                    {polishPaymentEnabled && (
                      <div className="mt-6 border-t pt-6">
                        <div className="mb-3 text-sm text-gray-600">
                          詳細の支払い内訳と口座情報（参照専用）/ Detailed payment breakdown & bank info (read-only)
                        </div>
                        <PaymentCard
                          data={paymentData}
                          view="tenant"
                          onSave={undefined}
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              ) : (
                  // Admin view: editable hints + upload
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-6">
                    <Card className="rounded-2xl">
                      <CardHeader>
                        <CardTitle>Management Company Payment / 管理会社への支払い</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3 text-sm">
                        <p>
                          管理会社から届いた請求書の金額・口座情報が上記テナント画面の表示と一致しているか確認してください。
                        </p>
                        <p>
                          請求書PDFは以下の「参照ファイル」にアップロードしてください。内部メモ欄に確認者・確認日を残してください。
                        </p>
                      </CardContent>
                    </Card>
                    <Card className="rounded-2xl">
                      <CardHeader>
                        <CardTitle>AtHearth Fee / アットハース支払い</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3 text-sm">
                        <p>
                          アットハース(株)への請求は、月額賃料（Rent）のみを対象に税込1.1倍（消費税10%）+ 事務手数料 ¥5,500 を加算して計上してください。
                        </p>
                        <p>
                          詳細の根拠・社内ルールは社内資料を参照してください。
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                  {/* 右カラムの重複Attachmentsは削除（各セクション内で個別に表示） */}
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Continue Button for Tenant */}
        {view === "tenant" && primaryTab === "Documents" && isAllAgreed && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4">
            <div className="max-w-7xl mx-auto">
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
