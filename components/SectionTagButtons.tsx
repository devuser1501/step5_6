"use client"

import { Check, HelpCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DocTag } from "./DocumentCard"

export default function SectionTagButtons({
  sectionKey,
  tag = "pending",
  onChange,
}: {
  sectionKey: string
  tag: DocTag
  onChange: (sectionKey: string, newTag: DocTag) => void
}) {
  const def = {
    reviewed: { label: "OK / 確認", cls: "bg-emerald-500 text-white" },
    needAsk:  { label: "ASK / 質問", cls: "bg-amber-400 text-white" },
    pending:  { label: "待ち / 未確認",    cls: "bg-gray-300 text-gray-700" },
  }

  return (
    <div className="mt-3 pt-3 border-t border-gray-100 flex flex-col sm:flex-row gap-2 items-start">
      <Badge className={def[tag].cls}>{def[tag].label}</Badge>

      <div className="flex gap-2">
        <Button 
          size="sm"
          disabled={tag === "reviewed"}
          onClick={() => onChange(sectionKey, "reviewed")}
          className="flex items-center gap-1 hover:bg-emerald-500 hover:text-white"
        >
          <Check className="w-4 h-4" />
          OK
        </Button>

        <Button 
          size="sm" 
          variant="outline"
          disabled={tag === "needAsk"}
          onClick={() => onChange(sectionKey, "needAsk")}
          className="flex items-center gap-1 hover:bg-amber-400 hover:text-white"
        >
          <HelpCircle className="w-4 h-4" />
          ASK
        </Button>
      </div>
    </div>
  )
} 