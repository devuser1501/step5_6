"use client"

import { Check, Eye, HelpCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

// Types
export type DocTag = "pending" | "reviewed" | "needAsk"

export interface DocumentCardProps {
  document: {
    id: string
    title: string
    titleJp: string
    summary: string[]
    keyPoints: string
  }
  status: {
    tag: DocTag
    status?: "unchecked" | "agreed"
  }
  onTagChange: (docId: string, tag: DocTag) => void
  onPreview: () => void
}

export default function DocumentCard({
  document,
  status,
  onTagChange,
  onPreview,
}: DocumentCardProps) {
  const tagDef = {
    reviewed: { label: "Reviewed / 確認済み", cls: "bg-emerald-500 text-white" },
    needAsk:  { label: "Need Help / 当日質問", cls: "bg-amber-400 text-white" },
    pending:  { label: "Pending / 未確認",    cls: "bg-gray-300 text-gray-700" }
  }
  const badge = tagDef[status.tag];

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{document.title}</CardTitle>
            <p className="text-sm text-gray-600 mt-1">{document.titleJp}</p>
          </div>
          <Badge className={badge.cls}>{badge.label}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Key Points:</p>
          <p className="text-sm text-gray-600 italic">{document.keyPoints}</p>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Summary:</p>
          <ul className="space-y-1">
            {document.summary.map((item, index) => (
              <li key={index} className="text-sm text-gray-600 flex items-start">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-2 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex space-x-3 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onPreview}
            className="flex items-center space-x-2 bg-transparent"
          >
            <Eye className="w-4 h-4" />
            <span>Preview PDF</span>
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <Button
            size="sm"
            disabled={status.tag === "reviewed"}
            onClick={() => onTagChange(document.id, "reviewed")}
            className="flex items-center gap-1"
          >
            <Check className="w-4 h-4" />
            Mark as Reviewed
          </Button>

          <Button
            size="sm"
            variant="outline"
            disabled={status.tag === "needAsk"}
            onClick={() => onTagChange(document.id, "needAsk")}
            className="flex items-center gap-1"
          >
            <HelpCircle className="w-4 h-4" />
            Need to Ask
          </Button>
        </div>
      </CardContent>
    </Card>
  )
} 