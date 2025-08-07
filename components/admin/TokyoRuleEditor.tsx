"use client"

import { useState } from "react"
import { Edit2, Save } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast } from "@/hooks/use-toast"
import type { TokyoRuleData } from "@/components/TokyoRuleCard"

export interface TokyoRuleEditorProps {
  data: TokyoRuleData
  view: "admin"
  status: "pending" | "agreed" | "signed"
  onSave: (diff: Partial<TokyoRuleData>) => Promise<void>
}

export default function TokyoRuleEditor({ 
  data, 
  status,
  onSave 
}: TokyoRuleEditorProps) {
  const [editingField, setEditingField] = useState<string | null>(null)
  const [formData, setFormData] = useState<TokyoRuleData>(data)
  const { toast } = useToast()

  const handleEdit = (field: string) => {
    setEditingField(field)
    setFormData(data)
  }

  const handleSave = async (field: string) => {
    const diff: Partial<TokyoRuleData> = {}
    
    // Only include changed fields in diff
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

  const EditableField = ({ 
    field, 
    children, 
    editComponent 
  }: { 
    field: string
    children: React.ReactNode
    editComponent: React.ReactNode 
  }) => (
    <div className="bg-amber-50 p-4 rounded-lg">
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
              onClick={() => handleSave(field)}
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
    <TooltipProvider>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Tokyo Rule Editor / 東京ルール編集</span>
            <Badge variant={status === "agreed" ? "default" : "secondary"}>
              {status === "agreed" ? "Configured / 設定済み" : "Pending / 未設定"}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Max Cleaning Fee */}
          <div>
            <Label htmlFor="maxCleaningFee" className="text-sm font-medium">
              Max Cleaning Fee (¥) / 最大清掃費
            </Label>
            <EditableField
              field="maxCleaningFee"
              editComponent={
                <Input
                  type="number"
                  min="0"
                  max="200000"
                  value={formData.maxCleaningFee}
                  onChange={(e) => updateField("maxCleaningFee", parseInt(e.target.value) || 0)}
                  className="w-48"
                />
              }
            >
              <div className="flex items-center gap-2">
                <span className="font-medium">¥{data.maxCleaningFee?.toLocaleString()}</span>
                <Tooltip>
                  <TooltipTrigger>
                    <span className="text-xs text-gray-500 cursor-help">ℹ️</span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Typically 0.5 months of rent<br/>通常は賃料の0.5か月分</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </EditableField>
          </div>

          {/* AC Cleaning Cycle */}
          <div>
            <Label htmlFor="acCleaningCycleMonths" className="text-sm font-medium">
              AC Cleaning Cycle (months) / エアコン清掃周期（か月）
            </Label>
            <EditableField
              field="acCleaningCycleMonths"
              editComponent={
                <Select 
                  value={formData.acCleaningCycleMonths.toString()}
                  onValueChange={(value) => updateField("acCleaningCycleMonths", parseInt(value) as 12 | 24 | 36)}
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
              <div className="flex items-center gap-2">
                <span className="font-medium">{data.acCleaningCycleMonths} months</span>
                <Tooltip>
                  <TooltipTrigger>
                    <span className="text-xs text-gray-500 cursor-help">ℹ️</span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Standard is 24 months<br/>標準は24か月</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </EditableField>
          </div>

          {/* Photo Deadline */}
          <div>
            <Label htmlFor="photoDeadlineDays" className="text-sm font-medium">
              Photo Deadline (days) / 写真提出期限（日）
            </Label>
            <EditableField
              field="photoDeadlineDays"
              editComponent={
                <Select 
                  value={formData.photoDeadlineDays.toString()}
                  onValueChange={(value) => updateField("photoDeadlineDays", parseInt(value) as 7 | 10 | 14)}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">7 days</SelectItem>
                    <SelectItem value="10">10 days</SelectItem>
                    <SelectItem value="14">14 days</SelectItem>
                  </SelectContent>
                </Select>
              }
            >
              <div className="flex items-center gap-2">
                <span className="font-medium">{data.photoDeadlineDays} days</span>
                <Tooltip>
                  <TooltipTrigger>
                    <span className="text-xs text-gray-500 cursor-help">ℹ️</span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>For move-in condition documentation<br/>入居時状況確認用</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </EditableField>
          </div>

          {/* Mediation Contact */}
          <div>
            <Label htmlFor="mediationContact" className="text-sm font-medium">
              Mediation Contact / 調停連絡先
            </Label>
            <EditableField
              field="mediationContact"
              editComponent={
                <Input
                  type="text"
                  value={formData.mediationContact}
                  onChange={(e) => updateField("mediationContact", e.target.value)}
                  placeholder="03-xxxx-xxxx / URL"
                  className="w-64"
                />
              }
            >
              <div className="flex items-center gap-2">
                <span className="font-medium">{data.mediationContact}</span>
                <Tooltip>
                  <TooltipTrigger>
                    <span className="text-xs text-gray-500 cursor-help">ℹ️</span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Tokyo ADR contact information<br/>東京ADR連絡先</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </EditableField>
          </div>

          {/* Special Notes */}
          <div>
            <Label htmlFor="specialNotes" className="text-sm font-medium">
              Special Notes / 特記事項
            </Label>
            <EditableField
              field="specialNotes"
              editComponent={
                <Textarea
                  value={formData.specialNotes}
                  onChange={(e) => updateField("specialNotes", e.target.value)}
                  placeholder="Additional notes and exceptions..."
                  className="min-h-[100px]"
                />
              }
            >
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">
                  {data.specialNotes || "No special notes"}
                </span>
                <Tooltip>
                  <TooltipTrigger>
                    <span className="text-xs text-gray-500 cursor-help">ℹ️</span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Markdown supported<br/>マークダウン対応</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </EditableField>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  )
} 