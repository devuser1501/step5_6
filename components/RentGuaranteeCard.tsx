"use client"

import { useState } from "react"
import { Info, Edit2, Save, Shield, Phone } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import SectionTagButtons from "@/components/SectionTagButtons"

export interface GuaranteeData {
  company: string          // 例: "CASA"
  initialPercent: number   // 例: 50
  renewalFee: number       // 例: 10000
  coverage: string         // 既存文言そのまま
  paymentMethod?: string   // 例: "Auto-debit on 27th..."
  latePenalty?: string     // 例: "14.6% annual interest + ..."
}

export interface RentGuaranteeCardProps {
  view: "tenant" | "admin"
  data: GuaranteeData
  status: "pending" | "agreed" | "signed"
  tags?: Record<string, "pending" | "reviewed" | "needAsk">
  onSectionTagChange?: (key: string, tag: "pending" | "reviewed" | "needAsk") => void
  onSave?: (diff: Partial<GuaranteeData>) => Promise<void>
}

export default function RentGuaranteeCard({ 
  data, 
  view, 
  status,
  tags = {},
  onSectionTagChange = () => {},
  onSave
}: RentGuaranteeCardProps) {
  const [editingField, setEditingField] = useState<string | null>(null)
  const [formData, setFormData] = useState<GuaranteeData>(data)
  const { toast } = useToast()

  const handleEdit = (field: string) => {
    setEditingField(field)
    setFormData(data)
  }

  const handleSave = async () => {
    if (!onSave) return
    
    const diff: Partial<GuaranteeData> = {}
    Object.keys(formData).forEach(key => {
      const fieldKey = key as keyof GuaranteeData
      if (formData[fieldKey] !== data[fieldKey]) {
        (diff as any)[fieldKey] = formData[fieldKey]
      }
    })

    if (Object.keys(diff).length > 0) {
      try {
        await onSave(diff)
        toast({
          title: "✓ Guarantee Settings Updated",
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

  const updateField = (field: keyof GuaranteeData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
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
          <span className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            Rent Guarantee Agreement / 家賃保証サービス契約書
          </span>
          <Badge variant={status === "agreed" ? "default" : "secondary"}>
            {status === "agreed" ? "Confirmed / 確認済み" : "Pending / 保留中"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {view === "tenant" && (
          <>
            {/* Top Banner */}
            <Alert className="mb-6 border-green-200 bg-green-50">
              <Shield className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                <strong>🛡️ {data.company} guarantees your rent payments. Review the key terms and tag sections for questions.</strong><br/>
                <span className="text-green-700">🛡️ {data.company}が家賃支払いを保証します。重要な条件を確認し、質問のあるセクションをタグ付けしてください。</span>
              </AlertDescription>
            </Alert>

            <Accordion type="multiple" className="w-full">
              {/* Key Points */}
              <AccordionItem value="keypoints">
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    (1) Key Points / 重要ポイント
                    <Badge variant="outline">Essential / 必須</Badge>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-3 list-disc list-inside">
                    <li>
                      <strong>{data.company} guarantees rent payment → Landlord has zero unpaid rent risk</strong><br />
                      <span className="text-gray-600">{data.company}が家賃を立替払い → オーナーは未払いリスクゼロ</span>
                    </li>
                    <li>
                      <strong>Initial guarantee fee: {data.initialPercent}% of rent+management fee (Today: ¥{Math.round(268000 * data.initialPercent / 100).toLocaleString()})</strong><br />
                      <span className="text-gray-600">初回保証料：家賃+管理費の{data.initialPercent}%（今回：¥{Math.round(268000 * data.initialPercent / 100).toLocaleString()}）</span>
                    </li>
                    <li>
                      <strong>Annual renewal fee: ¥{data.renewalFee.toLocaleString()}</strong><br />
                      <span className="text-gray-600">年間更新料：¥{data.renewalFee.toLocaleString()}</span>
                    </li>
                    <li>
                      <strong>Coverage: {data.coverage}</strong><br />
                      <span className="text-gray-600">カバー範囲：{data.coverage}</span>
                    </li>
                    <li>
                      <strong>Payment method: {data.paymentMethod || "Auto-debit on 27th (Online setup until complete, then convenience store)"}</strong><br />
                      <span className="text-gray-600">支払方法：{data.paymentMethod ? data.paymentMethod : "27日口座振替（登録完了まではコンビニ払込）"}</span>
                    </li>
                    <li>
                      <strong>Late payment penalty: {data.latePenalty || "14.6% annual interest + ¥300 re-billing fee"}</strong><br />
                      <span className="text-gray-600">期日超過→{data.latePenalty ? data.latePenalty : "年14.6%遅延損害金＋再請求手数料"}</span>
                    </li>
                  </ul>
                  <SectionTagButtons
                    sectionKey="keypoints"
                    tag={tags.keypoints || "pending"}
                    onChange={onSectionTagChange}
                  />
                </AccordionContent>
              </AccordionItem>

              {/* Summary */}
              <AccordionItem value="summary">
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    (2) Summary / まとめ
                    <Badge variant="outline">Process / 手続き</Badge>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-3 list-disc list-inside">
                    <li>
                      <strong>Bank account registration: Online setup. Registration after 11th → Next month's 27th debit starts</strong><br />
                      <span className="text-gray-600">口座振替登録はオンライン。11日以降の登録完了→翌月27日引落し開始</span>
                    </li>
                    <li>
                      <strong>Personal info & workplace changes must be reported promptly</strong><br />
                      <span className="text-gray-600">個人情報・勤務先が変わったら速やかに届け出</span>
                    </li>
                    <li>
                      <strong>Anti-social forces confirmation clause included</strong><br />
                      <span className="text-gray-600">反社会的勢力でないことを確認する条項あり</span>
                    </li>
                    <li>
                      <strong>Even after lease termination, outstanding amounts remain payable</strong><br />
                      <span className="text-gray-600">賃貸借終了後でも未払いが残れば請求対象</span>
                    </li>
                  </ul>
                  <SectionTagButtons
                    sectionKey="summary"
                    tag={tags.summary || "pending"}
                    onChange={onSectionTagChange}
                  />
                </AccordionContent>
              </AccordionItem>

              {/* Phone FAQ */}
              <AccordionItem value="phonefaq">
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    (3) Phone Screening FAQ / 電話確認FAQ
                    <Badge variant="outline">Interview / 審査</Badge>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4">
                    <Alert className="border-orange-200 bg-orange-50">
                      <Phone className="h-4 w-4 text-orange-600" />
                      <AlertDescription className="text-orange-800">
                        <strong>📞 Answer guarantee company calls immediately - Missed calls risk approval failure</strong><br/>
                        <span className="text-orange-700">📞 保証会社の電話には必ず即応 - 着信に出ない場合、審査落ちリスクあり</span>
                      </AlertDescription>
                    </Alert>
                    
                    <div className="grid gap-3">
                      <div className="border rounded-lg p-3">
                        <strong>Full name? / お名前をフルネームで？</strong><br/>
                        <span className="text-gray-600">Example: "ジョン・ドウ と申します / My name is John Doe"</span>
                      </div>
                      <div className="border rounded-lg p-3">
                        <strong>Nationality? / 国籍を教えてください</strong><br/>
                        <span className="text-gray-600">Example: "アメリカ合衆国です / U.S. citizen"</span>
                      </div>
                      <div className="border rounded-lg p-3">
                        <strong>Visa type? / ビザの種類は？</strong><br/>
                        <span className="text-gray-600">Example: "技術・人文知識・国際業務ビザです / Engineer/Specialist visa"</span>
                      </div>
                      <div className="border rounded-lg p-3">
                        <strong>Workplace? / 勤務先を教えてください</strong><br/>
                        <span className="text-gray-600">Example: "アットハース株式会社です / I work at AtHearth Inc."</span>
                      </div>
                      <div className="border rounded-lg p-3">
                        <strong>Annual income? / 年収は？</strong><br/>
                        <span className="text-gray-600">Example: "年収600万円です / About ¥6 million a year"</span>
                      </div>
                      <div className="border rounded-lg p-3">
                        <strong>Phone number? / 連絡先電話番号をお願いします</strong><br/>
                        <span className="text-gray-600">Example: "090-1234-5678です / It's 090-1234-5678"</span>
                      </div>
                    </div>
                  </div>
                  <SectionTagButtons
                    sectionKey="phonefaq"
                    tag={tags.phonefaq || "pending"}
                    onChange={onSectionTagChange}
                  />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            {/* Per-card section summary removed; consolidated in global Summary card */}
          </>
        )}

        {view === "admin" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold mb-4">Rent Guarantee Editor</h3>
            
            {/* Company */}
            <div>
              <Label htmlFor="company" className="text-sm font-medium">
                Guarantee Company / 保証会社
              </Label>
              <EditableField
                field="company"
                editComponent={
                  <Select 
                    value={formData.company}
                    onValueChange={(value) => updateField("company", value)}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Orico Rent Insure">Orico Rent Insure</SelectItem>
                      <SelectItem value="CASA">CASA</SelectItem>
                      <SelectItem value="フォーシーズ">フォーシーズ</SelectItem>
                      <SelectItem value="日本セーフティー">日本セーフティー</SelectItem>
                      <SelectItem value="エルズサポート">エルズサポート</SelectItem>
                    </SelectContent>
                  </Select>
                }
              >
                <span className="font-medium">{data.company}</span>
              </EditableField>
            </div>

            {/* Initial Fee Percent */}
            <div>
              <Label htmlFor="initialPercent" className="text-sm font-medium">
                Initial Fee (%) / 初回保証料率
              </Label>
              <EditableField
                field="initialPercent"
                editComponent={
                  <Input
                    type="number"
                    min="50"
                    max="100"
                    value={formData.initialPercent}
                    onChange={(e) => updateField("initialPercent", parseInt(e.target.value) || 50)}
                    className="w-24"
                  />
                }
              >
                <span className="font-medium">{data.initialPercent}%</span>
              </EditableField>
            </div>

            {/* Annual Fee */}
            <div>
              <Label htmlFor="renewalFee" className="text-sm font-medium">
                Annual Renewal Fee (¥) / 年間更新料
              </Label>
              <EditableField
                field="renewalFee"
                editComponent={
                  <Input
                    type="number"
                    min="5000"
                    max="20000"
                    step="1000"
                    value={formData.renewalFee}
                    onChange={(e) => updateField("renewalFee", parseInt(e.target.value) || 10000)}
                    className="w-32"
                  />
                }
              >
                <span className="font-medium">¥{data.renewalFee.toLocaleString()}</span>
              </EditableField>
            </div>

            {/* Coverage Text */}
            <div>
              <Label htmlFor="coverage" className="text-sm font-medium">
                Coverage Text / 補償内容（表示テキスト）
              </Label>
              <EditableField
                field="coverage"
                editComponent={
                  <Textarea
                    rows={3}
                    value={formData.coverage}
                    onChange={(e) => updateField("coverage", e.target.value)}
                    placeholder="例：未払い賃料、遅延損害金、立替費用 等"
                  />
                }
              >
                <span className="text-sm text-gray-700 whitespace-pre-line">{data.coverage}</span>
              </EditableField>
            </div>

            {/* Payment Method */}
            <div>
              <Label htmlFor="paymentMethod" className="text-sm font-medium">
                Payment Method / 支払方法
              </Label>
              <EditableField
                field="paymentMethod"
                editComponent={
                  <Input
                    value={formData.paymentMethod || ""}
                    onChange={(e) => updateField("paymentMethod", e.target.value)}
                    placeholder="Auto-debit on 27th (Online setup until complete, then convenience store)"
                  />
                }
              >
                <span className="text-sm text-gray-700">{data.paymentMethod || "Auto-debit on 27th (Online setup until complete, then convenience store)"}</span>
              </EditableField>
            </div>

            {/* Late Penalty */}
            <div>
              <Label htmlFor="latePenalty" className="text-sm font-medium">
                Late Payment Penalty / 遅延損害金
              </Label>
              <EditableField
                field="latePenalty"
                editComponent={
                  <Input
                    value={formData.latePenalty || ""}
                    onChange={(e) => updateField("latePenalty", e.target.value)}
                    placeholder="14.6% annual interest + ¥300 re-billing fee"
                  />
                }
              >
                <span className="text-sm text-gray-700">{data.latePenalty || "14.6% annual interest + ¥300 re-billing fee"}</span>
              </EditableField>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
} 