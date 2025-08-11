"use client"

import { useState } from "react"
import { Edit2, Save, Check, AlertTriangle } from "lucide-react"
import SectionTagButtons from "@/components/SectionTagButtons"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { LEASE_I18N, formatCurrency, formatDate } from "@/lib/i18n/lease"

export interface LeaseData {
  termStart: string      // ISO: "2024-09-30"
  termEnd: string        // ISO: "2026-09-30"
  rent: number           // 152000
  deposit: number        // 0
  keyMoney: number       // 0
  renewalFeeMonths: number   // 1
  noticeTenantDays: number   // 60
  noticeLandlordMonths: number // 6
  penaltyPreMoveInMonths: number // 1
  penaltyWithin1YrMonths: number // 2
  penaltyWithin2YrsMonths: number // 1
  guarantorInitialPercent: number // 50
  guarantorRenewalFee: number     // 10000
  prohibited: string[]            // e.g. ["Airbnb", "Pets", ...]
  landlordRepair: string          // EN/JP sentence
  tenantRepair: string            // EN/JP sentence
}

export interface LeaseAgreementCardProps {
  data: LeaseData
  view: "tenant" | "admin"
  onAgree: () => void               // tenant clicks ✔︎
  onSave?: (updated: Partial<LeaseData>) => void // admin edits → save
  status: "pending" | "agreed" | "signed"
  sectionTags: Record<string, "pending" | "reviewed" | "needAsk">
  onSectionTagChange: (key: string, tag: "pending" | "reviewed" | "needAsk") => void
}

export default function LeaseAgreementCard({ 
  data, 
  view, 
  onAgree, 
  onSave, 
  status,
  sectionTags = {},
  onSectionTagChange = () => {}
}: LeaseAgreementCardProps) {
  const [editingField, setEditingField] = useState<string | null>(null)
  const [tempData, setTempData] = useState<LeaseData>(data)
  const [hasRead, setHasRead] = useState(false)

  const handleEdit = (field: string) => {
    if (view === "admin") {
      setEditingField(field)
      setTempData(data)
    }
  }

  const handleSave = (field: string) => {
    if (onSave) {
      const diff: any = {}
      diff[field] = tempData[field as keyof LeaseData]
      onSave(diff)
    }
    setEditingField(null)
  }

  const handleCancel = () => {
    setTempData(data)
    setEditingField(null)
  }

  const updateField = (field: keyof LeaseData, value: any) => {
    setTempData(prev => ({ ...prev, [field]: value }))
  }

  const EditableField = ({ 
    field, 
    children, 
    editComponent 
  }: { 
    field: string
    children: React.ReactNode
    editComponent: React.ReactNode 
  }) => (
    <div className="flex items-center justify-between group">
      <div className="flex-1">
        {editingField === field ? editComponent : children}
      </div>
      {view === "admin" && editingField !== field && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleEdit(field)}
          className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0 ml-2"
        >
          <Edit2 className="h-3 w-3" />
        </Button>
      )}
      {editingField === field && (
        <div className="flex gap-1 ml-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCancel}
            className="h-6 px-2 text-xs"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={() => handleSave(field)}
            className="h-6 px-2 text-xs"
          >
            <Save className="h-3 w-3" />
          </Button>
        </div>
      )}
    </div>
  )

  const getSectionStatus = (sectionKey: string): "agreed" | "unchecked" => {
    // For demo purposes, mark all as agreed if overall status is agreed
    return status === "agreed" ? "agreed" : "unchecked"
  }

  const StatusBadge = ({ status }: { status: "agreed" | "unchecked" }) => (
    <Badge 
      variant={status === "agreed" ? "default" : "secondary"}
      className={status === "agreed" ? "bg-emerald-100 text-emerald-800" : ""}
    >
      {status === "agreed" ? LEASE_I18N.common.agreed : LEASE_I18N.common.unchecked}
    </Badge>
  )

  const BulletPoint = ({ en, jp }: { en: string; jp: string }) => (
    <li className="mb-2">
      <strong>{en}</strong><br />
      <span className="text-gray-600">{jp}</span>
    </li>
  )

  const startDate = formatDate(data.termStart)
  const endDate = formatDate(data.termEnd)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Lease Agreement / 賃貸借契約書</span>
          <StatusBadge status={getSectionStatus("overall")} />
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Top Banner (e署名文言を削除し、事前確認ドラフトの案内へ) */}
        <Alert className="mb-6 border-yellow-200 bg-yellow-50">
          <AlertTriangle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            <strong>📜 Draft for pre-review. Please read key clauses and tag each section as “Reviewed” or “Ask later”. Signing will take place in person on the appointment day.</strong><br/>
            <span className="text-yellow-700">📜 事前確認用のドラフトです。主要条項を確認し、各セクションを「Reviewed」または「Ask later」でタグ付けしてください。署名は当日の対面で行います。</span>
          </AlertDescription>
        </Alert>

        <Accordion type="multiple" className="w-full">
          {/* 1. 契約期間 / Term */}
          <AccordionItem value="term">
            <AccordionTrigger className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                (1) {LEASE_I18N.sections.term.title}
                <StatusBadge status={getSectionStatus("term")} />
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className={`space-y-2 list-disc list-inside ${sectionTags.term === "needAsk" ? "bg-amber-50" : sectionTags.term === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                <BulletPoint
                  en={`Term: ${startDate.en} – ${endDate.en} (2-year regular lease)`}
                  jp={`契約期間：${startDate.jp}〜${endDate.jp}（普通借家2年）`}
                />
                <BulletPoint
                  en="Contract type: Standard fixed-term lease"
                  jp="契約種別：普通借家契約（定期借家ではありません）"
                />
              </ul>
              {view === "tenant" && (
                <SectionTagButtons
                  sectionKey="term"
                  tag={sectionTags.term || "pending"}
                  onChange={onSectionTagChange}
                />
              )}
            </AccordionContent>
          </AccordionItem>

          {/* 2. 解約通知 / Termination Notice */}
          <AccordionItem value="notice">
            <AccordionTrigger className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                (2) {LEASE_I18N.sections.notice.title}
                <StatusBadge status={getSectionStatus("notice")} />
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className={`space-y-2 list-disc list-inside ${sectionTags.notice === "needAsk" ? "bg-amber-50" : sectionTags.notice === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                <EditableField
                  field="noticeTenantDays"
                  editComponent={
                    <Select
                      value={tempData.noticeTenantDays.toString()}
                      onValueChange={(value) => updateField("noticeTenantDays", Number(value))}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 days</SelectItem>
                        <SelectItem value="60">60 days</SelectItem>
                      </SelectContent>
                    </Select>
                  }
                >
                  <BulletPoint
                    en={`Tenant termination notice: ≥${data.noticeTenantDays} days before move-out`}
                    jp={`入居者からの解約通知：退去予定日の${data.noticeTenantDays}日前まで`}
                  />
                </EditableField>
                
                <EditableField
                  field="noticeLandlordMonths"
                  editComponent={
                    <Select
                      value={tempData.noticeLandlordMonths.toString()}
                      onValueChange={(value) => updateField("noticeLandlordMonths", Number(value))}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3">3 months</SelectItem>
                        <SelectItem value="6">6 months</SelectItem>
                      </SelectContent>
                    </Select>
                  }
                >
                  <BulletPoint
                    en={`Landlord termination notice: ≥${data.noticeLandlordMonths} months (with proper cause)`}
                    jp={`貸主からの解約通知：${data.noticeLandlordMonths}ヶ月前（正当理由必要）`}
                  />
                </EditableField>
              </ul>
              {view === "tenant" && (
                <SectionTagButtons
                  sectionKey="notice"
                  tag={sectionTags.notice || "pending"}
                  onChange={onSectionTagChange}
                />
              )}
            </AccordionContent>
          </AccordionItem>

          {/* 3. 短期解約違約金 / Early-Termination Penalty */}
          <AccordionItem value="penalty">
            <AccordionTrigger className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                (3) {LEASE_I18N.sections.penalty.title}
                <StatusBadge status={getSectionStatus("penalty")} />
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className={`space-y-2 list-disc list-inside ${sectionTags.penalty === "needAsk" ? "bg-amber-50" : sectionTags.penalty === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                <EditableField
                  field="penaltyWithin1YrMonths"
                  editComponent={
                    <Input
                      type="number"
                      min="0"
                      max="3"
                      value={tempData.penaltyWithin1YrMonths}
                      onChange={(e) => updateField("penaltyWithin1YrMonths", Number(e.target.value))}
                      className="w-24"
                    />
                  }
                >
                  <BulletPoint
                    en={`<1 year: ${data.penaltyWithin1YrMonths} months rent penalty`}
                    jp={`1年未満での解約：賃料${data.penaltyWithin1YrMonths}ヶ月分の違約金`}
                  />
                </EditableField>

                <EditableField
                  field="penaltyWithin2YrsMonths"
                  editComponent={
                    <Input
                      type="number"
                      min="0"
                      max="3"
                      value={tempData.penaltyWithin2YrsMonths}
                      onChange={(e) => updateField("penaltyWithin2YrsMonths", Number(e.target.value))}
                      className="w-24"
                    />
                  }
                >
                  <BulletPoint
                    en={`<2 years: ${data.penaltyWithin2YrsMonths} month rent penalty`}
                    jp={`2年未満での解約：賃料${data.penaltyWithin2YrsMonths}ヶ月分の違約金`}
                  />
                </EditableField>

                <BulletPoint
                  en="After renewal: No penalty"
                  jp="更新後の解約：違約金なし"
                />
              </ul>
              {view === "tenant" && (
                <SectionTagButtons
                  sectionKey="penalty"
                  tag={sectionTags.penalty || "pending"}
                  onChange={onSectionTagChange}
                />
              )}
            </AccordionContent>
          </AccordionItem>

          {/* 4. 更新料 / Renewal Fee */}
          <AccordionItem value="renewal">
            <AccordionTrigger className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                (4) {LEASE_I18N.sections.renewal.title}
                <StatusBadge status={getSectionStatus("renewal")} />
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className={`space-y-2 list-disc list-inside ${sectionTags.renewal === "needAsk" ? "bg-amber-50" : sectionTags.renewal === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                <EditableField
                  field="renewalFeeMonths"
                  editComponent={
                    <Input
                      type="number"
                      min="0"
                      max="2"
                      value={tempData.renewalFeeMonths}
                      onChange={(e) => updateField("renewalFeeMonths", Number(e.target.value))}
                      className="w-24"
                    />
                  }
                >
                  <BulletPoint
                    en={`Renewal fee: ${data.renewalFeeMonths} month of new rent on each renewal`}
                    jp={`更新料：更新時の新賃料${data.renewalFeeMonths}ヶ月分`}
                  />
                </EditableField>
                <BulletPoint
                  en="Auto-renewal: Yes, unless either party gives notice"
                  jp="自動更新：双方から異議なき場合は自動更新"
                />
              </ul>
              {view === "tenant" && (
                <SectionTagButtons
                  sectionKey="renewal"
                  tag={sectionTags.renewal}
                  onChange={onSectionTagChange}
                />
              )}
            </AccordionContent>
          </AccordionItem>

          {/* 5. 家賃・支払方法 / Rent & Payment */}
          <AccordionItem value="rent">
            <AccordionTrigger className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                (5) {LEASE_I18N.sections.rent.title}
                <StatusBadge status={getSectionStatus("rent")} />
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className={`space-y-2 list-disc list-inside ${sectionTags.rent === "needAsk" ? "bg-amber-50" : sectionTags.rent === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                <BulletPoint
                  en={`Monthly rent: ${formatCurrency(data.rent)}`}
                  jp={`月額賃料：${formatCurrency(data.rent)}`}
                />
                <BulletPoint
                  en={`Deposit: ${formatCurrency(data.deposit)} / Key money: ${formatCurrency(data.keyMoney)}`}
                  jp={`敷金：${formatCurrency(data.deposit)} / 礼金：${formatCurrency(data.keyMoney)}`}
                />
                <BulletPoint
                  en="Payment date: 27th of each month via bank transfer"
                  jp="支払日：毎月27日 銀行振込"
                />
                <BulletPoint
                  en="Late fee: ¥5,000 after 10 days overdue"
                  jp="延滞料：10日超過で5,000円"
                />
              </ul>
              {view === "tenant" && (
                <SectionTagButtons
                  sectionKey="rent"
                  tag={sectionTags.rent || "pending"}
                  onChange={onSectionTagChange}
                />
              )}
            </AccordionContent>
          </AccordionItem>

          {/* 6. 保証会社 / Guarantor */}
          <AccordionItem value="guarantor">
            <AccordionTrigger className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                (6) {LEASE_I18N.sections.guarantor.title}
                <StatusBadge status={getSectionStatus("guarantor")} />
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className={`space-y-2 list-disc list-inside ${sectionTags.guarantor === "needAsk" ? "bg-amber-50" : sectionTags.guarantor === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                <BulletPoint
                  en={`Guarantor (CASA): ${data.guarantorInitialPercent}% initial fee`}
                  jp={`保証会社（CASA）：初回保証料${data.guarantorInitialPercent}%`}
                />
                <BulletPoint
                  en={`Annual renewal: ${formatCurrency(data.guarantorRenewalFee)}`}
                  jp={`年間更新料：${formatCurrency(data.guarantorRenewalFee)}`}
                />
                <BulletPoint
                  en="Coverage: Unpaid rent, damages, legal fees"
                  jp="保証範囲：未払い賃料、損害金、法的費用"
                />
              </ul>
              {view === "tenant" && (
                <SectionTagButtons
                  sectionKey="guarantor"
                  tag={sectionTags.guarantor || "pending"}
                  onChange={onSectionTagChange}
                />
              )}
            </AccordionContent>
          </AccordionItem>

          {/* 7. 禁止事項 / Prohibited Acts */}
          <AccordionItem value="prohibited">
            <AccordionTrigger className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                (7) {LEASE_I18N.sections.prohibited.title}
                <StatusBadge status={getSectionStatus("prohibited")} />
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className={`space-y-2 list-disc list-inside ${sectionTags.prohibited === "needAsk" ? "bg-amber-50" : sectionTags.prohibited === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                {data.prohibited.map((item, index) => (
                  <BulletPoint
                    key={index}
                    en={`Prohibited: ${item}`}
                    jp={`禁止事項：${item}`}
                  />
                ))}
                <BulletPoint
                  en="Violation results in immediate termination"
                  jp="違反時は即時契約解除"
                />
              </ul>
              {view === "tenant" && (
                <SectionTagButtons
                  sectionKey="prohibited"
                  tag={sectionTags.prohibited || "pending"}
                  onChange={onSectionTagChange}
                />
              )}
            </AccordionContent>
          </AccordionItem>

          {/* 8. 修繕・原状回復 / Repairs & Restoration */}
          <AccordionItem value="repairs">
            <AccordionTrigger className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                (8) {LEASE_I18N.sections.repairs.title}
                <StatusBadge status={getSectionStatus("repairs")} />
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className={`space-y-2 list-disc list-inside ${sectionTags.repairs === "needAsk" ? "bg-amber-50" : sectionTags.repairs === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                <BulletPoint
                  en={data.landlordRepair}
                  jp="通常損耗・経年劣化：貸主負担"
                />
                <BulletPoint
                  en={data.tenantRepair}
                  jp="故意・過失による損傷：借主負担"
                />
                <BulletPoint
                  en="Locks: cylinder replacement at tenant cost if key lost"
                  jp="鍵紛失：シリンダー交換費用は借主負担"
                />
                <BulletPoint
                  en="Based on Tokyo Rule guidelines"
                  jp="東京都紛争防止条例に準拠"
                />
              </ul>
              {view === "tenant" && (
                <SectionTagButtons
                  sectionKey="repairs"
                  tag={sectionTags.repairs || "pending"}
                  onChange={onSectionTagChange}
                />
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Per-section summary is redundant with global Signing-day checklist → 削除 */}

                {/* Tenant Agreement Section */}
        {view === "tenant" && (
          <div className="mt-6 p-4 bg-yellow-50 rounded-lg space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="terms"
                checked={hasRead}
                onCheckedChange={(checked) => setHasRead(checked === true)}
              />
              <label
                htmlFor="terms"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                I have read and understood the key points / 要点を理解しました
              </label>
            </div>
            
            <Button 
              onClick={onAgree}
              disabled={!hasRead || status === "agreed"}
              className="w-full"
            >
              {status === "agreed" ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Confirmed / 確認済み
                </>
              ) : (
                "Proceed to e-Signature"
              )}
            </Button>
          </div>
        )}

        {/* Admin View Button */}
        {view === "admin" && (
          <div className="mt-6 text-center">
            <Button 
              onClick={onAgree}
              variant={status === "agreed" ? "secondary" : "default"}
              className="gap-2"
            >
              {status === "agreed" ? (
                <>
                  <Check className="h-4 w-4" />
                  Marked as Signed / 署名済み設定
                </>
              ) : (
                "Mark as Signed / 署名済みにする"
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
} 