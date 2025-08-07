"use client"

import { useState } from "react"
import { Edit2, Save, Building, User, Users, Phone } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { LEASE_I18N } from "@/lib/i18n/lease"

export interface OverviewData {
  property: {
    addressJP: string
    addressEN: string
    room: string
    sizeM2: number
    structure: string
  }
  owner: {
    name: string
    phone: string
    address: string
  }
  brokerage: {
    nameJP: string
    nameEN: string
    phone: string
    address: string
  }
  tenant: {
    name: string
    phone: string
    emergencyContact: string
  }
}

export interface OverviewCardProps {
  data: OverviewData
  view: "tenant" | "admin"
  onSaveOverview?: (updated: Partial<OverviewData>) => void
}

export default function OverviewCard({ data, view, onSaveOverview }: OverviewCardProps) {
  const [editingSection, setEditingSection] = useState<string | null>(null)
  const [tempData, setTempData] = useState<OverviewData>(data)

  const handleEdit = (section: string) => {
    if (view === "admin") {
      setEditingSection(section)
      setTempData(data)
    }
  }

  const handleSave = (section: string) => {
    if (onSaveOverview) {
      const diff: any = {}
      diff[section] = tempData[section as keyof OverviewData]
      onSaveOverview(diff)
    }
    setEditingSection(null)
  }

  const handleCancel = () => {
    setTempData(data)
    setEditingSection(null)
  }

  const updateTempData = (section: keyof OverviewData, field: string, value: string | number) => {
    setTempData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }))
  }

  const InfoBlock = ({ 
    icon: Icon, 
    title, 
    children, 
    sectionKey,
    editable = true 
  }: {
    icon: React.ElementType
    title: string
    children: React.ReactNode
    sectionKey: string
    editable?: boolean
  }) => (
    <Card className="relative">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Icon className="h-4 w-4" />
          {title}
        </CardTitle>
        {view === "admin" && editable && editingSection !== sectionKey && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEdit(sectionKey)}
            className="h-8 w-8 p-0"
          >
            <Edit2 className="h-3 w-3" />
          </Button>
        )}
        {editingSection === sectionKey && (
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCancel}
              className="h-8 px-2"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => handleSave(sectionKey)}
              className="h-8 px-2"
            >
              <Save className="h-3 w-3 mr-1" />
              {LEASE_I18N.common.save}
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-900">
          {LEASE_I18N.overview.title}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Property / 物件 */}
        <InfoBlock
          icon={Building}
          title={LEASE_I18N.overview.property}
          sectionKey="property"
        >
          {editingSection === "property" ? (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500">住所 (日本語)</label>
                <Input
                  value={tempData.property.addressJP}
                  onChange={(e) => updateTempData("property", "addressJP", e.target.value)}
                  className="text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">Address (English)</label>
                <Input
                  value={tempData.property.addressEN}
                  onChange={(e) => updateTempData("property", "addressEN", e.target.value)}
                  className="text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs text-gray-500">部屋番号</label>
                  <Input
                    value={tempData.property.room}
                    onChange={(e) => updateTempData("property", "room", e.target.value)}
                    className="text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500">面積 (㎡)</label>
                  <Input
                    type="number"
                    value={tempData.property.sizeM2}
                    onChange={(e) => updateTempData("property", "sizeM2", Number(e.target.value))}
                    className="text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500">構造</label>
                  <Input
                    value={tempData.property.structure}
                    onChange={(e) => updateTempData("property", "structure", e.target.value)}
                    className="text-sm"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2 text-sm">
              <p><strong>住所:</strong> {data.property.addressJP}</p>
              <p><strong>Address:</strong> {data.property.addressEN}</p>
              <div className="flex gap-4">
                <span><strong>部屋:</strong> {data.property.room}</span>
                <span><strong>面積:</strong> {data.property.sizeM2}㎡</span>
                <span><strong>構造:</strong> {data.property.structure}</span>
              </div>
            </div>
          )}
        </InfoBlock>

        {/* Owner / 貸主 */}
        <InfoBlock
          icon={User}
          title={LEASE_I18N.overview.owner}
          sectionKey="owner"
        >
          {editingSection === "owner" ? (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500">会社名 / 氏名</label>
                <Input
                  value={tempData.owner.name}
                  onChange={(e) => updateTempData("owner", "name", e.target.value)}
                  className="text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">電話番号</label>
                <Input
                  value={tempData.owner.phone}
                  onChange={(e) => updateTempData("owner", "phone", e.target.value)}
                  className="text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">住所</label>
                <Input
                  value={tempData.owner.address}
                  onChange={(e) => updateTempData("owner", "address", e.target.value)}
                  className="text-sm"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2 text-sm">
              <p><strong>Name:</strong> {data.owner.name}</p>
              <p><strong>Phone:</strong> {data.owner.phone}</p>
              <p><strong>Address:</strong> {data.owner.address}</p>
            </div>
          )}
        </InfoBlock>

        {/* Brokerage / 仲介 */}
        <InfoBlock
          icon={Users}
          title={LEASE_I18N.overview.brokerage}
          sectionKey="brokerage"
          editable={false}
        >
          <div className="space-y-2 text-sm">
            <p><strong>会社名:</strong> {data.brokerage.nameJP}</p>
            <p><strong>Company:</strong> {data.brokerage.nameEN}</p>
            <p><strong>Phone:</strong> {data.brokerage.phone}</p>
            <p><strong>Address:</strong> {data.brokerage.address}</p>
            <Badge variant="secondary" className="mt-2">
              仲介のみ / Brokerage Only
            </Badge>
          </div>
        </InfoBlock>

        {/* Tenant / 入居者 */}
        <InfoBlock
          icon={Phone}
          title={LEASE_I18N.overview.tenant}
          sectionKey="tenant"
        >
          {editingSection === "tenant" ? (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500">氏名</label>
                <Input
                  value={tempData.tenant.name}
                  onChange={(e) => updateTempData("tenant", "name", e.target.value)}
                  className="text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">電話番号</label>
                <Input
                  value={tempData.tenant.phone}
                  onChange={(e) => updateTempData("tenant", "phone", e.target.value)}
                  className="text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">緊急連絡先</label>
                <Input
                  value={tempData.tenant.emergencyContact}
                  onChange={(e) => updateTempData("tenant", "emergencyContact", e.target.value)}
                  className="text-sm"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2 text-sm">
              <p><strong>Name:</strong> {data.tenant.name}</p>
              <p><strong>Phone:</strong> {data.tenant.phone}</p>
              <p><strong>Emergency:</strong> {data.tenant.emergencyContact}</p>
            </div>
          )}
        </InfoBlock>
      </div>
    </div>
  )
} 