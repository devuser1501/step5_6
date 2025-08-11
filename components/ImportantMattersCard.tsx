"use client"

import { useState } from "react"
import { Edit2, Save, Check, FileText, AlertTriangle, Info } from "lucide-react"
import SectionTagButtons from "@/components/SectionTagButtons"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { formatCurrency } from "@/lib/i18n/lease"

export interface ImportantMattersData {
  structure: "RC" | "SRC" | "Wood" | string
  seismicCode: "New" | "Old"
  zone: string                      // e.g., "第一種住居"
  rent: number
  leaseYears: number
  noticeTenantDays: 30 | 60
  floodRisk: "None" | "<0.5m" | "0.5-1m" | "1-2m" | ">2m"
  floodHistory10yrs: boolean
  legalRestrictions: string[]       // e.g., ["用途地域制限", "再建築不可"]
  equipmentRepair: "Owner" | "Tenant" | "Shared"
  driveLink: string
  status: "unchecked" | "agreed"
  // New fields for 5-section breakdown
  legalZone: string                 // 例: "第一種住居地域"
  rebuildRestriction: boolean       // true=再建築不可
  asbestos: boolean
  floodRiskLevel: "<0.5m" | "0.5-1m" | "1-2m" | ">2m" | "None"
  equipmentOwner: "Owner" | "Tenant" | "Shared"
  psychologicalStigma: boolean      // 事故歴あり?
  nearbyRiskFacility: string        // 例: "ゴミ処理場 300m"
}

export interface ImportantMattersProps {
  view: "tenant" | "admin"
  data: ImportantMattersData
  onAgree: () => void
  onSave?: (diff: Partial<ImportantMattersData>) => Promise<void>
  status: "pending" | "agreed" | "signed"
  sectionTags?: Record<string, "pending" | "reviewed" | "needAsk">
  onSectionTagChange?: (key: string, tag: "pending" | "reviewed" | "needAsk") => void
}

export default function ImportantMattersCard({ 
  data, 
  view, 
  onAgree, 
  onSave, 
  status,
  sectionTags = {},
  onSectionTagChange = () => {}
}: ImportantMattersProps) {
  const [editingField, setEditingField] = useState<string | null>(null)
  const [tempData, setTempData] = useState<ImportantMattersData>(data)
  const [hasRead, setHasRead] = useState(false)
  const [infoModalOpen, setInfoModalOpen] = useState(false)

  const handleEdit = (field: string) => {
    if (view === "admin") {
      setEditingField(field)
      setTempData(data)
    }
  }

  const handleSave = async (field: string) => {
    if (onSave) {
      const diff: any = {}
      diff[field] = tempData[field as keyof ImportantMattersData]
      await onSave(diff)
    }
    setEditingField(null)
  }

  const handleCancel = () => {
    setTempData(data)
    setEditingField(null)
  }

  const updateField = (field: keyof ImportantMattersData, value: any) => {
    setTempData(prev => ({ ...prev, [field]: value }))
  }

  const openInfoModal = () => {
    setInfoModalOpen(true)
  }

  const handleConfirm = () => {
    setInfoModalOpen(false)
    onAgree()
  }

  const getFloodRiskColor = (risk: string) => {
    switch (risk) {
      case "None": return "bg-green-100 text-green-800"
      case "<0.5m": return "bg-yellow-100 text-yellow-800"  
      case "0.5-1m": return "bg-orange-100 text-orange-800"
      case "1-2m": return "bg-red-100 text-red-800"
      case ">2m": return "bg-red-200 text-red-900"
      default: return "bg-gray-100 text-gray-800"
    }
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

  const BulletPoint = ({ en, jp, status = "check" }: { en: string; jp: string; status?: "check" | "warning" | "info" }) => {
    const Icon = status === "check" ? Check : status === "warning" ? AlertTriangle : Info
    const iconColor = status === "check" ? "text-green-600" : status === "warning" ? "text-yellow-600" : "text-blue-600"
    
    return (
      <li className="mb-2 flex items-start gap-2">
        <Icon className={`h-4 w-4 mt-0.5 ${iconColor}`} />
        <div>
          <strong>{en}</strong><br />
          <span className="text-gray-600">{jp}</span>
        </div>
      </li>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Important Matters / 重要事項説明書</span>
          <Badge variant={status === "agreed" ? "default" : "secondary"}>
            {status === "agreed" ? "Confirmed / 確認済み" : "Pending / 保留中"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Top Banner */}
        <Alert className="mb-6 border-amber-200 bg-amber-50">
          <Info className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-900">
            <strong>📘 Legal briefing (Explanation of Important Matters). Skim each section and tag questions. We’ll confirm everything on the day—items tagged “Ask later” will be prioritized.</strong><br/>
            <span className="text-amber-800">📘 法定の重要事項説明です。各項目を確認し、疑問点にタグ付けしてください。当日に内容を確認し、「Ask later」の項目を優先してご説明します。</span>
          </AlertDescription>
        </Alert>

        <Accordion type="multiple" className="w-full">
          {/* 1. Legal / Zoning */}
          <AccordionItem value="legal">
            <AccordionTrigger>
              <span className="flex items-center gap-2">
                (1) Legal / Zoning / 法令・用途地域
                <Badge variant="outline">Legal / 法定</Badge>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-2 list-disc list-inside">
                <li>
                  <strong>Zone: {data.legalZone || data.zone}</strong><br />
                  <span className="text-gray-600">用途地域：{data.legalZone || data.zone}</span>
                </li>
                <li>
                  <strong>{data.rebuildRestriction ? "⚠️ Rebuild restrictions apply" : "Re-build OK"}</strong><br />
                  <span className="text-gray-600">{data.rebuildRestriction ? "⚠️ 再建築不可" : "再建築可能"}</span>
                </li>
              </ul>
              {view === "tenant" && (
                <SectionTagButtons
                  sectionKey="legal"
                  tag={sectionTags.legal || "pending"}
                  onChange={onSectionTagChange}
                />
              )}
            </AccordionContent>
          </AccordionItem>

          {/* 2. Risk / Hazard Map */}
          <AccordionItem value="risk">
            <AccordionTrigger>
              <span className="flex items-center gap-2">
                (2) Risk / Hazard Map / リスク・ハザードマップ
                <Badge 
                  className={getFloodRiskColor(data.floodRiskLevel || data.floodRisk)}
                >
                  Flood Risk / 浸水リスク
                </Badge>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-2 list-disc list-inside">
                <li>
                  <strong>Flood risk: {data.floodRiskLevel || data.floodRisk}</strong><br />
                  <span className="text-gray-600">浸水想定：{data.floodRiskLevel === "None" ? "なし" : data.floodRiskLevel || data.floodRisk}</span>
                </li>
                <li>
                  <strong>{data.floodHistory10yrs ? "⚠️ Flood within 10 years" : "No flood since 2013"}</strong><br />
                  <span className="text-gray-600">{data.floodHistory10yrs ? "⚠️ 10年以内に浸水あり" : "過去10年浸水なし"}</span>
                </li>
              </ul>
              {view === "tenant" && (
                <SectionTagButtons
                  sectionKey="risk"
                  tag={sectionTags.risk || "pending"}
                  onChange={onSectionTagChange}
                />
              )}
            </AccordionContent>
          </AccordionItem>

          {/* 3. Building & Safety */}
          <AccordionItem value="building">
            <AccordionTrigger>
              <span className="flex items-center gap-2">
                (3) Building & Safety / 建物・安全性
                <Badge variant="outline">Structure / 構造</Badge>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-2 list-disc list-inside">
                <li>
                  <strong>{data.structure} structure ({data.seismicCode === "New" ? "new" : "old"} seismic code)</strong><br />
                  <span className="text-gray-600">{data.structure}造（{data.seismicCode === "New" ? "新" : "旧"}耐震基準）</span>
                </li>
                <li>
                  <strong>{data.asbestos ? "⚠️ Asbestos detected" : "No asbestos"}</strong><br />
                  <span className="text-gray-600">{data.asbestos ? "⚠️ アスベスト検出" : "アスベスト使用なし"}</span>
                </li>
                <li>
                  <strong>Fire-escape checked</strong><br />
                  <span className="text-gray-600">避難経路確認済み</span>
                </li>
              </ul>
              {view === "tenant" && (
                <SectionTagButtons
                  sectionKey="building"
                  tag={sectionTags.building || "pending"}
                  onChange={onSectionTagChange}
                />
              )}
            </AccordionContent>
          </AccordionItem>

          {/* 4. Equipment & Repairs */}
          <AccordionItem value="equipment">
            <AccordionTrigger>
              <span className="flex items-center gap-2">
                (4) Equipment & Repairs / 設備・修繕
                <Badge variant="outline">Maintenance / 保守</Badge>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-2 list-disc list-inside">
                <li>
                  <strong>A/C repair = {data.equipmentOwner || data.equipmentRepair}</strong><br />
                  <span className="text-gray-600">エアコン修理負担：{
                    (data.equipmentOwner || data.equipmentRepair) === "Owner" ? "貸主" : 
                    (data.equipmentOwner || data.equipmentRepair) === "Tenant" ? "借主" : "分担"
                  }</span>
                </li>
                <li>
                  <strong>Tenant pays routine cleaning</strong><br />
                  <span className="text-gray-600">日常清掃：借主負担</span>
                </li>
              </ul>
              {view === "tenant" && (
                <SectionTagButtons
                  sectionKey="equipment"
                  tag={sectionTags.equipment || "pending"}
                  onChange={onSectionTagChange}
                />
              )}
            </AccordionContent>
          </AccordionItem>

          {/* 5. Psychological / Other */}
          <AccordionItem value="psycho">
            <AccordionTrigger>
              <span className="flex items-center gap-2">
                (5) Psychological / Other / 心理的瑕疵・その他
                <Badge variant="outline">Special / 特記</Badge>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-2 list-disc list-inside">
                <li>
                  <strong>{data.psychologicalStigma ? "⚠️ Incident history present" : "No incident history"}</strong><br />
                  <span className="text-gray-600">{data.psychologicalStigma ? "⚠️ 事故歴あり" : "事故歴なし"}</span>
                </li>
                <li>
                  <strong>Nearby: {data.nearbyRiskFacility || "No risk facilities"}</strong><br />
                  <span className="text-gray-600">近隣施設：{data.nearbyRiskFacility || "リスク施設なし"}</span>
                </li>
                <li>
                  <strong>No pets / No Airbnb</strong><br />
                  <span className="text-gray-600">ペット不可 / 民泊不可</span>
                </li>
                <li>
                  <strong>Guarantee company required</strong><br />
                  <span className="text-gray-600">保証会社契約必須</span>
                </li>
              </ul>
              {view === "tenant" && (
                <SectionTagButtons
                  sectionKey="psycho"
                  tag={sectionTags.psycho || "pending"}
                  onChange={onSectionTagChange}
                />
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* PDF Preview Button */}
        <div className="mt-6 text-center">
          <Button variant="outline" className="gap-2">
            <FileText className="h-4 w-4" />
            Preview Full PDF / 全文プレビュー
          </Button>
        </div>


      </CardContent>
    </Card>
  )
} 