"use client"

import { useState } from "react"
import { Save, Info, AlertTriangle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast } from "@/hooks/use-toast"
import { LeaseData } from "@/components/LeaseAgreementCard"
import { LEASE_I18N, formatCurrency, formatDate } from "@/lib/i18n/lease"

interface LeaseEditorProps {
  data: LeaseData
  onSave: (diff: Partial<LeaseData>) => Promise<void>
  className?: string
}

export default function LeaseAgreementEditor({ data, onSave, className = "" }: LeaseEditorProps) {
  const [formData, setFormData] = useState({
    startDate: data.termStart,
    endDate: data.termEnd,
    contractType: "普通借家", // Default
    // II. Termination Notice
    tenantNoticeDays: data.noticeTenantDays,
    landlordNoticeMonths: data.noticeLandlordMonths,
    // III. Early-Termination Penalty
    penaltyWithin1YrMonths: data.penaltyWithin1YrMonths,
    penaltyWithin2YrsMonths: data.penaltyWithin2YrsMonths,
    earlyPenalty: "<1yr = 2 months rent; <2yrs = 1 month; after renewal = none",
    // IV. Renewal Fee
    renewalFeeMonths: data.renewalFeeMonths,
    // V. Rent & Payment
    rentYen: data.rent,
    dueDay: 27, // Default
    autoDebit: true, // Default
    // VI. Guarantor
    guarantorCompany: "CASA", // Default
    guarantorInitialPercent: data.guarantorInitialPercent,
    guarantorRenewalYen: data.guarantorRenewalFee,
  })

  const [isSaving, setIsSaving] = useState(false)
  const { toast } = useToast()

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const getDateParts = (dateStr: string) => {
    const date = new Date(dateStr)
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate()
    }
  }

  const setDateField = (field: "startDate" | "endDate", part: "year" | "month" | "day", value: number) => {
    const currentDate = new Date(formData[field])
    if (part === "year") currentDate.setFullYear(value)
    if (part === "month") currentDate.setMonth(value - 1)
    if (part === "day") currentDate.setDate(value)
    
    updateField(field, currentDate.toISOString().split('T')[0])
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      // Create diff object with only changed fields
      const diff: Partial<LeaseData> = {}
      
      if (formData.startDate !== data.termStart) diff.termStart = formData.startDate
      if (formData.endDate !== data.termEnd) diff.termEnd = formData.endDate
      if (formData.tenantNoticeDays !== data.noticeTenantDays) diff.noticeTenantDays = formData.tenantNoticeDays
      if (formData.landlordNoticeMonths !== data.noticeLandlordMonths) diff.noticeLandlordMonths = formData.landlordNoticeMonths
      if (formData.penaltyWithin1YrMonths !== data.penaltyWithin1YrMonths) diff.penaltyWithin1YrMonths = formData.penaltyWithin1YrMonths
      if (formData.penaltyWithin2YrsMonths !== data.penaltyWithin2YrsMonths) diff.penaltyWithin2YrsMonths = formData.penaltyWithin2YrsMonths
      if (formData.renewalFeeMonths !== data.renewalFeeMonths) diff.renewalFeeMonths = formData.renewalFeeMonths
      if (formData.rentYen !== data.rent) diff.rent = formData.rentYen
      if (formData.guarantorInitialPercent !== data.guarantorInitialPercent) diff.guarantorInitialPercent = formData.guarantorInitialPercent
      if (formData.guarantorRenewalYen !== data.guarantorRenewalFee) diff.guarantorRenewalFee = formData.guarantorRenewalYen

      await onSave(diff)
      toast({
        title: "✅ Saved",
        description: "Lease agreement updated successfully",
      })
    } catch (error) {
      toast({
        title: "❌ Error",
        description: "Failed to save changes",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const startDateParts = getDateParts(formData.startDate)
  const endDateParts = getDateParts(formData.endDate)

  const years = Array.from({ length: 201 }, (_, i) => 1900 + i) // 1900-2100
  const months = Array.from({ length: 12 }, (_, i) => i + 1)
  const days = Array.from({ length: 31 }, (_, i) => i + 1)
  const dueDays = Array.from({ length: 31 }, (_, i) => i + 1)

  return (
    <TooltipProvider>
      <Card className={`rounded-2xl border-amber-200 ${className}`}>
        <CardHeader className="bg-amber-50 rounded-t-2xl">
          <CardTitle className="flex items-center justify-between">
            <span>Lease Agreement Editor / 契約編集</span>
            <Info className="h-4 w-4 text-amber-600" />
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          {/* Top Banner */}
          <Alert className="border-yellow-200 bg-yellow-50">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              <strong>📜 Admin Editor - Edit contract terms below</strong><br/>
              <span className="text-yellow-700">📜 管理者編集 - 以下の契約条項を編集できます</span>
            </AlertDescription>
          </Alert>



          {/* I. Term */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              I. Term / 契約期間
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-4 w-4 text-gray-400" />
                </TooltipTrigger>
                <TooltipContent>詳細は当日説明</TooltipContent>
              </Tooltip>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Start Date */}
              <div className="bg-amber-50 rounded-md p-4">
                <Label className="text-sm font-medium">Start Date / 開始日</Label>
                <div className="flex gap-2 mt-2">
                  <Select value={startDateParts.year.toString()} onValueChange={(v) => setDateField("startDate", "year", Number(v))}>
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {years.map(year => (
                        <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={startDateParts.month.toString()} onValueChange={(v) => setDateField("startDate", "month", Number(v))}>
                    <SelectTrigger className="w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map(month => (
                        <SelectItem key={month} value={month.toString()}>{month}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={startDateParts.day.toString()} onValueChange={(v) => setDateField("startDate", "day", Number(v))}>
                    <SelectTrigger className="w-20">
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

              {/* End Date */}
              <div className="bg-amber-50 rounded-md p-4">
                <Label className="text-sm font-medium">End Date / 終了日</Label>
                <div className="flex gap-2 mt-2">
                  <Select value={endDateParts.year.toString()} onValueChange={(v) => setDateField("endDate", "year", Number(v))}>
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {years.map(year => (
                        <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={endDateParts.month.toString()} onValueChange={(v) => setDateField("endDate", "month", Number(v))}>
                    <SelectTrigger className="w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map(month => (
                        <SelectItem key={month} value={month.toString()}>{month}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={endDateParts.day.toString()} onValueChange={(v) => setDateField("endDate", "day", Number(v))}>
                    <SelectTrigger className="w-20">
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
            </div>

            {/* Contract Type */}
            <div className="bg-amber-50 rounded-md p-4">
              <Label className="text-sm font-medium">Contract Type / 契約種別</Label>
              <Select value={formData.contractType} onValueChange={(v) => updateField("contractType", v)}>
                <SelectTrigger className="w-48 mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="普通借家">普通借家</SelectItem>
                  <SelectItem value="定期借家">定期借家</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* II. Termination Notice */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              II. Termination Notice / 解約通知
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-4 w-4 text-gray-400" />
                </TooltipTrigger>
                <TooltipContent>詳細は当日説明</TooltipContent>
              </Tooltip>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Tenant Notice Days */}
              <div className="bg-amber-50 rounded-md p-4">
                <Label className="text-sm font-medium">Tenant Notice (days) / 入居者解約通知</Label>
                <Select value={formData.tenantNoticeDays.toString()} onValueChange={(v) => updateField("tenantNoticeDays", Number(v))}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 日</SelectItem>
                    <SelectItem value="60">60 日</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Landlord Notice Months */}
              <div className="bg-amber-50 rounded-md p-4">
                <Label className="text-sm font-medium">Landlord Notice (months) / 貸主解約通知</Label>
                <Select value={formData.landlordNoticeMonths.toString()} onValueChange={(v) => updateField("landlordNoticeMonths", Number(v))}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3 ヶ月</SelectItem>
                    <SelectItem value="6">6 ヶ月</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* III. Early-Termination Penalty */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              III. Early-Termination Penalty / 短期解約違約金
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-4 w-4 text-gray-400" />
                </TooltipTrigger>
                <TooltipContent>詳細は当日説明</TooltipContent>
              </Tooltip>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Within 1 Year Penalty */}
              <div className="bg-amber-50 rounded-md p-4">
                <Label className="text-sm font-medium">Within 1 Year (months rent) / 1年未満</Label>
                <Select value={formData.penaltyWithin1YrMonths.toString()} onValueChange={(v) => updateField("penaltyWithin1YrMonths", Number(v))}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">0 ヶ月</SelectItem>
                    <SelectItem value="1">1 ヶ月</SelectItem>
                    <SelectItem value="2">2 ヶ月</SelectItem>
                    <SelectItem value="3">3 ヶ月</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Within 2 Years Penalty */}
              <div className="bg-amber-50 rounded-md p-4">
                <Label className="text-sm font-medium">Within 2 Years (months rent) / 2年未満</Label>
                <Select value={formData.penaltyWithin2YrsMonths.toString()} onValueChange={(v) => updateField("penaltyWithin2YrsMonths", Number(v))}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">0 ヶ月</SelectItem>
                    <SelectItem value="1">1 ヶ月</SelectItem>
                    <SelectItem value="2">2 ヶ月</SelectItem>
                    <SelectItem value="3">3 ヶ月</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* IV. Renewal Fee */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              IV. Renewal Fee / 更新料
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-4 w-4 text-gray-400" />
                </TooltipTrigger>
                <TooltipContent>詳細は当日説明</TooltipContent>
              </Tooltip>
            </h3>
            
            <div className="bg-amber-50 rounded-md p-4">
              <Label className="text-sm font-medium">Renewal Fee (months rent) / 更新料</Label>
              <Select value={formData.renewalFeeMonths.toString()} onValueChange={(v) => updateField("renewalFeeMonths", Number(v))}>
                <SelectTrigger className="w-48 mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">0 ヶ月</SelectItem>
                  <SelectItem value="0.5">0.5 ヶ月</SelectItem>
                  <SelectItem value="1">1 ヶ月</SelectItem>
                  <SelectItem value="2">2 ヶ月</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* V. Rent & Payment */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              V. Rent & Payment / 家賃・支払方法
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-4 w-4 text-gray-400" />
                </TooltipTrigger>
                <TooltipContent>詳細は当日説明</TooltipContent>
              </Tooltip>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Monthly Rent */}
              <div className="bg-amber-50 rounded-md p-4">
                <Label className="text-sm font-medium">Monthly Rent (¥) / 月額賃料</Label>
                <Input
                  type="number"
                  value={formData.rentYen}
                  onChange={(e) => updateField("rentYen", Number(e.target.value))}
                  className="mt-2"
                />
              </div>

              {/* Payment Due Day */}
              <div className="bg-amber-50 rounded-md p-4">
                <Label className="text-sm font-medium">Payment Due Day / 支払日</Label>
                <Select value={formData.dueDay.toString()} onValueChange={(v) => updateField("dueDay", Number(v))}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {dueDays.map(day => (
                      <SelectItem key={day} value={day.toString()}>{day}日</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Auto-debit */}
              <div className="bg-amber-50 rounded-md p-4">
                <div className="flex items-center space-x-2 mt-6">
                  <Checkbox
                    id="auto-debit"
                    checked={formData.autoDebit}
                    onCheckedChange={(checked) => updateField("autoDebit", checked === true)}
                  />
                  <Label htmlFor="auto-debit" className="text-sm">Auto-debit / 口座振替</Label>
                </div>
              </div>
            </div>
          </div>

          {/* VI. Guarantor */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              VI. Guarantor / 保証会社
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-4 w-4 text-gray-400" />
                </TooltipTrigger>
                <TooltipContent>詳細は当日説明</TooltipContent>
              </Tooltip>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Company */}
              <div className="bg-amber-50 rounded-md p-4">
                <Label className="text-sm font-medium">Company / 会社</Label>
                <Select value={formData.guarantorCompany} onValueChange={(v) => updateField("guarantorCompany", v)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CASA">CASA</SelectItem>
                    <SelectItem value="ORIX">ORIX</SelectItem>
                    <SelectItem value="GTN">GTN</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Initial Fee % */}
              <div className="bg-amber-50 rounded-md p-4">
                <Label className="text-sm font-medium">Initial Fee % / 初回料率</Label>
                <div className="flex items-center gap-2 mt-2">
                  <Input
                    type="number"
                    value={formData.guarantorInitialPercent}
                    onChange={(e) => updateField("guarantorInitialPercent", Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-sm text-gray-600">%</span>
                </div>
              </div>

              {/* Annual Renewal Fee */}
              <div className="bg-amber-50 rounded-md p-4">
                <Label className="text-sm font-medium">Annual Renewal (¥) / 年更新料</Label>
                <Input
                  type="number"
                  value={formData.guarantorRenewalYen}
                  onChange={(e) => updateField("guarantorRenewalYen", Number(e.target.value))}
                  className="mt-2"
                />
              </div>
            </div>
          </div>



          {/* Save Button */}
          <div className="flex justify-end pt-4">
            <Button 
              onClick={handleSave}
              disabled={isSaving}
              className="gap-2"
            >
              <Save className="h-4 w-4" />
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  )
} 