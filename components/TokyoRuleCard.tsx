"use client"

import { useState } from "react"
import { Info, Edit2, Save } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import SectionTagButtons from "@/components/SectionTagButtons"

export interface TokyoRuleData {
  exitCleaningCapYen: number
  acCleanInterval: 12 | 24 | 36
  disputeContact: string
  adrURL: string
}

export interface TokyoRuleCardProps {
  view: "tenant" | "admin"
  data: TokyoRuleData
  status: "pending" | "agreed" | "signed"
  tags?: Record<string, "pending" | "reviewed" | "needAsk">
  onSectionTagChange?: (key: string, tag: "pending" | "reviewed" | "needAsk") => void
  onSave?: (diff: Partial<TokyoRuleData>) => Promise<void>
}

export default function TokyoRuleCard({ 
  data, 
  view, 
  status,
  tags = {},
  onSectionTagChange = () => {},
  onSave
}: TokyoRuleCardProps) {
  const [tokyoCat, setTokyoCat] = useState<"A" | "B" | "C">("A")
  const [editingField, setEditingField] = useState<string | null>(null)
  const [formData, setFormData] = useState<TokyoRuleData>(data)
  const { toast } = useToast()

  const handleEdit = (field: string) => {
    setEditingField(field)
    setFormData(data)
  }

  const handleSave = async () => {
    if (!onSave) return
    
    const diff: Partial<TokyoRuleData> = {}
    Object.keys(formData).forEach(key => {
      const fieldKey = key as keyof TokyoRuleData
      if (formData[fieldKey] !== data[fieldKey]) {
        (diff as any)[fieldKey] = formData[fieldKey]
      }
    })

    if (Object.keys(diff).length > 0) {
      try {
        await onSave(diff)
        toast({
          title: "✓ Tokyo Rule Updated",
          description: `Updated: ${Object.keys(diff).join(", ")}`,
        })
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to save changes",
          variant: "destructive",
        })
      }
    }
    setEditingField(null)
  }

  const handleCancel = () => {
    setFormData(data)
    setEditingField(null)
  }

  const updateField = (field: keyof TokyoRuleData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const BulletPoint = ({ en, jp }: { en: string; jp: string }) => (
    <li className="mb-2">
      <strong>{en}</strong><br />
      <span className="text-gray-600">{jp}</span>
    </li>
  )

  const EditableField = ({ 
    field, 
    children, 
    editComponent 
  }: { 
    field: string
    children: React.ReactNode
    editComponent: React.ReactNode 
  }) => (
    <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
      <div className="flex items-center justify-between group">
        <div className="flex-1">
          {editingField === field ? editComponent : children}
        </div>
        {editingField !== field && (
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
              onClick={handleSave}
              className="h-6 px-2 text-xs"
            >
              <Save className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Tokyo Rule Sheet / 東京ルール説明書</span>
          <Badge variant={status === "agreed" ? "default" : "secondary"}>
            {status === "agreed" ? "Confirmed / 確認済み" : "Pending / 保留中"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {view === "tenant" && (
          <>
            {/* Top Banner */}
            <Alert className="mb-6 border-amber-200 bg-amber-50">
              <Info className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-900">
                <strong>🛡️ Tokyo Rule guideline for fair deposit deductions. Review A (Tenant pays), B (Landlord pays), and C (Support & evidence), then tag any items you want to clarify.</strong><br/>
                <span className="text-amber-800">🛡️ 敷金精算の目安となる東京都のガイドラインです。A（借主負担）・B（貸主負担）・C（サポート／根拠）を確認し、確認したい箇所にタグ付けしてください。</span>
              </AlertDescription>
            </Alert>

            <Tabs value={tokyoCat} onValueChange={(value) => setTokyoCat(value as "A" | "B" | "C")}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="A" className="flex flex-col">
                  <span>Tenant Pays</span>
                  <span className="text-xs text-gray-500">借主負担</span>
                </TabsTrigger>
                <TabsTrigger value="B" className="flex flex-col">
                  <span>Landlord Pays</span>
                  <span className="text-xs text-gray-500">貸主負担</span>
                </TabsTrigger>
                <TabsTrigger value="C" className="flex flex-col">
                  <span>Support & Evidence</span>
                  <span className="text-xs text-gray-500">サポート・証拠</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="A" className="mt-4">
                <Accordion type="multiple" className="w-full">
                  {/* A1 Move-in Evidence */}
                  <AccordionItem value="A1">
                    <AccordionTrigger>
                      <span className="flex items-center gap-2">
                        (1) Move-in Evidence / 入居時確認
                        <Badge variant="outline">Photo / 写真</Badge>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className={`space-y-2 list-disc list-inside ${tags.A1 === "needAsk" ? "bg-amber-50" : tags.A1 === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                        <BulletPoint
                          en="Photos & checklist within 14 days of move-in"
                          jp="入居から14日以内に写真＆チェックシート"
                        />
                        <BulletPoint
                          en="Late submission makes proving 'no damage' difficult at move-out"
                          jp="遅延すると退去時に「無傷」証明が困難になる"
                        />
                      </ul>
                      <SectionTagButtons
                        sectionKey="A1"
                        tag={tags.A1 || "pending"}
                        onChange={onSectionTagChange}
                      />
                    </AccordionContent>
                  </AccordionItem>

                  {/* A2 Daily Cleaning */}
                  <AccordionItem value="A2">
                    <AccordionTrigger>
                      <span className="flex items-center gap-2">
                        (2) Daily Cleaning / 日常清掃
                        <Badge variant="outline">Routine / 日常</Badge>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className={`space-y-2 list-disc list-inside ${tags.A2 === "needAsk" ? "bg-amber-50" : tags.A2 === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                        <BulletPoint
                          en="Light bulbs, gaskets, valve repairs can be done by tenant"
                          jp="電球・パッキン・バルブ修理は借主が対応可能"
                        />
                        <BulletPoint
                          en={`AC cleaning every ${data.acCleanInterval} months (tenant cost)`}
                          jp={`エアコン清掃は${data.acCleanInterval}か月ごと（借主負担）`}
                        />
                      </ul>
                      <SectionTagButtons
                        sectionKey="A2"
                        tag={tags.A2 || "pending"}
                        onChange={onSectionTagChange}
                      />
                    </AccordionContent>
                  </AccordionItem>

                  {/* A3 Exit Fee Cap */}
                  <AccordionItem value="A3">
                    <AccordionTrigger>
                      <span className="flex items-center gap-2">
                        (3) Exit Fee Cap / 退去清掃費上限
                        <Badge variant="outline">Cap / 上限</Badge>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className={`space-y-2 list-disc list-inside ${tags.A3 === "needAsk" ? "bg-amber-50" : tags.A3 === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                        <BulletPoint
                          en={`Maximum cleaning fee: ¥${data.exitCleaningCapYen?.toLocaleString()}`}
                          jp={`清掃費上限：¥${data.exitCleaningCapYen?.toLocaleString()}`}
                        />
                        <BulletPoint
                          en="Typically 0.5 months of monthly rent"
                          jp="通常は月額賃料の0.5か月分"
                        />
                      </ul>
                      <SectionTagButtons
                        sectionKey="A3"
                        tag={tags.A3 || "pending"}
                        onChange={onSectionTagChange}
                      />
                    </AccordionContent>
                  </AccordionItem>

                  {/* A4 Damage */}
                  <AccordionItem value="A4">
                    <AccordionTrigger>
                      <span className="flex items-center gap-2">
                        (4) Damage / 損傷
                        <Badge variant="outline">Repair / 修繕</Badge>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className={`space-y-2 list-disc list-inside ${tags.A4 === "needAsk" ? "bg-amber-50" : tags.A4 === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                        <BulletPoint
                          en="Tenant-caused scratches, dents, holes require restoration"
                          jp="借主が付けた傷・凹み・穴は原状回復が必要"
                        />
                        <BulletPoint
                          en="Cigarette burns, pet damage, excessive stains"
                          jp="タバコの焦げ跡、ペットによる損傷、過度な汚損"
                        />
                      </ul>
                      <SectionTagButtons
                        sectionKey="A4"
                        tag={tags.A4 || "pending"}
                        onChange={onSectionTagChange}
                      />
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
                {/* Local per-category summary is redundant with global checklist → 削除 */}
              </TabsContent>

              <TabsContent value="B" className="mt-4">
                <Accordion type="multiple" className="w-full">
                  {/* B1 Natural Wear */}
                  <AccordionItem value="B1">
                    <AccordionTrigger>
                      <span className="flex items-center gap-2">
                        (1) Natural Wear / 通常損耗
                        <Badge variant="outline">Free / 無料</Badge>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className={`space-y-2 list-disc list-inside ${tags.B1 === "needAsk" ? "bg-amber-50" : tags.B1 === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                        <BulletPoint
                          en="Sun fade, dust, minor pin holes = No charge"
                          jp="日焼け・埃・画鋲穴程度 = 請求不可"
                        />
                        <BulletPoint
                          en="Flooring wear from furniture, wallpaper aging"
                          jp="家具による床の摩耗、壁紙の経年変化"
                        />
                      </ul>
                      <SectionTagButtons
                        sectionKey="B1"
                        tag={tags.B1 || "pending"}
                        onChange={onSectionTagChange}
                      />
                    </AccordionContent>
                  </AccordionItem>

                  {/* B2 Equipment Life */}
                  <AccordionItem value="B2">
                    <AccordionTrigger>
                      <span className="flex items-center gap-2">
                        (2) Equipment Life / 設備寿命
                        <Badge variant="outline">Lifespan / 寿命</Badge>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className={`space-y-2 list-disc list-inside ${tags.B2 === "needAsk" ? "bg-amber-50" : tags.B2 === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                        <BulletPoint
                          en="Wallpaper 6 years, flooring 5 years → No replacement charge"
                          jp="壁紙6年、床材5年 → 交換費用請求不可"
                        />
                        <BulletPoint
                          en="AC motor, water heater, major appliance failures"
                          jp="エアコンモーター、給湯器、主要設備の故障"
                        />
                      </ul>
                      <SectionTagButtons
                        sectionKey="B2"
                        tag={tags.B2 || "pending"}
                        onChange={onSectionTagChange}
                      />
                    </AccordionContent>
                  </AccordionItem>

                  {/* B3 Excess Charge Block */}
                  <AccordionItem value="B3">
                    <AccordionTrigger>
                      <span className="flex items-center gap-2">
                        (3) Excess Charge Block / 過剰請求防止
                        <Badge variant="outline">Protection / 保護</Badge>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className={`space-y-2 list-disc list-inside ${tags.B3 === "needAsk" ? "bg-amber-50" : tags.B3 === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                        <BulletPoint
                          en="Past case: 'Wallpaper fading' charged to tenant → Now ¥0"
                          jp="過去事例：「壁紙の色あせ」を借主負担 → 現在は0円"
                        />
                        <BulletPoint
                          en="Tokyo guidelines prevent unreasonable deductions"
                          jp="東京ガイドラインで不当な控除を防止"
                        />
                      </ul>
                      <SectionTagButtons
                        sectionKey="B3"
                        tag={tags.B3 || "pending"}
                        onChange={onSectionTagChange}
                      />
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
                {/* Local per-category summary is redundant with global checklist → 削除 */}
              </TabsContent>

              <TabsContent value="C" className="mt-4">
                <Accordion type="multiple" className="w-full">
                  {/* C1 Dispute Flow */}
                  <AccordionItem value="C1">
                    <AccordionTrigger>
                      <span className="flex items-center gap-2">
                        (1) Dispute Flow / 紛争解決フロー
                        <Badge variant="outline">Process / 手順</Badge>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className={`space-y-2 list-disc list-inside ${tags.C1 === "needAsk" ? "bg-amber-50" : tags.C1 === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                        <BulletPoint
                          en={`① Management company → ② Tokyo ADR: ${data.disputeContact}`}
                          jp={`➊管理会社 → ➋東京ADR：${data.disputeContact}`}
                        />
                        <BulletPoint
                          en="Free consultation and mediation services available"
                          jp="無料相談・調停サービス利用可能"
                        />
                      </ul>
                      <SectionTagButtons
                        sectionKey="C1"
                        tag={tags.C1 || "pending"}
                        onChange={onSectionTagChange}
                      />
                    </AccordionContent>
                  </AccordionItem>

                  {/* C2 Doc Storage */}
                  <AccordionItem value="C2">
                    <AccordionTrigger>
                      <span className="flex items-center gap-2">
                        (2) Doc Storage / 資料保管
                        <Badge variant="outline">Evidence / 証拠</Badge>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className={`space-y-2 list-disc list-inside ${tags.C2 === "needAsk" ? "bg-amber-50" : tags.C2 === "reviewed" ? "bg-emerald-50" : ""} p-2 rounded-md`}>
                        <BulletPoint
                          en={`Documentation & mediation: ${data.adrURL}`}
                          jp={`資料・調停サービス：${data.adrURL}`}
                        />
                        <BulletPoint
                          en="Keep photos, receipts, and correspondence as evidence"
                          jp="写真・領収書・やり取り記録を証拠として保管"
                        />
                      </ul>
                      <SectionTagButtons
                        sectionKey="C2"
                        tag={tags.C2 || "pending"}
                        onChange={onSectionTagChange}
                      />
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
                {/* Local per-category summary is redundant with global checklist → 削除 */}
              </TabsContent>
            </Tabs>
          </>
        )}

        {view === "admin" && (
          <div className="space-y-6">
            {/* Exit Cleaning Cap */}
            <div>
              <Label htmlFor="exitCleaningCapYen" className="text-sm font-medium">
                Exit Cleaning Cap (¥) / 退去清掃費上限
              </Label>
              <EditableField
                field="exitCleaningCapYen"
                editComponent={
                  <Input
                    type="number"
                    min="0"
                    max="200000"
                    value={formData.exitCleaningCapYen}
                    onChange={(e) => updateField("exitCleaningCapYen", parseInt(e.target.value) || 0)}
                    className="w-48"
                  />
                }
              >
                <span className="font-medium">¥{data.exitCleaningCapYen?.toLocaleString()}</span>
              </EditableField>
            </div>

            {/* AC Clean Interval */}
            <div>
              <Label htmlFor="acCleanInterval" className="text-sm font-medium">
                AC Cleaning Interval (months) / エアコン清掃間隔（か月）
              </Label>
              <EditableField
                field="acCleanInterval"
                editComponent={
                  <Select 
                    value={formData.acCleanInterval.toString()}
                    onValueChange={(value) => updateField("acCleanInterval", parseInt(value) as 12 | 24 | 36)}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="12">12 months</SelectItem>
                      <SelectItem value="24">24 months</SelectItem>
                      <SelectItem value="36">36 months</SelectItem>
                    </SelectContent>
                  </Select>
                }
              >
                <span className="font-medium">{data.acCleanInterval} months</span>
              </EditableField>
            </div>

            {/* Dispute Contact */}
            <div>
              <Label htmlFor="disputeContact" className="text-sm font-medium">
                Dispute Contact / 紛争相談先
              </Label>
              <EditableField
                field="disputeContact"
                editComponent={
                  <Input
                    type="text"
                    value={formData.disputeContact}
                    onChange={(e) => updateField("disputeContact", e.target.value)}
                    placeholder="03-xxxx-xxxx"
                    className="w-64"
                  />
                }
              >
                <span className="font-medium">{data.disputeContact}</span>
              </EditableField>
            </div>

            {/* ADR URL */}
            <div>
              <Label htmlFor="adrURL" className="text-sm font-medium">
                ADR URL / ADR URL
              </Label>
              <EditableField
                field="adrURL"
                editComponent={
                  <Input
                    type="url"
                    value={formData.adrURL}
                    onChange={(e) => updateField("adrURL", e.target.value)}
                    placeholder="https://tokyo-adr.com"
                    className="w-64"
                  />
                }
              >
                <span className="font-medium">{data.adrURL}</span>
              </EditableField>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
} 