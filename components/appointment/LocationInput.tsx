"use client"

import { MapPin } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface LocationInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export default function LocationInput({ value, onChange, placeholder = "新高円寺駅 1番出口" }: LocationInputProps) {
  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2">
        <MapPin className="w-4 h-4" />
        Location
      </Label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full"
      />
    </div>
  )
} 