"use client"

import { useState } from "react"
import { Key, Edit2, Save, ExternalLink, MapPin } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import { KeyHandoverData } from "@/lib/types/move-in"
import SectionTagButtons from "@/components/SectionTagButtons"

export interface KeyHandoverCardProps {
  data: KeyHandoverData
  view: "tenant" | "admin"
  onAgree: () => void
  onSave?: (diff: Partial<KeyHandoverData>) => Promise<void>
  tag: "pending" | "reviewed" | "needAsk"
  onTagChange: (tag: "pending" | "reviewed" | "needAsk") => void
  onSectionTagChange?: (sectionKey: string, tag: "pending" | "reviewed" | "needAsk") => void
  sectionTags?: Record<string, "pending" | "reviewed" | "needAsk">
  registeredAddress?: string
  termStartJP?: string // Contract start date for LetterPack delivery
  readOnly: boolean // tenant = true, admin = false
}

// Drive Link Input Component
const DriveLinkInput = ({ 
  label, 
  value, 
  onChange, 
  className = "" 
}: { 
  label: string
  value: string
  onChange: (value: string) => void
  className?: string 
}) => {
  const isValidUrl = value.includes('drive.google.com') || value.includes('docs.google.com')
  
  return (
    <div className={`space-y-2 ${className}`}>
      <Label className="text-sm font-medium">{label}</Label>
      <div className="flex gap-2">
        <Input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://drive.google.com/..."
          className={!isValidUrl && value ? "border-red-300" : ""}
        />
        {isValidUrl && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(value, '_blank')}
            className="shrink-0"
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
        )}
      </div>
      {!isValidUrl && value && (
        <p className="text-sm text-red-600">Please enter a valid Google Drive link</p>
      )}
    </div>
  )
}

export default function KeyHandoverCard({ 
  data, 
  view, 
  onAgree,
  onSave,
  tag = "pending",
  onTagChange,
  onSectionTagChange = () => {},
  sectionTags = {},
  registeredAddress = "",
  termStartJP = "契約開始日",
  readOnly = false
}: KeyHandoverCardProps) {
  const [editingField, setEditingField] = useState<string | null>(null)
  const [formData, setFormData] = useState<KeyHandoverData>(data)
  const [agreed, setAgreed] = useState(false)
  const { toast } = useToast()

  const handleEdit = (field: string) => {
    setEditingField(field)
    setFormData(data)
  }

  const handleSave = async () => {
    if (!onSave) return
    
    try {
      const diff: Partial<KeyHandoverData> = {}
      Object.keys(formData).forEach(key => {
        const typedKey = key as keyof KeyHandoverData
        if (formData[typedKey] !== data[typedKey]) {
          (diff as any)[typedKey] = formData[typedKey]
        }
      })
      
      if (Object.keys(diff).length > 0) {
        await onSave(diff)
        toast({
          title: "Saved",
          description: "Key handover information updated successfully.",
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

  const updateField = (field: keyof KeyHandoverData, value: any) => {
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
            <Key className="h-5 w-5 text-yellow-600" />
            Key Handover / 鍵の受け渡し
          </span>
          <Badge variant={data.status === "agreed" ? "default" : "secondary"}>
            {data.status === "agreed" ? "Confirmed / 確認済み" : "Pending / 保留中"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {view === "tenant" && (
          <>
            {/* Method Display - Read Only (Fixed Display) */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-3">Key Handover Method (Confirmed) / 鍵受け渡し方法（確定）</h3>
              <div className="p-3 bg-white rounded border border-blue-200">
                {data.method === "letterpack" ? (
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📦</span>
                    <div>
                      <p className="font-medium text-blue-700">
                        LetterPack — delivered AM on contract start date. Tokyo 23 wards: same day; other areas: +1 day.
                      </p>
                      <p className="text-sm text-gray-600">
                        レターパックは契約開始日の午前にポスト投函。23区内は当日、それ以外は+1日。
                      </p>
                      {data.deliveryAddress && (
                        <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                          <span className="font-medium">Delivery Address: </span>{data.deliveryAddress}
                        </div>
                      )}
                      {data.letterpackTracking && (
                        <div className="mt-2 p-2 bg-green-50 rounded text-sm">
                          <span className="font-medium">Tracking Number: </span>{data.letterpackTracking}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🏢</span>
                    <div>
                      <p className="font-medium text-blue-700">Pick-up at {data.pickupLocation}（{data.windowStart}–{data.windowEnd}）</p>
                      {data.pickupMapUrl && (
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() => window.open(data.pickupMapUrl, '_blank')}
                          className="p-0 h-auto text-blue-600 mt-1"
                        >
                          View Map <ExternalLink className="h-3 w-3 ml-1" />
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Accordion type="multiple" className="w-full">
              {/* Damage Labels Guide */}
              <AccordionItem value="damage-guide">
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    Damage Labels Guide / キズ・ヘコミ表示ガイド
                    <Badge variant="outline">Important / 重要</Badge>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4">
                    <p className="text-gray-700">
                      Use these labels when filling out the damage check sheet:
                    </p>
                    <div className="border rounded-lg overflow-hidden">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left border-r">Japanese / 日本語</th>
                            <th className="px-4 py-2 text-left">English</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-t">
                            <td className="px-4 py-2 border-r font-medium">キズあり</td>
                            <td className="px-4 py-2">Scratch</td>
                          </tr>
                          <tr className="border-t">
                            <td className="px-4 py-2 border-r font-medium">ヘコミあり</td>
                            <td className="px-4 py-2">Dent</td>
                          </tr>
                          <tr className="border-t">
                            <td className="px-4 py-2 border-r font-medium">汚れあり</td>
                            <td className="px-4 py-2">Stain</td>
                          </tr>
                          <tr className="border-t">
                            <td className="px-4 py-2 border-r font-medium">問題なし</td>
                            <td className="px-4 py-2">No issue</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <p className="text-sm text-gray-600">
                      Fill out the check sheet carefully and submit it within 7 days of move-in.
                    </p>
                  </div>
                  <SectionTagButtons
                    sectionKey="damage-guide"
                    tag={sectionTags["damage-guide"] || "pending"}
                    onChange={onSectionTagChange}
                  />
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* CTA Area */}
            <div className="mt-6 space-y-4">
              {data.keyReceiptUrl && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => window.open(data.keyReceiptUrl, '_blank')}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Preview Key Receipt Form
                </Button>
              )}
              
              {data.checkSheetUrl && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => window.open(data.checkSheetUrl, '_blank')}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Preview Damage Check Sheet
                </Button>
              )}

              <SectionTagButtons
                sectionKey="handover"
                tag={tag}
                onChange={(_, newTag) => onTagChange(newTag)}
              />

              <div className="flex items-start gap-2 pt-2">
                <Checkbox
                  id="agree-handover"
                  checked={agreed}
                  onCheckedChange={(checked) => setAgreed(checked === true)}
                />
                <Label htmlFor="agree-handover" className="text-sm leading-5">
                  I understand the key handover process and damage check requirements.
                  <br />
                  <span className="text-gray-600">鍵の受け渡しプロセスと入居前チェックの要件を理解しました。</span>
                </Label>
              </div>

              <Button
                onClick={onAgree}
                disabled={!agreed}
                className="w-full"
              >
                Confirm Key Handover Process / 鍵受け渡し手続きを確認
              </Button>
            </div>
          </>
        )}

        {view === "admin" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold mb-4">Key Handover Settings</h3>
            
            {/* Method */}
            <div>
              <Label htmlFor="method" className="text-sm font-medium">
                Handover Method / 受け渡し方法
              </Label>
              <EditableField
                field="method"
                editComponent={
                  <Select 
                    value={formData.method}
                    onValueChange={(value: "letterpack" | "pickup") => updateField("method", value)}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="letterpack">LetterPack Express</SelectItem>
                      <SelectItem value="pickup">Office Pick-up</SelectItem>
                    </SelectContent>
                  </Select>
                }
              >
                <span className="font-medium">{data.method === "letterpack" ? "LetterPack Express" : "Office Pick-up"}</span>
              </EditableField>
            </div>

            {/* Delivery Address (LetterPack only) */}
            {formData.method === "letterpack" && (
              <div>
                <Label className="text-sm font-medium">
                  Delivery Address (read-only) / 配送先住所（変更不可）
                </Label>
                <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg">
                  <span className="font-medium text-gray-700">{registeredAddress || "住所が設定されていません"}</span>
                </div>
              </div>
            )}

            {/* LetterPack Tracking (LetterPack only) */}
            {formData.method === "letterpack" && (
              <div>
                <Label htmlFor="letterpackTracking" className="text-sm font-medium">
                  LetterPack Tracking Number / レターパック追跡番号（12桁英数字）
                </Label>
                <EditableField
                  field="letterpackTracking"
                  editComponent={
                    <div className="space-y-2">
                      <Input
                        value={formData.letterpackTracking || ""}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)
                          updateField("letterpackTracking", value)
                        }}
                        placeholder="12桁英数字"
                        className="w-48"
                        maxLength={12}
                      />
                      {formData.letterpackTracking && formData.letterpackTracking.length !== 12 && (
                        <p className="text-sm text-red-600">12桁の英数字で入力してください</p>
                      )}
                    </div>
                  }
                >
                  <span className="font-medium">{data.letterpackTracking || "未設定"}</span>
                </EditableField>
              </div>
            )}

            {/* Pickup Location (Pickup only) */}
            {formData.method === "pickup" && (
              <div>
                <Label htmlFor="pickupLocation" className="text-sm font-medium">
                  Pick-up Location / 受け取り場所 <span className="text-red-500">*</span>
                </Label>
                <EditableField
                  field="pickupLocation"
                  editComponent={
                    <Input
                      value={formData.pickupLocation}
                      onChange={(e) => updateField("pickupLocation", e.target.value)}
                      placeholder="Office address..."
                      className="w-full"
                      required
                    />
                  }
                >
                  <span className="font-medium">{data.pickupLocation}</span>
                </EditableField>
              </div>
            )}

            {/* Window Start (Pickup only) */}
            {formData.method === "pickup" && (
              <div>
                <Label htmlFor="windowStart" className="text-sm font-medium">
                  Available From / 受付開始時間 <span className="text-red-500">*</span>
                </Label>
                <EditableField
                  field="windowStart"
                  editComponent={
                    <Input
                      type="time"
                      value={formData.windowStart}
                      onChange={(e) => updateField("windowStart", e.target.value)}
                      className="w-32"
                      required
                    />
                  }
                >
                  <span className="font-medium">{data.windowStart}</span>
                </EditableField>
              </div>
            )}

            {/* Window End (Pickup only) */}
            {formData.method === "pickup" && (
              <div>
                <Label htmlFor="windowEnd" className="text-sm font-medium">
                  Available Until / 受付終了時間 <span className="text-red-500">*</span>
                </Label>
                <EditableField
                  field="windowEnd"
                  editComponent={
                    <Input
                      type="time"
                      value={formData.windowEnd}
                      onChange={(e) => updateField("windowEnd", e.target.value)}
                      className="w-32"
                      required
                    />
                  }
                >
                  <span className="font-medium">{data.windowEnd}</span>
                </EditableField>
              </div>
            )}

            {/* Pickup Map URL (Pickup only) */}
            {formData.method === "pickup" && (
              <div>
                <Label htmlFor="pickupMapUrl" className="text-sm font-medium">
                  Map URL / 地図URL <span className="text-red-500">*</span>
                </Label>
                <EditableField
                  field="pickupMapUrl"
                  editComponent={
                    <Input
                      type="url"
                      value={formData.pickupMapUrl}
                      onChange={(e) => updateField("pickupMapUrl", e.target.value)}
                      placeholder="https://maps.google.com/..."
                      className="w-full"
                      required
                    />
                  }
                >
                  <span className="font-medium break-all">{data.pickupMapUrl}</span>
                </EditableField>
              </div>
            )}

            {/* Key Receipt URL */}
            <DriveLinkInput
              label="Key Receipt Form URL / 鍵受領書URL"
              value={formData.keyReceiptUrl}
              onChange={(value) => updateField("keyReceiptUrl", value)}
            />

            {/* Check Sheet URL */}
            <DriveLinkInput
              label="Damage Check Sheet URL / 入居前チェックシートURL"
              value={formData.checkSheetUrl}
              onChange={(value) => updateField("checkSheetUrl", value)}
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
} 