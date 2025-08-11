"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"

export interface BankInfo {
  bankName: string
  branch: string
  accountType: "ordinary" | "checking"
  accountNumber: string
  beneficiary: string
}

export interface PaymentData {
  mgmtTotalDue: number
  mgmtBank: BankInfo
  athearthTotalDue: number
  athearthNote?: string
  athearthBank?: BankInfo
  // Optional breakdowns (非破壊・追加専用)
  mgmtItems?: { label: string; amount: number }[]
  athearthItems?: { label: string; amount: number }[]
  // Optional uploads per section（別々にアップロードできるように）
  mgmtDriveLink?: string
  mgmtUploadStatus?: "Not Uploaded" | "Pending" | "Completed"
  mgmtSendToTenant?: boolean
  mgmtInternalNote?: string
  athearthDriveLink?: string
  athearthUploadStatus?: "Not Uploaded" | "Pending" | "Completed"
  athearthSendToTenant?: boolean
  athearthInternalNote?: string
}

export function PaymentCard({ data, view, onSave }: {
  data: PaymentData
  view: "tenant" | "admin"
  onSave?: (diff: Partial<PaymentData>) => void
}) {
  const [draft, setDraft] = useState<PaymentData>({
    ...data,
    mgmtItems: data.mgmtItems || [],
    athearthItems: data.athearthItems || [],
    mgmtUploadStatus: data.mgmtUploadStatus || "Not Uploaded",
    athearthUploadStatus: data.athearthUploadStatus || "Not Uploaded",
    mgmtSendToTenant: data.mgmtSendToTenant || false,
    athearthSendToTenant: data.athearthSendToTenant || false,
  })
  const [adminSection, setAdminSection] = useState<"mgmt" | "athearth">("mgmt")

  const save = () => {
    if (!onSave) return
    const diff: Partial<PaymentData> = {}
    if (draft.mgmtTotalDue !== data.mgmtTotalDue) diff.mgmtTotalDue = draft.mgmtTotalDue
    if (JSON.stringify(draft.mgmtBank) !== JSON.stringify(data.mgmtBank)) diff.mgmtBank = draft.mgmtBank
    if (draft.athearthTotalDue !== data.athearthTotalDue) diff.athearthTotalDue = draft.athearthTotalDue
    if ((draft.athearthNote || "") !== (data.athearthNote || "")) diff.athearthNote = draft.athearthNote
    if (JSON.stringify(draft.athearthBank||null) !== JSON.stringify(data.athearthBank||null)) diff.athearthBank = draft.athearthBank
    if (JSON.stringify(draft.mgmtItems||[]) !== JSON.stringify(data.mgmtItems||[])) diff.mgmtItems = draft.mgmtItems
    if (JSON.stringify(draft.athearthItems||[]) !== JSON.stringify(data.athearthItems||[])) diff.athearthItems = draft.athearthItems
    // uploads
    if ((draft.mgmtDriveLink||"") !== (data.mgmtDriveLink||"")) diff.mgmtDriveLink = draft.mgmtDriveLink
    if ((draft.mgmtUploadStatus||"Not Uploaded") !== (data.mgmtUploadStatus||"Not Uploaded")) diff.mgmtUploadStatus = draft.mgmtUploadStatus
    if ((draft.mgmtSendToTenant||false) !== (data.mgmtSendToTenant||false)) diff.mgmtSendToTenant = draft.mgmtSendToTenant
    if ((draft.mgmtInternalNote||"") !== (data.mgmtInternalNote||"")) diff.mgmtInternalNote = draft.mgmtInternalNote
    if ((draft.athearthDriveLink||"") !== (data.athearthDriveLink||"")) diff.athearthDriveLink = draft.athearthDriveLink
    if ((draft.athearthUploadStatus||"Not Uploaded") !== (data.athearthUploadStatus||"Not Uploaded")) diff.athearthUploadStatus = draft.athearthUploadStatus
    if ((draft.athearthSendToTenant||false) !== (data.athearthSendToTenant||false)) diff.athearthSendToTenant = draft.athearthSendToTenant
    if ((draft.athearthInternalNote||"") !== (data.athearthInternalNote||"")) diff.athearthInternalNote = draft.athearthInternalNote
    if (Object.keys(diff).length > 0) onSave(diff)
  }

  const bankBlock = (
    title: string,
    total: number,
    bank: BankInfo,
    editable: boolean,
    bankKey: "mgmtBank" | "athearthBank",
    showTotal: boolean = true,
  ) => (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {showTotal && (
          <div>
            <div className="text-gray-700">Total Due: ¥{total.toLocaleString()}</div>
          </div>
        )}
        <div className="border rounded-lg p-3 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {editable ? (
              <>
                <Input value={bank.bankName} onChange={(e) => setDraft(prev => ({ ...prev, [bankKey]: { ...(prev as any)[bankKey], bankName: e.target.value } as BankInfo }))} placeholder="Bank Name" />
                <Input value={bank.branch} onChange={(e) => setDraft(prev => ({ ...prev, [bankKey]: { ...(prev as any)[bankKey], branch: e.target.value } as BankInfo }))} placeholder="Branch" />
                <Input value={bank.accountType} onChange={(e) => setDraft(prev => ({ ...prev, [bankKey]: { ...(prev as any)[bankKey], accountType: e.target.value as any } as BankInfo }))} placeholder="Account Type" />
                <Input value={bank.accountNumber} onChange={(e) => setDraft(prev => ({ ...prev, [bankKey]: { ...(prev as any)[bankKey], accountNumber: e.target.value } as BankInfo }))} placeholder="Account Number" />
                <Input value={bank.beneficiary} onChange={(e) => setDraft(prev => ({ ...prev, [bankKey]: { ...(prev as any)[bankKey], beneficiary: e.target.value } as BankInfo }))} placeholder="Beneficiary" />
              </>
            ) : (
              <>
                <div>Bank Name<br/><span className="text-gray-700">{bank.bankName}</span></div>
                <div>Branch<br/><span className="text-gray-700">{bank.branch}</span></div>
                <div>Account Type<br/><span className="text-gray-700">{bank.accountType}</span></div>
                <div>Account Number<br/><span className="text-gray-700">{bank.accountNumber}</span></div>
                <div>Beneficiary<br/><span className="text-gray-700">{bank.beneficiary}</span></div>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )

  const itemsEditor = (key: "mgmtItems" | "athearthItems") => {
    const items = (draft[key] || []) as { label: string; amount: number }[]
    const setItems = (next: { label: string; amount: number }[]) => setDraft(prev => ({ ...prev, [key]: next } as PaymentData))
    const total = items.reduce((s, it) => s + (Number(it.amount) || 0), 0)
    return (
      <div className="space-y-2">
        {items.map((it, idx) => (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2" key={idx}>
            <Input value={it.label} onChange={(e)=>{
              const cp=[...items]; cp[idx]={...cp[idx], label:e.target.value}; setItems(cp)
            }} placeholder="Item label" className="md:col-span-3" />
            <Input type="number" value={String(it.amount)} onChange={(e)=>{
              const cp=[...items]; cp[idx]={...cp[idx], amount: Number(e.target.value||0)}; setItems(cp)
            }} placeholder="Amount (¥)" className="md:col-span-2" />
          </div>
        ))}
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={()=> setItems([...(items||[]), { label: "", amount: 0 }])}>Add Item</Button>
          {items.length>0 && (
            <Button type="button" variant="outline" onClick={()=> setItems(items.slice(0,-1))}>Remove Last</Button>
          )}
        </div>
        <div className="text-sm text-gray-700">Subtotal: ¥{total.toLocaleString()}</div>
      </div>
    )
  }

  const uploadEditor = (prefix: "mgmt" | "athearth") => (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle>Attachments / 参照ファイル</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Input
            placeholder="Google Drive link..."
            value={(draft as any)[`${prefix}DriveLink`] || ""}
            onChange={(e)=> setDraft(prev => ({ ...prev, [`${prefix}DriveLink`]: e.target.value } as any))}
            className="flex-1"
          />
          <Button type="button" variant="outline">Attach</Button>
        </div>
        <div className="flex items-center gap-3">
          <Select
            value={(draft as any)[`${prefix}UploadStatus`] || "Not Uploaded"}
            onValueChange={(v)=> setDraft(prev => ({ ...prev, [`${prefix}UploadStatus`]: v } as any))}
          >
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Not Uploaded">Not Uploaded</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
            </SelectContent>
          </Select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={Boolean((draft as any)[`${prefix}SendToTenant`])} onChange={(e)=> setDraft(prev => ({ ...prev, [`${prefix}SendToTenant`]: e.target.checked } as any))} />
            <span>Send to Tenant</span>
          </label>
        </div>
        <Textarea
          placeholder="Internal note..."
          value={(draft as any)[`${prefix}InternalNote`] || ""}
          onChange={(e)=> setDraft(prev => ({ ...prev, [`${prefix}InternalNote`]: e.target.value } as any))}
          rows={3}
        />
      </CardContent>
    </Card>
  )

  const overallTotal = (draft.mgmtTotalDue||0) + (draft.athearthTotalDue||0)

  return (
    <div className="space-y-6">
      {view === "admin" && (
        <div className="flex gap-2">
          <Button variant={adminSection === "mgmt" ? "default" : "outline"} size="sm" onClick={() => setAdminSection("mgmt")}>Management Company / 管理会社</Button>
          <Button variant={adminSection === "athearth" ? "default" : "outline"} size="sm" onClick={() => setAdminSection("athearth")}>AtHearth / アットハース</Button>
        </div>
      )}

      {/* Management Company Section */}
      {(view === "admin" ? adminSection === "mgmt" : true) && (
        <div className="space-y-4">
          {view === "admin" && (
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Management Company Payment / 管理会社への支払い</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-gray-700 space-y-2">
                <p>管理会社から届いた請求書の金額・口座情報が上記テナント画面の表示と一致しているか確認してください。</p>
                <p>請求書PDFは以下の「参照ファイル」にアップロードしてください。内部メモ欄に確認者・確認日を残してください。</p>
              </CardContent>
            </Card>
          )}
          {view === "admin" && uploadEditor("mgmt")}
          {bankBlock(
            "Management-Company Payment",
            draft.mgmtTotalDue,
            draft.mgmtBank,
            view === "admin",
            "mgmtBank",
            false
          )}
          {view === "admin" && (
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Breakdown / 明細（管理会社）</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {itemsEditor("mgmtItems")}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div className="text-sm text-gray-700">Total Due (auto): ¥{(draft.mgmtItems||[]).reduce((s,i)=>s+(Number(i.amount)||0),0).toLocaleString()}</div>
                  <div>
                    <Button type="button" variant="outline" onClick={()=> setDraft(prev => ({ ...prev, mgmtTotalDue: (prev.mgmtItems||[]).reduce((s,i)=>s+(Number(i.amount)||0),0) }))}>Recalc / 再計算</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* AtHearth Section */}
      {(view === "admin" ? adminSection === "athearth" : true) && (
        <div className="space-y-4">
          {view === "admin" && (
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>AtHearth Fee / アットハース支払い</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-gray-700 space-y-2">
                <p>アットハース(株)への請求は、月額賃料（Rent）のみを対象に税込1.1倍（消費税10%）+ 事務手数料 ¥5,500 を加算して計上してください。</p>
                <p>詳細の根拠・社内ルールは社内資料を参照してください。</p>
              </CardContent>
            </Card>
          )}
          {view === "admin" && uploadEditor("athearth")}
          {bankBlock(
            "AtHearth Payment",
            draft.athearthTotalDue,
            (draft.athearthBank || { bankName: "", branch: "", accountType: "ordinary", accountNumber: "", beneficiary: "AtHearth Inc." }),
            view === "admin",
            "athearthBank",
            false
          )}
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle>Breakdown / 明細（アットハース）</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="text-gray-700">Total Due: ¥{draft.athearthTotalDue.toLocaleString()}</div>
              {view === "admin" && (
                <>
                  {itemsEditor("athearthItems")}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div className="text-sm text-gray-700">Total Due (auto): ¥{(draft.athearthItems||[]).reduce((s,i)=>s+(Number(i.amount)||0),0).toLocaleString()}</div>
                    <div>
                      <Button type="button" variant="outline" onClick={()=> setDraft(prev => ({ ...prev, athearthTotalDue: (prev.athearthItems||[]).reduce((s,i)=>s+(Number(i.amount)||0),0) }))}>Recalc / 再計算</Button>
                    </div>
                  </div>
                  <Textarea
                    placeholder="Internal note..."
                    value={draft.athearthNote || ""}
                    onChange={(e) => setDraft(prev => ({ ...prev, athearthNote: e.target.value }))}
                    rows={3}
                  />
                </>
              )}
              {view === "tenant" && draft.athearthNote && (
                <div className="text-gray-700">{draft.athearthNote}</div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Save & Overall Total */}
      {view === "admin" && (
        <div className="pt-2">
          <Button className="w-full" onClick={save}>Save Payment / 保存</Button>
        </div>
      )}
      {view === "tenant" && (
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Total Initial Payment / 初期費用 合計</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">¥ {overallTotal.toLocaleString()}</div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

