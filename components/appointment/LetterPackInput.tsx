"use client"

import { useState } from "react"
import { Truck, Calendar } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

interface LetterPackInputProps {
  trackingNo: string
  etaDate: string
  onTrackingNoChange: (value: string) => void
  onEtaDateChange: (value: string) => void
}

export default function LetterPackInput({ 
  trackingNo, 
  etaDate, 
  onTrackingNoChange, 
  onEtaDateChange 
}: LetterPackInputProps) {
  const { toast } = useToast()
  const [trackingError, setTrackingError] = useState("")

  const validateTrackingNo = (value: string) => {
    const pattern = /^[A-Z0-9]{12}$/
    if (value && !pattern.test(value)) {
      setTrackingError("Tracking number must be 12 characters (A-Z, 0-9 only)")
      toast({
        title: "Invalid Tracking Number",
        description: "Must be 12 characters using A-Z and 0-9 only",
        variant: "destructive",
      })
      return false
    } else {
      setTrackingError("")
      return true
    }
  }

  const handleTrackingChange = (value: string) => {
    const upperValue = value.toUpperCase()
    onTrackingNoChange(upperValue)
    if (upperValue.length === 12) {
      validateTrackingNo(upperValue)
    } else if (upperValue.length > 0) {
      setTrackingError("")
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <Truck className="w-4 h-4" />
          Tracking Number
        </Label>
        <Input
          value={trackingNo}
          onChange={(e) => handleTrackingChange(e.target.value)}
          placeholder="ABCD1234EFGH"
          maxLength={12}
          className={`w-full ${trackingError ? 'border-red-500' : ''}`}
        />
        {trackingError && (
          <p className="text-sm text-red-500">{trackingError}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          ETA Date
        </Label>
        <Input
          type="date"
          value={etaDate}
          onChange={(e) => onEtaDateChange(e.target.value)}
          className="w-full"
        />
      </div>
    </div>
  )
} 