"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

export type MeetingType = "offline" | "online"

export type BringItemKey =
  | "pen"
  | "hanko"
  | "juminhyo"
  | "zairyuCopy"
  | "passportCopy"
  | "jpBankCashcard"
  | "other"

export interface BringItemOption {
  key: BringItemKey
  labelEN: string
  labelJP: string
}

export interface AppointmentData {
  type: MeetingType
  place: string
  timeWindowStart: string // HH:MM
  timeWindowEnd: string // HH:MM
  mapUrl?: string
  requiredItems: BringItemKey[]
  requiredItemsNote?: string
}

export const DEFAULT_ITEMS: BringItemOption[] = [
  { key: "pen",            labelEN: "Pen",                               labelJP: "ペン" },
  { key: "hanko",          labelEN: "Hanko (personal seal)",             labelJP: "印鑑（はんこ）" },
  { key: "juminhyo",       labelEN: "Original Certificate of Residence", labelJP: "住民票（原本）" },
  { key: "zairyuCopy",     labelEN: "Residence card (both sides copy)",  labelJP: "在留カード（両面コピー）" },
  { key: "passportCopy",   labelEN: "Passport (photo page copy)",        labelJP: "パスポート（顔写真ページのコピー）" },
  { key: "jpBankCashcard", labelEN: "Japanese bank cash card",           labelJP: "日本の銀行のキャッシュカード" },
  { key: "other",          labelEN: "Other (see notes)",                 labelJP: "その他（備考参照）" },
]

type AppointmentCardProps = {
  view: "tenant" | "admin"
  data: AppointmentData
  onSave: (diff: Partial<AppointmentData>) => void
}

export default function AppointmentCard({ view, data, onSave }: AppointmentCardProps) {
  const [draft, setDraft] = useState<AppointmentData>({
    type: data.type,
    place: data.place,
    timeWindowStart: data.timeWindowStart,
    timeWindowEnd: data.timeWindowEnd,
    mapUrl: data.mapUrl || "",
    requiredItems: data.requiredItems ?? [],
    requiredItemsNote: data.requiredItemsNote || "",
  })

  const itemsMap = useMemo(() => {
    const map: Record<BringItemKey, BringItemOption> = {
      pen: DEFAULT_ITEMS[0],
      hanko: DEFAULT_ITEMS[1],
      juminhyo: DEFAULT_ITEMS[2],
      zairyuCopy: DEFAULT_ITEMS[3],
      passportCopy: DEFAULT_ITEMS[4],
      jpBankCashcard: DEFAULT_ITEMS[5],
      other: DEFAULT_ITEMS[6],
    }
    return map
  }, [])

  const saveDiff = () => {
    const diff: Partial<AppointmentData> = {}
    if (draft.type !== data.type) diff.type = draft.type
    if (draft.place !== data.place) diff.place = draft.place
    if (draft.timeWindowStart !== data.timeWindowStart) diff.timeWindowStart = draft.timeWindowStart
    if (draft.timeWindowEnd !== data.timeWindowEnd) diff.timeWindowEnd = draft.timeWindowEnd
    if ((draft.mapUrl || "") !== (data.mapUrl || "")) diff.mapUrl = draft.mapUrl
    if ((draft.requiredItems ?? []).join(",") !== (data.requiredItems ?? []).join(",")) diff.requiredItems = draft.requiredItems
    if ((draft.requiredItemsNote || "") !== (data.requiredItemsNote || "")) diff.requiredItemsNote = draft.requiredItemsNote
    if (Object.keys(diff).length > 0) onSave(diff)
  }

  const toggleItem = (key: BringItemKey) => {
    setDraft(prev => {
      const set = new Set(prev.requiredItems)
      if (set.has(key)) {
        set.delete(key)
      } else {
        set.add(key)
      }
      return { ...prev, requiredItems: Array.from(set) }
    })
  }

  if (view === "tenant") {
    return (
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-lg">🎉 Appointment confirmed! / 予約が確定しました</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium">Type / 方式: {draft.type === "offline" ? "Offline hand-over / オフライン" : "Online signing / オンライン"}</p>
            {draft.type === "offline" ? (
              <p className="mt-1">Place / 場所: {draft.place} {draft.mapUrl ? (<a className="text-blue-600 underline ml-2" href={draft.mapUrl} target="_blank" rel="noopener noreferrer">View map</a>) : null}</p>
            ) : (
              <p className="mt-1">Meeting URL: {draft.mapUrl ? (<a className="text-blue-600 underline" href={draft.mapUrl} target="_blank" rel="noopener noreferrer">{draft.mapUrl}</a>) : "(not set)"}</p>
            )}
            <p className="mt-1">Time / 時間: {draft.timeWindowStart} – {draft.timeWindowEnd}</p>
          </div>

          <div>
            <p className="font-medium mb-2">What to bring / 持ち物</p>
            <ul className="list-disc ml-5 space-y-1">
              {(draft.requiredItems ?? []).map((k) => (
                <li key={k}>{itemsMap[k].labelEN} / {itemsMap[k].labelJP}</li>
              ))}
            </ul>
            {draft.requiredItemsNote && (
              <p className="text-sm text-gray-600 mt-2">Notes / 備考: {draft.requiredItemsNote}</p>
            )}
          </div>

          <p className="text-xs text-gray-500">
            EN: Bringing a hanko (personal seal) is recommended and helps avoid rework. If you cannot prepare one in time, we may proceed with your signature after confirming with the counterpart. We can help with copies on the day if needed.<br/>
            JP: 印鑑（はんこ）の持参を推奨します。印鑑がある方が確実で、やり直しのリスクが減ります。どうしても当日までに用意が難しい場合は、相手先と確認のうえサインで対応できる場合もあります。必要に応じてコピーのご案内は当日でも可能です。
          </p>
        </CardContent>
      </Card>
    )
  }

  // Admin view (editable)
  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="text-lg">Appointment (Admin) / 面談設定（管理）</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Meeting type */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Type / 方式</label>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" checked={draft.type === "offline"} onChange={() => setDraft({ ...draft, type: "offline" })} />
              <span>Offline hand-over / オフライン</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" checked={draft.type === "online"} onChange={() => setDraft({ ...draft, type: "online" })} />
              <span>Online signing / オンライン</span>
            </label>
          </div>
        </div>

        {/* Place & Map (offline) or Meeting URL (online) */}
        {draft.type === "offline" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Place / 場所</label>
              <Input value={draft.place} onChange={(e) => setDraft({ ...draft, place: e.target.value })} placeholder="新高円寺駅 1番出口" />
            </div>
            <div>
              <label className="text-sm font-medium">Map URL (optional)</label>
              <Input value={draft.mapUrl} onChange={(e) => setDraft({ ...draft, mapUrl: e.target.value })} placeholder="https://maps.google.com/..." />
            </div>
          </div>
        ) : (
          <div>
            <label className="text-sm font-medium">Meeting URL</label>
            <Input value={draft.mapUrl} onChange={(e) => setDraft({ ...draft, mapUrl: e.target.value })} placeholder="https://meet.google.com/nbi-rnxk-rgg" />
          </div>
        )}

        {/* Time window */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Start / 開始</label>
            <Input type="time" value={draft.timeWindowStart} onChange={(e) => setDraft({ ...draft, timeWindowStart: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">End / 終了</label>
            <Input type="time" value={draft.timeWindowEnd} onChange={(e) => setDraft({ ...draft, timeWindowEnd: e.target.value })} />
          </div>
        </div>

        {/* Required items */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Required Items / 持ち物</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DEFAULT_ITEMS.map(opt => (
              <label key={opt.key} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={(draft.requiredItems ?? []).includes(opt.key)}
                  onChange={() => toggleItem(opt.key)}
                />
                <span>{opt.labelEN} / {opt.labelJP}</span>
              </label>
            ))}
          </div>
          <div>
            <label className="text-sm font-medium">Notes / 備考</label>
            <Textarea rows={3} value={draft.requiredItemsNote} onChange={(e) => setDraft({ ...draft, requiredItemsNote: e.target.value })} />
          </div>
        </div>

        <div className="pt-2">
          <Button onClick={saveDiff} className="w-full">Save / 保存</Button>
        </div>
      </CardContent>
    </Card>
  )
}

