// types/routeOptimization.ts

/**
 * ルート最適化のパラメータ
 */
export interface RouteOptimizationParams {
  // 出発地点（緯度・経度）
  startLocation?: {
    lat: number
    lng: number
  }
  // 出発時間
  startTime?: string
  // 終了時間
  endTime?: string
  // 最大物件数
  maxProperties?: number
  // 戦略タイプ（複数選択可）
  strategyTypes?: string[]
  // 鍵取りを含むかどうか
  includeKeyPickup?: boolean
  // 優先エリア
  preferredAreas?: string[]
  // 選択された物件ID
  selectedPropertyIds?: string[]
}

/**
 * お気に入り物件情報
 */
export interface FavoriteProperty {
  id: string
  name: string
  address: string
  rent: number
  ad: number
  needsKey: boolean
  customerScore: number
  area: string
  imageUrl?: string
  isSelected?: boolean
}

/**
 * 物件情報
 */
export interface PropertyInfo {
  id: string
  name: string
  rent: number
  ad: number
  needsKey: boolean
  customerScore: number
  address?: string
}

/**
 * 移動情報
 */
export interface TravelInfo {
  from: string
  to: string
  duration: number // 分単位
  distance: number // メートル単位
  method: string // 電車、バス、徒歩など
  details?: string // 路線名など
  buffer: number // バッファ時間（分単位）
}

/**
 * ルートスケジュール
 */
export interface RouteSchedule {
  departureTime?: string
  keyPickupTime?: string
  keyPickupLocation?: string
  firstStationArrivalTime?: string
  firstStationName?: string
  firstPropertyArrivalTime?: string
  firstPropertyName?: string
  keyReturnTime?: string
  keyReturnLocation?: string
  secondPropertyArrivalTime?: string
  secondPropertyName?: string
  thirdPropertyArrivalTime?: string
  thirdPropertyName?: string
  returnTime?: string
  // 移動情報
  travels?: TravelInfo[]
  // 内覧時間（分単位）
  viewingDuration?: number
}

/**
 * ルートオプション
 */
export interface RouteOption {
  id: string
  strategyName: string
  rank?: number
  schedule: RouteSchedule
  googleMapsUrl: {
    outbound: string
    inbound: string
  }
  expectedRevenue: Record<string, number>
  totalScore: number
  scoreBreakdown: {
    base: number
    strategyBonus: number
    customerScoreAvg: number
    riskAdjustment: number
    noKeyBonus?: number // 鍵なし物件ボーナスを追加
  }
  properties: PropertyInfo[]
  recommendationReason: string
  risks: string[]
  alternativeRouteId?: string
  // 総移動時間（分単位）
  totalTravelTime?: number
  // 総内覧時間（分単位）
  totalViewingTime?: number
}
