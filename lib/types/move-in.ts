export interface KeyHandoverData {
  method: "letterpack" | "pickup"
  pickupLocation: string
  pickupMapUrl: string
  windowStart: string   // "10:00"
  windowEnd: string     // "19:00"
  keyReceiptUrl: string
  checkSheetUrl: string
  status: "unchecked" | "agreed"
  // 表示専用（管理側が混乱しないように、契約時の住所を出す）
  deliveryAddress?: string // 読み取り専用（Overviewの現住所）
  // 任意：LetterPack 追跡番号（12桁英数字）
  letterpackTracking?: string
}

export interface ReviewGateData {
  reviewUrl: string
  starCount: number         // tenant が入力
  comment: string           // tenant が入力
  confirmedByAdmin: boolean // Admin が ON にすると UtilitiesCard が表示
  status: "unchecked" | "agreed"
}

export interface UtilitiesData {
  elecGasUrl: string
  waterUrl: string
  ispNote: string
  moverUrl: string
  status: "unchecked" | "agreed"
}

export type DocTag = "pending" | "reviewed" | "needAsk"

export interface DocumentStatus {
  id: string
  tag: DocTag
  status: "unchecked" | "agreed"
  uploadStatus?: "Not Uploaded" | "Pending" | "Completed"
  sendToTenant?: boolean
  internalNote?: string
  sectionTags?: Record<string, DocTag>
} 