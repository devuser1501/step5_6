// lib/services/routeOptimizerService.ts
import type { RouteOption, RouteOptimizationParams, FavoriteProperty } from "@/types/routeOptimization"

// お気に入り物件のダミーデータ
export const favoriteProperties: FavoriteProperty[] = [
  {
    id: "p1",
    name: "恵比寿ガーデンプレイス",
    address: "東京都渋谷区恵比寿4-20",
    rent: 180000,
    ad: 270000,
    needsKey: true,
    customerScore: 10,
    area: "恵比寿",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p2",
    name: "レガシア御茶ノ水",
    address: "東京都千代田区神田駿河台2-1",
    rent: 220000,
    ad: 220000,
    needsKey: false,
    customerScore: 9,
    area: "御茶ノ水",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p3",
    name: "三井の森ガーデン",
    address: "東京都港区赤坂9-7",
    rent: 210000,
    ad: 210000,
    needsKey: false,
    customerScore: 9,
    area: "赤坂",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p4",
    name: "パークアクシス渋谷",
    address: "東京都渋谷区宇田川町20-17",
    rent: 190000,
    ad: 190000,
    needsKey: true,
    customerScore: 9,
    area: "渋谷",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p5",
    name: "芝浦アイランド",
    address: "東京都港区芝浦4-20-4",
    rent: 200000,
    ad: 200000,
    needsKey: false,
    customerScore: 9,
    area: "芝浦",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p6",
    name: "パークコート麻布十番",
    address: "東京都港区麻布十番1-5-2",
    rent: 250000,
    ad: 250000,
    needsKey: true,
    customerScore: 9,
    area: "麻布十番",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p7",
    name: "ザ・タワー六本木",
    address: "東京都港区六本木6-12-3",
    rent: 280000,
    ad: 280000,
    needsKey: true,
    customerScore: 8,
    area: "六本木",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p8",
    name: "パークマンション代々木",
    address: "東京都渋谷区代々木1-38-5",
    rent: 170000,
    ad: 170000,
    needsKey: false,
    customerScore: 8,
    area: "代々木",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p9",
    name: "グランドメゾン白金",
    address: "東京都港区白金1-8-21",
    rent: 230000,
    ad: 230000,
    needsKey: false,
    customerScore: 8,
    area: "白金",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p10",
    name: "アークヒルズ仙石山",
    address: "東京都港区赤坂1-12-32",
    rent: 260000,
    ad: 260000,
    needsKey: true,
    customerScore: 8,
    area: "赤坂",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p11",
    name: "パークタワー晴海",
    address: "東京都中央区晴海2-5-6",
    rent: 240000,
    ad: 240000,
    needsKey: false,
    customerScore: 8,
    area: "晴海",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p12",
    name: "シティタワー品川",
    address: "東京都港区港南2-3-13",
    rent: 220000,
    ad: 220000,
    needsKey: false,
    customerScore: 8,
    area: "品川",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p13",
    name: "ザ・パークハウス新宿",
    address: "東京都新宿区西新宿6-20-7",
    rent: 210000,
    ad: 210000,
    needsKey: true,
    customerScore: 8,
    area: "新宿",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p14",
    name: "グランドヒルズ目黒",
    address: "東京都目黒区下目黒1-8-1",
    rent: 190000,
    ad: 190000,
    needsKey: false,
    customerScore: 8,
    area: "目黒",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p15",
    name: "パークホームズ三田",
    address: "東京都港区三田3-4-10",
    rent: 200000,
    ad: 200000,
    needsKey: false,
    customerScore: 8,
    area: "三田",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p16",
    name: "ザ・レジデンス四谷",
    address: "東京都新宿区四谷4-28",
    rent: 180000,
    ad: 180000,
    needsKey: true,
    customerScore: 7,
    area: "四谷",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p17",
    name: "パークシティ中野",
    address: "東京都中野区中野3-34-21",
    rent: 170000,
    ad: 170000,
    needsKey: false,
    customerScore: 7,
    area: "中野",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p18",
    name: "グランスイート麹町",
    address: "東京都千代田区麹町4-5-22",
    rent: 230000,
    ad: 230000,
    needsKey: true,
    customerScore: 7,
    area: "麹町",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p19",
    name: "ザ・コート神宮前",
    address: "東京都渋谷区神宮前6-25-14",
    rent: 250000,
    ad: 250000,
    needsKey: false,
    customerScore: 7,
    area: "神宮前",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
  {
    id: "p20",
    name: "パークハウス月島",
    address: "東京都中央区月島1-6-5",
    rent: 190000,
    ad: 190000,
    needsKey: true,
    customerScore: 7,
    area: "月島",
    imageUrl: "/placeholder.svg?height=100&width=150",
  },
]

// 最後に選択された物件IDを保存するためのキャッシュ
let lastSelectedPropertyIds: string[] = []
let lastGeneratedRoutes: RouteOption[] = []

/**
 * ルート最適化サービス
 * 実際の開発では、APIクライアントを使用してデータを取得する
 */
export class RouteOptimizerService {
  /**
   * お気に入り物件を取得する
   * @returns お気に入り物件の配列
   */
  async getFavoriteProperties(): Promise<FavoriteProperty[]> {
    // 実際の開発では、APIからデータを取得する
    // ここではダミーデータを返す

    // APIリクエストをシミュレートするための遅延
    await new Promise((resolve) => setTimeout(resolve, 500))

    return favoriteProperties
  }

  /**
   * 最適なルートを取得する
   * @param params ルート最適化パラメータ
   * @returns 最適化されたルートの配列と総パターン数
   */
  async getOptimizedRoutes(params: RouteOptimizationParams): Promise<{ routes: RouteOption[]; totalPatterns: number }> {
    // 実際の開発では、APIからデータを取得する
    console.log("Route optimization params:", params)

    // APIリクエストをシミュレートするための遅延
    await new Promise((resolve) => setTimeout(resolve, 1500))

    // 選択された物件IDがある場合、それに基づいてルートを生成
    if (!params.selectedPropertyIds || params.selectedPropertyIds.length < 3) {
      return { routes: [], totalPatterns: 0 }
    }

    // 選択された物件IDを保存（getRouteById で使用するため）
    lastSelectedPropertyIds = [...params.selectedPropertyIds]

    // 選択された物件を取得
    const selectedProperties = favoriteProperties.filter((p) => params.selectedPropertyIds?.includes(p.id))

    // 選択された物件が3件未満の場合は空の結果を返す
    if (selectedProperties.length < 3) {
      return { routes: [], totalPatterns: 0 }
    }

    // 鍵取りを含むかどうかのフラグを確認
    const includeKeyPickup = params.includeKeyPickup !== false

    // 鍵取りを含まない場合は、鍵なし物件のみをフィルタリング
    const filteredProperties = includeKeyPickup ? selectedProperties : selectedProperties.filter((p) => !p.needsKey)

    // フィルタリング後の物件が3件未満の場合は空の結果を返す
    if (filteredProperties.length < 3) {
      return { routes: [], totalPatterns: 0 }
    }

    // 選択された物件からルートを生成
    const generatedRoutes: RouteOption[] = []

    // 1. ハイリスク・ハイリターン型（売上重視）
    const highRiskRoutes = this.generateStrategyRoutes(
      filteredProperties,
      "ハイリスク・ハイリターン型",
      params.startTime || "16:00",
      (props) => {
        // 売上の高い順にソート、ただし鍵なし物件にボーナス
        return [...props].sort((a, b) => {
          const aRevenue = a.rent + a.ad + (a.needsKey ? 0 : 50000) // 鍵なし物件に売上ボーナス
          const bRevenue = b.rent + b.ad + (b.needsKey ? 0 : 50000)
          return bRevenue - aRevenue
        })
      },
      false, // 鍵あり物件を優先しない
    )

    // 2. バランス型（スコア、売上、鍵なしのバランス重視）
    const balancedRoutes = this.generateStrategyRoutes(
      filteredProperties,
      "バランス型",
      params.startTime || "16:00",
      (props) => {
        // 総合評価でソート（スコア優先、次に売上、鍵なしは加点）
        return [...props].sort((a, b) => {
          // まずスコアで比較
          if (a.customerScore !== b.customerScore) {
            return b.customerScore - a.customerScore
          }
          // スコアが同じなら売上で比較（鍵なしボーナス込み）
          const aRevenue = a.rent + a.ad + (a.needsKey ? 0 : 30000)
          const bRevenue = b.rent + b.ad + (b.needsKey ? 0 : 30000)
          return bRevenue - aRevenue
        })
      },
      false,
    )

    // 3. 時間重視安全型（鍵なし物件優先、時間効率重視）
    const timeSavingRoutes = this.generateStrategyRoutes(
      filteredProperties,
      "時間重視安全型",
      params.startTime || "16:00",
      (props) => {
        // 鍵なし物件を最優先し、その中でスコアの高い順にソート
        return [...props].sort((a, b) => {
          if (a.needsKey !== b.needsKey) return a.needsKey ? 1 : -1
          return b.customerScore - a.customerScore
        })
      },
      false, // 鍵なし物件を優先
    )

    // すべてのルートを結合 - ハイリスク型を先頭に、時間重視型を最後に
    generatedRoutes.push(...highRiskRoutes, ...balancedRoutes, ...timeSavingRoutes)

    // 生成されたルートをキャッシュに保存
    lastGeneratedRoutes = [...generatedRoutes]

    // 総パターン数を計算
    const totalPatterns = Math.min(107, Math.pow(filteredProperties.length, 2))

    return {
      routes: generatedRoutes,
      totalPatterns,
    }
  }

  /**
   * 戦略タイプごとのルートを生成する
   */
  private generateStrategyRoutes(
    properties: FavoriteProperty[],
    strategyName: string,
    startTime: string,
    sortFunction: (props: FavoriteProperty[]) => FavoriteProperty[],
    preferKeyProperties: boolean,
  ): RouteOption[] {
    const routes: RouteOption[] = []
    const sortedProperties = sortFunction(properties)

    // 各戦略タイプで3つのルートを生成
    for (let rank = 1; rank <= 3; rank++) {
      // ルートごとに異なる物件の組み合わせを選択
      const routeProperties = this.selectPropertiesForRoute(
        sortedProperties,
        3, // 各ルートで3件の物件を選択
        rank,
        preferKeyProperties,
        strategyName, // 戦略名を渡して、戦略ごとの最適化を行う
      )

      if (routeProperties.length < 3) continue

      // 物件情報を変換
      const propertyInfos = routeProperties.map((p) => ({
        id: p.id,
        name: p.name,
        rent: p.rent,
        ad: p.ad,
        needsKey: p.needsKey,
        customerScore: p.customerScore,
        address: p.address,
      }))

      // 期待売上を計算
      const expectedRevenue: Record<string, number> = {}
      routeProperties.forEach((p) => {
        expectedRevenue[p.id] = p.rent + p.ad
      })

      // 顧客評価平均を計算
      const avgScore = Math.round(routeProperties.reduce((sum, p) => sum + p.customerScore, 0) / routeProperties.length)

      // 鍵取りが必要な物件数
      const keyPickupCount = routeProperties.filter((p) => p.needsKey).length

      // スケジュールを生成
      const schedule = this.generateSchedule(routeProperties, startTime)

      // リスクを計算
      const risks: string[] = []
      if (keyPickupCount > 0) {
        risks.push(
          `鍵取りが${keyPickupCount}件あります (${routeProperties
            .filter((p) => p.needsKey)
            .map((p) => p.name)
            .join(", ")})`,
        )
      }
      if (schedule.travels && schedule.travels.length > 4) {
        risks.push(`乗り換え回数が多い(${schedule.travels.length - 3}回)`)
      }

      // スコア計算 - 鍵なし物件を優先するようにスコア調整
      const baseScore = 60 + avgScore * 2 - keyPickupCount * 8 // 鍵あり物件のペナルティを大幅増加
      const strategyBonus = 20 - (rank - 1) * 3
      const riskAdjustment = -1 * (risks.length * 5)

      // 鍵なし物件ボーナス - 鍵なし物件が多いほどボーナス
      const noKeyBonus = (routeProperties.length - keyPickupCount) * 5

      // ルートIDを生成
      const routeId = `${strategyName.substring(0, 2)}-${rank}-${Date.now().toString().substring(8)}`

      // ルートを生成
      const route: RouteOption = {
        id: routeId,
        strategyName,
        rank,
        schedule,
        googleMapsUrl: {
          outbound: `https://maps.google.com/maps?q=${encodeURIComponent(routeProperties[0].address)}`,
          inbound: `https://maps.google.com/maps?q=${encodeURIComponent(routeProperties[routeProperties.length - 1].address)}`,
        },
        expectedRevenue,
        totalScore: baseScore + strategyBonus + riskAdjustment + noKeyBonus,
        scoreBreakdown: {
          base: baseScore,
          strategyBonus,
          customerScoreAvg: avgScore,
          riskAdjustment,
          noKeyBonus, // 新しいスコア要素を追加
        },
        properties: propertyInfos,
        recommendationReason: this.generateRecommendationReason(strategyName, routeProperties, keyPickupCount),
        risks,
        alternativeRouteId:
          rank < 3 ? `${strategyName.substring(0, 2)}-${rank + 1}-${Date.now().toString().substring(8)}` : undefined,
        totalTravelTime: schedule.travels ? schedule.travels.reduce((sum, t) => sum + t.duration, 0) : 90,
        totalViewingTime: 60,
      }

      routes.push(route)
    }

    // 各戦略タイプ内でのおすすめ順に並べ替え
    // 1. 鍵なし物件の数が多い順
    // 2. 総合スコアが高い順
    return routes.sort((a, b) => {
      const aKeyCount = a.properties.filter((p) => p.needsKey).length
      const bKeyCount = b.properties.filter((p) => p.needsKey).length

      // まず鍵なし物件の数で比較
      if (aKeyCount !== bKeyCount) {
        return aKeyCount - bKeyCount // 鍵なし物件が多い方が優先
      }

      // 鍵の数が同じなら総合スコアで比較
      return b.totalScore - a.totalScore
    })
  }

  /**
   * ルート用の物件を選択する
   */
  private selectPropertiesForRoute(
    properties: FavoriteProperty[],
    count: number,
    rank: number,
    preferKeyProperties: boolean,
    strategyName: string, // 戦略名を追加
  ): FavoriteProperty[] {
    if (properties.length <= count) return properties

    // 鍵なし物件と鍵あり物件を分ける
    const keyProperties = properties.filter((p) => p.needsKey)
    const noKeyProperties = properties.filter((p) => !p.needsKey)

    // 鍵なし物件が十分にある場合は、常に鍵なし物件のみを返す
    if (noKeyProperties.length >= count) {
      // 戦略に応じて鍵なし物件をソート
      const sortedNoKeyProperties = [...noKeyProperties]

      if (strategyName === "ハイリスク・ハイリターン型") {
        // 売上の高い順
        sortedNoKeyProperties.sort((a, b) => b.rent + b.ad - (a.rent + a.ad))
      } else if (strategyName === "バランス型") {
        // 総合評価順 - スコア優先、次に売上
        sortedNoKeyProperties.sort((a, b) => {
          // まずスコアで比較
          if (a.customerScore !== b.customerScore) {
            return b.customerScore - a.customerScore
          }
          // スコアが同じなら売上で比較
          return b.rent + b.ad - (a.rent + a.ad)
        })
      } else if (strategyName === "時間重視安全型") {
        // スコアの高い順
        sortedNoKeyProperties.sort((a, b) => b.customerScore - a.customerScore)
      }

      // ランクに応じて異なる物件の組み合わせを選択
      // 物件数が少ない場合に同じ組み合わせになるのを避けるため、ランクごとに異なる選択方法を使用
      if (sortedNoKeyProperties.length <= count) {
        return sortedNoKeyProperties
      } else if (rank === 1) {
        // 1位：上位の物件を選択
        return sortedNoKeyProperties.slice(0, count)
      } else if (rank === 2 && sortedNoKeyProperties.length >= count + 1) {
        // 2位：2番目からの物件を選択（上位物件と少し異なる組み合わせ）
        return sortedNoKeyProperties.slice(1, count + 1)
      } else if (rank === 3 && sortedNoKeyProperties.length >= count + 2) {
        // 3位：3番目からの物件を選択（さらに異なる組み合わせ）
        return sortedNoKeyProperties.slice(2, count + 2)
      } else {
        // それ以外の場合：ランダムな組み合わせを作成
        const shuffled = [...sortedNoKeyProperties].sort(() => 0.5 - Math.random())
        return shuffled.slice(0, count)
      }
    }

    // 以下は鍵なし物件が足りない場合の処理
    // 総合評価のロジックを修正 - スコア、売上、鍵なしの順に重視

    // すべての物件をスコア、売上、鍵なしの順に並べ替え
    const sortedProperties = [...properties].sort((a, b) => {
      // まず鍵の有無で比較（鍵なしを優先）
      if (a.needsKey !== b.needsKey) {
        return a.needsKey ? 1 : -1
      }

      // 次にスコアで比較
      if (a.customerScore !== b.customerScore) {
        return b.customerScore - a.customerScore
      }

      // 最後に売上で比較
      return b.rent + b.ad - (a.rent + a.ad)
    })

    // 戦略に応じた選択
    let selectedProperties: FavoriteProperty[] = []

    if (strategyName === "時間重視安全型") {
      // 時間重視安全型は鍵なし物件を最優先
      selectedProperties = [
        ...noKeyProperties,
        ...sortedProperties.filter((p) => p.needsKey).slice(0, count - noKeyProperties.length),
      ]
    } else if (strategyName === "バランス型") {
      // バランス型はスコア、売上、鍵なしのバランスを考慮
      selectedProperties = sortedProperties.slice(0, count)
    } else if (strategyName === "ハイリスク・ハイリターン型") {
      // ハイリスク型は売上を重視しつつ、鍵なし物件も考慮
      const sortedByRevenue = [...properties].sort((a, b) => {
        // 売上に鍵なしボーナスを加味
        const aRevenue = a.rent + a.ad + (a.needsKey ? 0 : 50000)
        const bRevenue = b.rent + b.ad + (b.needsKey ? 0 : 50000)
        return bRevenue - aRevenue
      })
      selectedProperties = sortedByRevenue.slice(0, count)
    } else {
      // デフォルトはソート済みの物件から選択
      selectedProperties = sortedProperties.slice(0, count)
    }

    // 足りない場合は他の物件で補完
    if (selectedProperties.length < count) {
      const remainingProperties = properties.filter((p) => !selectedProperties.includes(p))
      selectedProperties = [...selectedProperties, ...remainingProperties.slice(0, count - selectedProperties.length)]
    }

    return selectedProperties
  }

  /**
   * スケジュールを生成する
   */
  private generateSchedule(properties: FavoriteProperty[], startTime: string): any {
    // 開始時間をパース
    const [hours, minutes] = startTime.split(":").map(Number)
    const baseTime = new Date()
    baseTime.setHours(hours, minutes, 0, 0)

    // 各物件の訪問時間を計算
    const schedule: any = {
      departureTime: this.formatTime(new Date(baseTime.getTime() - 30 * 60000)), // 30分前に出発
      viewingDuration: 20,
      travels: [],
    }

    // 駅到着時間（物件1の15分前）
    const firstStationTime = new Date(baseTime.getTime() - 15 * 60000)
    schedule.firstStationArrivalTime = this.formatTime(firstStationTime)
    schedule.firstStationName = `${properties[0].area}駅`

    // 移動情報を追加（自宅→駅）
    schedule.travels.push({
      from: "自宅",
      to: schedule.firstStationName,
      duration: 15,
      distance: 3000,
      method: "電車",
      details: "山手線",
      buffer: 10,
    })

    // 鍵取りが必要な物件があるか確認
    const keyProperties = properties.filter((p) => p.needsKey)

    if (keyProperties.length > 0) {
      // 最初の鍵取り物件
      const firstKeyProperty = keyProperties[0]
      // 駅到着後に鍵取り（5分後）- 時系列を修正
      const keyPickupTime = new Date(firstStationTime.getTime() + 5 * 60000)
      schedule.keyPickupTime = this.formatTime(keyPickupTime)
      schedule.keyPickupLocation = `${firstKeyProperty.area}営業所`

      // 移動情報を追加（駅→鍵取り場所）
      schedule.travels.push({
        from: schedule.firstStationName,
        to: schedule.keyPickupLocation,
        duration: 5,
        distance: 400,
        method: "徒歩",
        buffer: 5,
      })

      // 移動情報を追加（鍵取り場所→物件1）
      schedule.travels.push({
        from: schedule.keyPickupLocation,
        to: properties[0].name,
        duration: 10,
        distance: 450,
        method: "徒歩",
        buffer: 5,
      })
    } else {
      // 鍵取りがない場合は直接駅から物件へ
      schedule.travels.push({
        from: schedule.firstStationName,
        to: properties[0].name,
        duration: 10,
        distance: 450,
        method: "徒歩",
        buffer: 5,
      })
    }

    // 物件1の到着時間
    schedule.firstPropertyArrivalTime = this.formatTime(baseTime)
    schedule.firstPropertyName = properties[0].name

    // 物件1から物件2への移動
    if (properties.length > 1) {
      const property2Time = new Date(baseTime.getTime() + (20 + 20) * 60000) // 内覧20分 + 移動20分
      schedule.secondPropertyArrivalTime = this.formatTime(property2Time)
      schedule.secondPropertyName = properties[1].name

      // 物件1が鍵取り物件で、他に鍵取り物件がない場合は鍵戻し
      if (properties[0].needsKey && keyProperties.length === 1) {
        const keyReturnTime = new Date(baseTime.getTime() + 20 * 60000) // 内覧後
        schedule.keyReturnTime = this.formatTime(keyReturnTime)
        schedule.keyReturnLocation = `${properties[0].area}営業所`

        // 移動情報を追加（物件1→鍵戻し場所）
        schedule.travels.push({
          from: properties[0].name,
          to: schedule.keyReturnLocation,
          duration: 10,
          distance: 450,
          method: "徒歩",
          buffer: 5,
        })

        // 移動情報を追加（鍵戻し場所→物件2）
        schedule.travels.push({
          from: schedule.keyReturnLocation,
          to: properties[1].name,
          duration: 20,
          distance: 3500,
          method: "電車",
          details: "山手線→南北線",
          buffer: 10,
        })
      } else {
        // 鍵戻しがない場合は直接物件2へ
        schedule.travels.push({
          from: properties[0].name,
          to: properties[1].name,
          duration: 20,
          distance: 3500,
          method: "電車",
          details: "山手線→南北線",
          buffer: 10,
        })
      }
    }

    // 物件2から物件3への移動
    if (properties.length > 2) {
      const property3Time = new Date(baseTime.getTime() + (20 + 20 + 20 + 20) * 60000) // 内覧20分×2 + 移動20分×2
      schedule.thirdPropertyArrivalTime = this.formatTime(property3Time)
      schedule.thirdPropertyName = properties[2].name

      // 物件2が鍵取り物件で、物件1が鍵取り物件でない場合
      if (properties[1].needsKey && !properties[0].needsKey) {
        const keyReturnTime = new Date(baseTime.getTime() + (20 + 20 + 20) * 60000) // 物件2の内覧後
        schedule.keyReturnTime = this.formatTime(keyReturnTime)
        schedule.keyReturnLocation = `${properties[1].area}営業所`

        // 移動情報を追加（物件2→鍵戻し場所）
        schedule.travels.push({
          from: properties[1].name,
          to: schedule.keyReturnLocation,
          duration: 10,
          distance: 450,
          method: "徒歩",
          buffer: 5,
        })

        // 移動情報を追加（鍵戻し場所→物件3）
        schedule.travels.push({
          from: schedule.keyReturnLocation,
          to: properties[2].name,
          duration: 20,
          distance: 3500,
          method: "電車",
          details: "南北線→銀座線",
          buffer: 10,
        })
      } else {
        // 鍵戻しがない場合は直接物件3へ
        schedule.travels.push({
          from: properties[1].name,
          to: properties[2].name,
          duration: 20,
          distance: 3500,
          method: "電車",
          details: "南北線→銀座線",
          buffer: 10,
        })
      }
    }

    // 最後の物件から帰宅
    const lastProperty = properties[properties.length - 1]
    const returnTime = new Date(
      baseTime.getTime() + (20 * properties.length + 20 * (properties.length - 1) + 20) * 60000,
    )
    schedule.returnTime = this.formatTime(returnTime)

    // 最後の物件が鍵取り物件で、まだ鍵戻しがない場合
    if (lastProperty.needsKey && !schedule.keyReturnTime) {
      const keyReturnTime = new Date(returnTime.getTime() - 30 * 60000) // 帰宅の30分前
      schedule.keyReturnTime = this.formatTime(keyReturnTime)
      schedule.keyReturnLocation = `${lastProperty.area}営業所`

      // 移動情報を追加（最後の物件→鍵戻し場所）
      schedule.travels.push({
        from: lastProperty.name,
        to: schedule.keyReturnLocation,
        duration: 10,
        distance: 450,
        method: "徒歩",
        buffer: 5,
      })

      // 移動情報を追加（鍵戻し場所→自宅）
      schedule.travels.push({
        from: schedule.keyReturnLocation,
        to: "自宅",
        duration: 20,
        distance: 4000,
        method: "電車",
        details: "銀座線→山手線",
        buffer: 10,
      })
    } else {
      // 鍵戻しがない場合は直接帰宅
      schedule.travels.push({
        from: lastProperty.name,
        to: "自宅",
        duration: 20,
        distance: 4000,
        method: "電車",
        details: "銀座線→山手線",
        buffer: 10,
      })
    }

    return schedule
  }

  /**
   * 時間をフォーマットする
   */
  private formatTime(date: Date): string {
    return `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`
  }

  /**
   * おすすめ理由を生成する
   */
  private generateRecommendationReason(
    strategyName: string,
    properties: FavoriteProperty[],
    keyPickupCount: number,
  ): string {
    const noKeyCount = properties.length - keyPickupCount

    switch (strategyName) {
      case "ハイリスク・ハイリターン型":
        if (keyPickupCount === 0) {
          return `鍵不要物件のみで構成された理想的なルート。売上上位の${properties[0].name}を含み、お客様の評価も高い物件で構成されています。高単価物件を効率的に回れるよう配置されています。`
        } else {
          return `売上上位の${properties[0].name}を含み、お客様の評価も高い物件で構成された最適なルート。${noKeyCount}件は鍵不要で、効率的に回れるよう配置されています。鍵取りが必要ですが、売上面でのメリットが大きいです。`
        }
      case "バランス型":
        if (keyPickupCount === 0) {
          return `鍵不要物件のみで構成された効率的なルート。お客様評価の高い物件をバランス良く含み、移動時間と物件価値のバランスが良いです。`
        } else {
          return `${noKeyCount}件は鍵不要で、鍵取りは${keyPickupCount}件のみのバランスの良いルート。お客様評価の高い物件を含み、移動時間と物件価値のバランスが良いです。`
        }
      case "時間重視安全型":
        if (keyPickupCount === 0) {
          return `鍵不要物件のみで構成された最も効率的なルート。乗り換え回数が少なく、移動時間が短いため、時間を有効に使えます。鍵の受け渡しがないので、スケジュールの遅延リスクが最小限です。`
        } else {
          return `${noKeyCount}件は鍵不要で、効率を重視したルート。乗り換え回数が少なく、移動時間が短いため、時間を有効に使えます。`
        }
      default:
        return "お客様のニーズに合わせて最適化されたルートです。"
    }
  }

  /**
   * 特定のルートを取得する
   * @param routeId ルートID
   * @returns ルート情報
   */
  async getRouteById(routeId: string): Promise<RouteOption | undefined> {
    // APIリクエストをシミュレートするための遅延
    await new Promise((resolve) => setTimeout(resolve, 500))

    // キャッシュされたルートから検索
    if (lastGeneratedRoutes.length > 0) {
      const cachedRoute = lastGeneratedRoutes.find((route) => route.id === routeId)
      if (cachedRoute) {
        return cachedRoute
      }
    }

    // キャッシュにない場合は、最後に選択された物件IDを使用して新しくルートを生成
    if (lastSelectedPropertyIds.length >= 3) {
      // 選択された物件を取得
      const selectedProperties = favoriteProperties.filter((p) => lastSelectedPropertyIds.includes(p.id))

      // 鍵なし物件のみをフィルタリング（デフォルトでは鍵なし物件を優先）
      const filteredProperties =
        selectedProperties.filter((p) => !p.needsKey).length >= 3
          ? selectedProperties.filter((p) => !p.needsKey)
          : selectedProperties

      // 戦略タイプを判断
      let strategyName = "バランス型"
      if (routeId.startsWith("ハイ")) {
        strategyName = "ハイリスク・ハイリターン型"
      } else if (routeId.startsWith("時間")) {
        strategyName = "時間重視安全型"
      }

      // ランクを判断
      const rank = Number.parseInt(routeId.split("-")[1]) || 1

      // ルートを生成
      const routes = this.generateStrategyRoutes(filteredProperties, strategyName, "16:00", (props) => props, false)

      if (routes.length > 0) {
        return routes[0]
      }
    }

    // それでも見つからない場合はundefinedを返す
    return undefined
  }
}

// シングルトンインスタンスをエクスポート
export const routeOptimizerService = new RouteOptimizerService()
