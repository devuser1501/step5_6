"use client"

import { useState } from "react"
import { Info, Edit2, Save, Shield, ExternalLink, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import SectionTagButtons from "@/components/SectionTagButtons"

export interface FireInsuranceData {
  provider: string        // Rakuten Home Support Lite
  contractNoMain: string  // 8369287
  contractNoSub: string   // 1234567（QR下の短縮IDなど）
  premium: number         // 20000
  earthquakeAddOn: boolean
  liability: number       // 10000000
  personalBelongings: number // 1000000
  url: string             // https://www.tokyu-housing-...
  status: "unchecked" | "agreed"
}

export interface FireInsuranceCardProps {
  data: FireInsuranceData
  view: "tenant" | "admin"
  onAgree: () => void
  onSave?: (diff: Partial<FireInsuranceData>) => Promise<void>   // admin only
  tag: "pending" | "reviewed" | "needAsk"                        // tenant section tag
  onTagChange: (tag: "pending" | "reviewed" | "needAsk") => void // tenant
  onSectionTagChange?: (sectionKey: string, tag: "pending" | "reviewed" | "needAsk") => void // for section-level tagging
  sectionTags?: Record<string, "pending" | "reviewed" | "needAsk"> // current section tags
}

export default function FireInsuranceCard({ 
  data, 
  view, 
  onAgree,
  onSave,
  tag = "pending",
  onTagChange,
  onSectionTagChange = () => {},
  sectionTags = {}
}: FireInsuranceCardProps) {
  const [editingField, setEditingField] = useState<string | null>(null)
  const [formData, setFormData] = useState<FireInsuranceData>(data)
  const [agreed, setAgreed] = useState(false)
  const { toast } = useToast()

  const handleEdit = (field: string) => {
    setEditingField(field)
    setFormData(data)
  }

  const handleSave = async () => {
    if (!onSave) return
    
    const diff: Partial<FireInsuranceData> = {}
    Object.keys(formData).forEach(key => {
      const fieldKey = key as keyof FireInsuranceData
      if (formData[fieldKey] !== data[fieldKey]) {
        (diff as any)[fieldKey] = formData[fieldKey]
      }
    })

    if (Object.keys(diff).length > 0) {
      try {
        await onSave(diff)
        toast({
          title: "✓ Fire Insurance Updated",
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

  const updateField = (field: keyof FireInsuranceData, value: any) => {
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
      {editingField === field ? (
        <div className="space-y-3">
          {editComponent}
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSave}>
              <Save className="h-3 w-3 mr-1" />
              Save
            </Button>
            <Button size="sm" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          {children}
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => handleEdit(field)}
            className="h-8 px-2"
          >
            <Edit2 className="h-3 w-3" />
          </Button>
        </div>
      )}
    </div>
  )

  const handlePreview = () => {
    window.open(data.url, '_blank')
  }

  const handleConfirm = () => {
    if (agreed) {
      onAgree()
      toast({
        title: "✓ Fire Insurance Confirmed",
        description: "Proceeding to next step..."
      })
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-red-600" />
            Fire Insurance / 火災保険
          </span>
          <Badge variant={data.status === "agreed" ? "default" : "secondary"}>
            {data.status === "agreed" ? "Confirmed / 確認済み" : "Pending / 保留中"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {view === "tenant" && (
          <>
            {/* Top Banner */}
            <Alert className="mb-6 border-red-200 bg-red-50">
              <Shield className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                <strong>Buy fire-insurance before key hand-over. Cheapest 2-yr plan ≈ ¥20k (¥24k with earthquake).</strong><br/>
                <span className="text-red-700">鍵受け取りまでに火災保険加入が必須です。2年一括 約2万円、地震特約は+4千円。</span>
              </AlertDescription>
            </Alert>

            <Accordion type="multiple" className="w-full">
              {/* Coverage Overview */}
              <AccordionItem value="coverage">
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    (1) Coverage Overview / 補償概要
                    <Badge variant="outline">Essential / 必須</Badge>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-3 list-disc list-inside">
                    <li>
                      <strong>✓ Fire / Lightning / Explosion</strong><br />
                      <span className="text-gray-600">✓ 火災・落雷・爆発</span>
                    </li>
                    <li>
                      <strong>✓ Liability ¥{(data.liability / 1000000).toFixed(0)}M for neighboring damage</strong><br />
                      <span className="text-gray-600">✓ 個人賠償責任 {(data.liability / 1000000).toFixed(0)}百万円（隣室・階下への損害）</span>
                    </li>
                    <li>
                      <strong>✓ Personal belongings up to ¥{(data.personalBelongings / 1000000).toFixed(0)}M</strong><br />
                      <span className="text-gray-600">✓ 家財補償 最大{(data.personalBelongings / 1000000).toFixed(0)}百万円</span>
                    </li>
                    <li>
                      <strong>Provider: {data.provider}</strong><br />
                      <span className="text-gray-600">保険会社: {data.provider}</span>
                    </li>
                  </ul>
                  <SectionTagButtons
                    sectionKey="coverage"
                    tag={sectionTags.coverage || "pending"}
                    onChange={onSectionTagChange}
                  />
                </AccordionContent>
              </AccordionItem>

              {/* Optional Add-ons */}
              <AccordionItem value="addons">
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    (2) Optional Add-ons / オプション特約
                    <Badge variant="outline">Optional / 任意</Badge>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-3 list-disc list-inside">
                    <li>
                      <strong>{data.earthquakeAddOn ? '✓' : '○'} Earthquake (50% coverage during disasters)</strong><br />
                      <span className="text-gray-600">{data.earthquakeAddOn ? '✓' : '○'} 地震火災費用（災害時50%補償）</span>
                    </li>
                    <li>
                      <strong>Water damage coverage (check if needed for flood-prone areas)</strong><br />
                      <span className="text-gray-600">水災補償（河川氾濫エリアの場合は要確認）</span>
                    </li>
                    <li>
                      <strong>Premium: ¥{data.premium.toLocaleString()} for 2 years {data.earthquakeAddOn ? '(with earthquake)' : '(basic)'}</strong><br />
                      <span className="text-gray-600">保険料: 2年間 ¥{data.premium.toLocaleString()} {data.earthquakeAddOn ? '（地震特約付き）' : '（基本プラン）'}</span>
                    </li>
                  </ul>
                  <SectionTagButtons
                    sectionKey="addons"
                    tag={sectionTags.addons || "pending"}
                    onChange={onSectionTagChange}
                  />
                </AccordionContent>
              </AccordionItem>

              {/* How to Apply */}
              <AccordionItem value="application">
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    (3) How to Apply / 申込方法
                    <Badge variant="outline">Process / 手続き</Badge>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <ol className="space-y-3 list-decimal list-inside">
                    <li>
                      <strong>Open URL / QR → choose English via Chrome translate</strong><br />
                      <span className="text-gray-600">URLまたはQRコードから申込サイトへ → Chrome自動翻訳で英語表示</span>
                    </li>
                    <li>
                      <strong>Pay online (credit card recommended)</strong><br />
                      <span className="text-gray-600">オンライン決済（クレジットカード推奨）</span>
                    </li>
                    <li>
                      <strong>Copy two contract numbers into this app</strong><br />
                      <span className="text-gray-600">2つの契約番号をこのアプリに入力</span>
                    </li>
                    <li>
                      <strong>Forward confirmation e-mail to support@athearth.com</strong><br />
                      <span className="text-gray-600">確認メールをsupport@athearth.comに転送</span>
                    </li>
                  </ol>
                  <SectionTagButtons
                    sectionKey="application"
                    tag={sectionTags.application || "pending"}
                    onChange={onSectionTagChange}
                  />
                </AccordionContent>
              </AccordionItem>

              {/* Renewal & Refund */}
              <AccordionItem value="renewal">
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    4. Renewal & Refund / 更新・解約
                    <Badge variant="outline">Important / 重要</Badge>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-3 list-disc list-inside">
                    <li>
                      <strong>Renew every 2 years together with lease renewal</strong><br />
                      <span className="text-gray-600">賃貸契約更新時（2年毎）に保険も更新</span>
                    </li>
                    <li>
                      <strong>Mid-term cancellation ≈ no refund</strong><br />
                      <span className="text-gray-600">途中解約時の返金はほぼなし</span>
                    </li>
                    <li>
                      <strong>Company/corporate names are acceptable with personal liability clause</strong><br />
                      <span className="text-gray-600">法人名義も可（個人責任特約を付与）</span>
                    </li>
                  </ul>
                  <SectionTagButtons
                    sectionKey="renewal"
                    tag={sectionTags.renewal || "pending"}
                    onChange={onSectionTagChange}
                  />
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* Per-card section summary removed; consolidated in global Summary card */}

            {/* CTA Area */}
            <div className="mt-6 space-y-4">
              <div className="flex gap-3">
                <Button onClick={handlePreview} variant="outline" className="flex-1">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Preview Application Site / 申込サイトプレビュー
                </Button>
              </div>

              <div className="border border-emerald-200 bg-emerald-50 p-4 rounded-lg">
                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="fire-insurance-confirm"
                    checked={agreed}
                    onCheckedChange={(checked) => setAgreed(checked === true)}
                  />
                  <div className="flex-1">
                    <Label htmlFor="fire-insurance-confirm" className="text-sm font-medium text-emerald-800">
                      I understand fire insurance is required before key hand-over and will complete application
                    </Label>
                    <p className="text-xs text-emerald-700 mt-1">
                      鍵受け取り前に火災保険加入が必須であることを理解し、申込を完了します
                    </p>
                  </div>
                </div>
                <Button 
                  className="w-full mt-4" 
                  onClick={handleConfirm}
                  disabled={!agreed}
                >
                  Confirm Fire Insurance Requirement / 火災保険要件を確認
                </Button>
              </div>
            </div>
          </>
        )}

        {view === "admin" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold mb-4">Fire Insurance Editor</h3>
            
            {/* Provider */}
            <div>
              <Label htmlFor="provider" className="text-sm font-medium">
                Insurance Provider / 保険会社
              </Label>
              <EditableField
                field="provider"
                editComponent={
                  <Input
                    value={formData.provider}
                    onChange={(e) => updateField("provider", e.target.value)}
                    placeholder="e.g., Rakuten Home Support Lite"
                  />
                }
              >
                <span className="font-medium">{data.provider}</span>
              </EditableField>
            </div>

            {/* Contract Numbers */}
            <div>
              <Label className="text-sm font-medium">
                Contract Numbers / 契約番号
              </Label>
              <div className="grid grid-cols-2 gap-4">
                <EditableField
                  field="contractNoMain"
                  editComponent={
                    <Input
                      value={formData.contractNoMain}
                      onChange={(e) => updateField("contractNoMain", e.target.value)}
                      placeholder="Main contract number"
                    />
                  }
                >
                  <div>
                    <div className="text-xs text-gray-500">Main</div>
                    <span className="font-medium">{data.contractNoMain}</span>
                  </div>
                </EditableField>

                <EditableField
                  field="contractNoSub"
                  editComponent={
                    <Input
                      value={formData.contractNoSub}
                      onChange={(e) => updateField("contractNoSub", e.target.value)}
                      placeholder="Sub/QR number"
                    />
                  }
                >
                  <div>
                    <div className="text-xs text-gray-500">Sub/QR</div>
                    <span className="font-medium">{data.contractNoSub}</span>
                  </div>
                </EditableField>
              </div>
            </div>

            {/* Premium & Earthquake Add-on */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="premium" className="text-sm font-medium">
                  Premium (¥) / 保険料
                </Label>
                <EditableField
                  field="premium"
                  editComponent={
                    <Input
                      type="number"
                      min="15000"
                      max="30000"
                      value={formData.premium}
                      onChange={(e) => updateField("premium", parseInt(e.target.value) || 20000)}
                    />
                  }
                >
                  <span className="font-medium">¥{data.premium.toLocaleString()}</span>
                </EditableField>
              </div>

              <div>
                <Label htmlFor="earthquakeAddOn" className="text-sm font-medium">
                  Earthquake Add-on / 地震特約
                </Label>
                <EditableField
                  field="earthquakeAddOn"
                  editComponent={
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="earthquakeAddOn"
                        checked={formData.earthquakeAddOn}
                        onCheckedChange={(checked) => updateField("earthquakeAddOn", checked === true)}
                      />
                      <Label htmlFor="earthquakeAddOn">Include earthquake coverage</Label>
                    </div>
                  }
                >
                  <span className={`font-medium ${data.earthquakeAddOn ? 'text-green-600' : 'text-gray-600'}`}>
                    {data.earthquakeAddOn ? '✓ Included' : '○ Not included'}
                  </span>
                </EditableField>
              </div>
            </div>

            {/* Liability & Belongings */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="liability" className="text-sm font-medium">Liability (¥) / 個人賠償</Label>
                <EditableField
                  field="liability"
                  editComponent={
                    <Input
                      type="number"
                      min="1000000"
                      step="1000000"
                      value={formData.liability}
                      onChange={(e) => updateField("liability", parseInt(e.target.value) || 10000000)}
                    />
                  }
                >
                  <span className="font-medium">¥{data.liability.toLocaleString()}</span>
                </EditableField>
              </div>
              <div>
                <Label htmlFor="personalBelongings" className="text-sm font-medium">Belongings (¥) / 家財</Label>
                <EditableField
                  field="personalBelongings"
                  editComponent={
                    <Input
                      type="number"
                      min="0"
                      step="100000"
                      value={formData.personalBelongings}
                      onChange={(e) => updateField("personalBelongings", parseInt(e.target.value) || 1000000)}
                    />
                  }
                >
                  <span className="font-medium">¥{data.personalBelongings.toLocaleString()}</span>
                </EditableField>
              </div>
            </div>

            {/* Application URL */}
            <div>
              <Label htmlFor="url" className="text-sm font-medium">
                Application URL / 申込サイトURL
              </Label>
              <EditableField
                field="url"
                editComponent={
                  <Input
                    type="url"
                    value={formData.url}
                    onChange={(e) => updateField("url", e.target.value)}
                    placeholder="https://..."
                  />
                }
              >
                <a 
                  href={data.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline font-medium"
                >
                  {data.url}
                </a>
              </EditableField>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
} 