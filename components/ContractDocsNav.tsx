"use client"

import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"

// 既存のIDに完全準拠（localStorage/比較ロジックへ影響させない）
export type DocTab =
  | "overview"
  | "invoice"
  | "lease"
  | "important"
  | "tokyo-rule"
  | "rent-guarantee"
  | "fire"

export function ContractDocsNav({
  active,
  onChange,
}: {
  active: DocTab
  onChange: (d: DocTab) => void
}) {
  // documentStatuses は親からは来ないため、localStorage を直接読む（SAFEモードの簡易同期）
  const [statuses, setStatuses] = useState<Record<string, any>>({})
  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const saved = localStorage.getItem("rental-documents") || localStorage.getItem("rental-document-statuses")
      if (saved) setStatuses(JSON.parse(saved))
    } catch {}
  }, [active])
  const items: { id: DocTab; en: string; jp: string; idx: number }[] = [
    { id: "overview",       en: "Overview",                 jp: "契約概要",             idx: 1 },
    { id: "invoice",        en: "Invoice",                  jp: "請求書",               idx: 2 },
    { id: "lease",          en: "Lease Agreement",          jp: "賃貸借契約書",         idx: 3 },
    { id: "important",      en: "Important Matters",        jp: "重要事項説明書",       idx: 4 },
    { id: "tokyo-rule",     en: "Tokyo Rule Sheet",         jp: "東京ルール説明書",     idx: 5 },
    { id: "rent-guarantee", en: "Rent Guarantee Agreement", jp: "家賃保証サービス契約書", idx: 6 },
    { id: "fire",           en: "Fire Insurance",           jp: "火災保険",             idx: 7 },
  ]

  return (
    <div className="flex items-center overflow-x-auto py-2 border-b border-gray-100">
      {items.map((item, idx) => {
        const isActive = active === item.id
        const isAgreed = (statuses?.[item.id]?.status || "") === "agreed"
        const base = isActive
          ? "bg-emerald-100 text-emerald-700"
          : isAgreed
          ? "bg-emerald-50 text-emerald-700"
          : "text-gray-600 hover:bg-gray-100"
        return (
          <>
            <Button
              key={item.id}
              variant={isActive ? "secondary" : "ghost"}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${base}`}
              onClick={() => onChange(item.id)}
            >
              <span className="leading-tight flex flex-col text-left">
                <span>{`${item.idx}. ${item.en}`}</span>
                <span className="text-xs text-gray-500">{`${item.idx}. ${item.jp}`}</span>
              </span>
            </Button>
            {idx < items.length - 1 && <div className="text-gray-400 px-2">&gt;</div>}
          </>
        )
      })}
    </div>
  )
}

