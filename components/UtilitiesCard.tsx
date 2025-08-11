"use client"

import { useState } from "react"
import { Zap, Edit2, Save, ExternalLink, Wifi, Truck, Clock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import { UtilitiesData } from "@/lib/types/move-in"
import SectionTagButtons from "@/components/SectionTagButtons"

export interface UtilitiesCardProps {
  data: UtilitiesData
  view: "tenant" | "admin"
  onAgree: () => void
  onSave?: (diff: Partial<UtilitiesData>) => Promise<void>
  tag: "pending" | "reviewed" | "needAsk"
  onTagChange: (tag: "pending" | "reviewed" | "needAsk") => void
  onSectionTagChange?: (sectionKey: string, tag: "pending" | "reviewed" | "needAsk") => void
  sectionTags?: Record<string, "pending" | "reviewed" | "needAsk">
  locked?: boolean
}

export default function UtilitiesCard({ 
  data, 
  view, 
  onAgree,
  onSave,
  tag = "pending",
  onTagChange,
  onSectionTagChange = () => {},
  sectionTags = {},
  locked = false
}: UtilitiesCardProps) {
  const [editingField, setEditingField] = useState<string | null>(null)
  const [formData, setFormData] = useState<UtilitiesData>(data)
  const [agreed, setAgreed] = useState(false)
  const { toast } = useToast()

  const handleEdit = (field: string) => {
    setEditingField(field)
    setFormData(data)
  }

  const handleSave = async () => {
    if (!onSave) return
    
    try {
      const diff: Partial<UtilitiesData> = {}
      Object.keys(formData).forEach(key => {
        const typedKey = key as keyof UtilitiesData
        if (formData[typedKey] !== data[typedKey]) {
          (diff as any)[typedKey] = formData[typedKey]
        }
      })
      
      if (Object.keys(diff).length > 0) {
        await onSave(diff)
        toast({
          title: "Saved",
          description: "Utilities information updated successfully.",
        })
      }
      setEditingField(null)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save changes.",
        variant: "destructive",
      })
    }
  }

  const handleCancel = () => {
    setFormData(data)
    setEditingField(null)
  }

  const updateField = (field: keyof UtilitiesData, value: any) => {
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

  // Early return for locked state
  if (locked && view === "tenant") {
    return (
      <div className="border p-6 text-center rounded-xl">
        <Clock className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <p className="font-medium text-lg mb-2">Utilities Setup Locked</p>
        <p className="text-sm text-gray-500">
          完了した Google レビューを管理側が承認すると表示されます。
        </p>
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-blue-600" />
            Utilities Setup / ライフライン設定案内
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
            <Alert className="mb-6 border-purple-200 bg-purple-50">
              <Zap className="h-4 w-4 text-purple-600" />
              <AlertDescription className="text-purple-800">
                <strong>Set up essential utilities for your new home. Support is available for each step.</strong><br/>
                <span className="text-purple-700">新居に必要なライフラインの設定を行います。各ステップでサポートをご利用いただけます。</span>
              </AlertDescription>
            </Alert>

            <Accordion type="multiple" className="w-full">
              {/* Gas & Electricity */}
              <AccordionItem value="elec-gas">
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-orange-500" />
                    Gas & Electricity / ガス・電気
                    <Badge variant="outline">Essential / 必須</Badge>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                      <h4 className="font-semibold text-orange-800 mb-2">Tokyo Gas & TEPCO Setup</h4>
                      <ul className="list-disc list-inside space-y-1 text-sm text-orange-700">
                        <li>Gas: Tokyo Gas online application required</li>
                        <li>Electricity: TEPCO or alternative provider options</li>
                        <li>Both services can be activated on move-in day</li>
                        <li>Bring ID and bank details for setup</li>
                      </ul>
                    </div>
                    
                    {data.elecGasUrl && (
                      <div className="p-3 bg-white border rounded text-sm text-gray-700">
                        <div className="font-medium mb-1">Apply online / オンライン申込</div>
                        <div className="text-xs text-gray-600 mb-2">以下URLをブラウザで開き、ご自身で申込を完了してください。</div>
                        <a href={data.elecGasUrl} target="_blank" rel="noreferrer" className="text-blue-600 underline break-all">{data.elecGasUrl}</a>
                      </div>
                    )}
                  </div>
                  <SectionTagButtons
                    sectionKey="elec-gas"
                    tag={sectionTags["elec-gas"] || "pending"}
                    onChange={onSectionTagChange}
                  />
                </AccordionContent>
              </AccordionItem>

              {/* Water */}
              <AccordionItem value="water">
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    💧 Water / 水道
                    <Badge variant="outline">Included / 込み</Badge>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h4 className="font-semibold text-blue-800 mb-2">Water Service Information</h4>
                      <ul className="list-disc list-inside space-y-1 text-sm text-blue-700">
                        <li>Water service is included in your management fee</li>
                        <li>No separate application required</li>
                        <li>Service will be active on move-in day</li>
                        <li>Report any issues to property management</li>
                      </ul>
                    </div>
                    
                    {data.waterUrl && (
                      <div className="p-3 bg-white border rounded text-sm text-gray-700">
                        <div className="font-medium mb-1">Check details / 詳細確認</div>
                        <a href={data.waterUrl} target="_blank" rel="noreferrer" className="text-blue-600 underline break-all">{data.waterUrl}</a>
                      </div>
                    )}
                  </div>
                  <SectionTagButtons
                    sectionKey="water"
                    tag={sectionTags["water"] || "pending"}
                    onChange={onSectionTagChange}
                  />
                </AccordionContent>
              </AccordionItem>

              {/* Internet */}
              <AccordionItem value="internet">
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    <Wifi className="h-4 w-4 text-green-500" />
                    Internet / インターネット
                    <Badge variant="outline">Options / 選択</Badge>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <h4 className="font-semibold text-green-800 mb-2">Internet Provider Options</h4>
                      <ul className="list-disc list-inside space-y-1 text-sm text-green-700">
                        <li>NTT Flets: Most reliable, fiber optic</li>
                        <li>SoftBank Hikari: Competitive pricing</li>
                        <li>au Hikari: Mobile bundle discounts</li>
                        <li>Installation typically takes 2-3 weeks</li>
                      </ul>
                    </div>
                    
                    {data.ispNote && (
                      <div className="p-3 bg-gray-50 border rounded">
                        <p className="text-sm text-gray-700">{data.ispNote}</p>
                      </div>
                    )}
                  </div>
                  <SectionTagButtons
                    sectionKey="internet"
                    tag={sectionTags["internet"] || "pending"}
                    onChange={onSectionTagChange}
                  />
                </AccordionContent>
              </AccordionItem>

              {/* Moving Services */}
              <AccordionItem value="moving">
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-purple-500" />
                    Moving Services / 引っ越しサービス
                    <Badge variant="outline">Optional / 任意</Badge>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                      <h4 className="font-semibold text-purple-800 mb-2">Professional Moving Services</h4>
                      <ul className="list-disc list-inside space-y-1 text-sm text-purple-700">
                        <li>Sakai Moving Service: Reliable and affordable</li>
                        <li>Art Corporation: Premium white-glove service</li>
                        <li>Yamato Transport: Small moves and single items</li>
                        <li>Book 2 weeks in advance for best rates</li>
                      </ul>
                    </div>
                    
                    {data.moverUrl && (
                      <div className="p-3 bg-white border rounded text-sm text-gray-700">
                        <div className="font-medium mb-1">Book online / オンライン予約</div>
                        <a href={data.moverUrl} target="_blank" rel="noreferrer" className="text-blue-600 underline break-all">{data.moverUrl}</a>
                      </div>
                    )}
                  </div>
                  <SectionTagButtons
                    sectionKey="moving"
                    tag={sectionTags["moving"] || "pending"}
                    onChange={onSectionTagChange}
                  />
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* CTA Area */}
            <div className="mt-6 space-y-4">
              <SectionTagButtons
                sectionKey="utilities"
                tag={tag}
                onChange={(_, newTag) => onTagChange(newTag)}
              />

              <div className="flex items-start gap-2 pt-2">
                <Checkbox
                  id="agree-utilities"
                  checked={agreed}
                  onCheckedChange={(checked) => setAgreed(checked === true)}
                />
                <Label htmlFor="agree-utilities" className="text-sm leading-5">
                  I understand the utilities setup process and available support options.
                  <br />
                  <span className="text-gray-600">ライフライン設定の流れとサポート内容を理解しました。</span>
                </Label>
              </div>

              <Button
                onClick={onAgree}
                disabled={!agreed}
                className="w-full"
              >
                Confirm Utilities Information / ライフライン情報を確認
              </Button>
            </div>
          </>
        )}

        {view === "admin" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold mb-4">Utilities Setup Settings</h3>
            
            {/* Electricity & Gas URL */}
            <div>
              <Label htmlFor="elecGasUrl" className="text-sm font-medium">
                Electricity & Gas Application URL / 電気・ガス申込URL
              </Label>
              <EditableField
                field="elecGasUrl"
                editComponent={
                  <Input
                    type="url"
                    value={formData.elecGasUrl}
                    onChange={(e) => updateField("elecGasUrl", e.target.value)}
                    placeholder="https://..."
                    className="w-full"
                  />
                }
              >
                <span className="font-medium break-all">{data.elecGasUrl}</span>
              </EditableField>
            </div>

            {/* Water URL */}
            <div>
              <Label htmlFor="waterUrl" className="text-sm font-medium">
                Water Information URL / 水道情報URL
              </Label>
              <EditableField
                field="waterUrl"
                editComponent={
                  <Input
                    type="url"
                    value={formData.waterUrl}
                    onChange={(e) => updateField("waterUrl", e.target.value)}
                    placeholder="https://..."
                    className="w-full"
                  />
                }
              >
                <span className="font-medium break-all">{data.waterUrl}</span>
              </EditableField>
            </div>

            {/* ISP Note */}
            <div>
              <Label htmlFor="ispNote" className="text-sm font-medium">
                Internet Provider Note / インターネット特記事項
              </Label>
              <EditableField
                field="ispNote"
                editComponent={
                  <Textarea
                    value={formData.ispNote}
                    onChange={(e) => updateField("ispNote", e.target.value)}
                    placeholder="Special notes about internet setup..."
                    className="w-full"
                    rows={3}
                  />
                }
              >
                <span className="font-medium">{data.ispNote || "No special notes"}</span>
              </EditableField>
            </div>

            {/* Mover URL */}
            <div>
              <Label htmlFor="moverUrl" className="text-sm font-medium">
                Moving Services URL / 引っ越しサービスURL
              </Label>
              <EditableField
                field="moverUrl"
                editComponent={
                  <Input
                    type="url"
                    value={formData.moverUrl}
                    onChange={(e) => updateField("moverUrl", e.target.value)}
                    placeholder="https://..."
                    className="w-full"
                  />
                }
              >
                <span className="font-medium break-all">{data.moverUrl}</span>
              </EditableField>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
} 