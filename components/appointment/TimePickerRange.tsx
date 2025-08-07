"use client"

import { Clock } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"

interface TimePickerRangeProps {
  startTime: string
  endTime: string
  onStartTimeChange: (time: string) => void
  onEndTimeChange: (time: string) => void
}

export default function TimePickerRange({ 
  startTime, 
  endTime, 
  onStartTimeChange, 
  onEndTimeChange 
}: TimePickerRangeProps) {
  // Generate time options from 10:00 to 19:00
  const timeOptions = []
  for (let hour = 10; hour <= 19; hour++) {
    for (let min = 0; min < 60; min += 30) {
      const timeStr = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`
      timeOptions.push(timeStr)
    }
  }

  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2">
        <Clock className="w-4 h-4" />
        Time Range
      </Label>
      <div className="flex items-center gap-2">
        <Select value={startTime} onValueChange={onStartTimeChange}>
          <SelectTrigger className="w-24">
            <SelectValue placeholder="10:00" />
          </SelectTrigger>
          <SelectContent>
            {timeOptions.map(time => (
              <SelectItem key={time} value={time}>{time}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-gray-500">-</span>
        <Select value={endTime} onValueChange={onEndTimeChange}>
          <SelectTrigger className="w-24">
            <SelectValue placeholder="19:00" />
          </SelectTrigger>
          <SelectContent>
            {timeOptions.map(time => (
              <SelectItem key={time} value={time}>{time}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
} 