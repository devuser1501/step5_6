"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { RouteOption } from "@/types/routeOptimization"
import { ListChecks, TrendingUp, Clock, Filter } from "lucide-react"
import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface RouteOptionsProps {
  routes: RouteOption[]
  onSelectRoute: (id: string) => void
  totalPatterns: number
  isEnglish?: boolean
}

// 物件の売上合計を計算して表示する関数を追加
const calculateTotalRevenue = (route: RouteOption) => {
  return route.properties.reduce((total, prop) => total + prop.rent + prop.ad, 0)
}

export default function RouteOptions({
  routes = [],
  onSelectRoute,
  totalPatterns,
  isEnglish = false,
}: RouteOptionsProps) {
  const [strategyFilter, setStrategyFilter] = useState<string>("all")

  // 戦略タイプでフィルタリング
  const filteredRoutes =
    strategyFilter === "all" ? routes : routes.filter((route) => route.strategyName === strategyFilter)

  // 利用可能な戦略タイプを取得
  const strategyTypes = Array.from(new Set(routes.map((route) => route.strategyName)))

  const getRiskBadges = (route: RouteOption) => {
    const badges = []
    const hasKeyPickup = route.properties.some((p) => p.needsKey)
    if (hasKeyPickup) {
      badges.push(
        <Badge key="key" variant="destructive" className="mr-1 mb-1">
          {isEnglish ? "Key Pickup" : "鍵取り有"}
        </Badge>,
      )
    } else {
      badges.push(
        <Badge key="nokey" variant="secondary" className="mr-1 mb-1">
          {isEnglish ? "No Key" : "鍵取り無"}
        </Badge>,
      )
    }
    route.risks.forEach((risk, index) => {
      if (risk.includes("乗り換え回数が多い")) {
        badges.push(
          <Badge key={`risk-${index}`} variant="outline" className="mr-1 mb-1">
            {isEnglish ? "Many Transfers" : "乗換多"}
          </Badge>,
        )
      } else if (risk.includes("件数が少ない")) {
        badges.push(
          <Badge key={`risk-${index}`} variant="outline" className="mr-1 mb-1">
            {isEnglish ? "Few Properties" : "件数少"}
          </Badge>,
        )
      }
    })
    if (route.risks.length === 0 && !hasKeyPickup) {
      badges.push(
        <Badge key="low-risk" variant="outline" className="mr-1 mb-1">
          {isEnglish ? "Low Risk" : "低リスク"}
        </Badge>,
      )
    }
    return badges
  }

  const getStrategyIcon = (strategyName: string) => {
    switch (strategyName) {
      case "ハイリスク・ハイリターン型":
        return <TrendingUp className="mr-2 h-5 w-5 text-red-500 flex-shrink-0" />
      case "バランス型":
        return <ListChecks className="mr-2 h-5 w-5 text-blue-500 flex-shrink-0" />
      case "時間重視安全型":
        return <Clock className="mr-2 h-5 w-5 text-green-500 flex-shrink-0" />
      default:
        return <ListChecks className="mr-2 h-5 w-5 flex-shrink-0" />
    }
  }

  const translateStrategyName = (name: string) => {
    if (!isEnglish) return name

    switch (name) {
      case "ハイリスク・ハイリターン型":
        return "High Risk High Return"
      case "バランス型":
        return "Balanced"
      case "時間重視安全型":
        return "Time-Saving Safe"
      default:
        return name
    }
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold">
            {isEnglish ? `Route Suggestions (${filteredRoutes.length})` : `ルート提案一覧 (${filteredRoutes.length}件)`}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isEnglish
              ? `Showing optimal routes from ${totalPatterns} total patterns`
              : `全${totalPatterns}パターン中から最適なルートを表示しています`}
          </p>
        </div>
        <div className="flex items-center mt-2 md:mt-0">
          <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
          <Select value={strategyFilter} onValueChange={setStrategyFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder={isEnglish ? "Filter by strategy type" : "戦略タイプで絞り込み"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{isEnglish ? "All strategies" : "すべての戦略"}</SelectItem>
              {strategyTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {isEnglish ? translateStrategyName(type) : type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {filteredRoutes.length === 0 ? (
        <p className="text-muted-foreground">
          {isEnglish ? "No routes found matching your criteria." : "提案可能なルートが見つかりませんでした。"}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredRoutes.map((route) => (
            <Card key={route.id} className="flex flex-col hover:shadow-md transition-shadow duration-200">
              <CardHeader>
                <CardTitle className="flex items-start">
                  {getStrategyIcon(route.strategyName)}
                  <div className="flex-1">
                    {isEnglish ? translateStrategyName(route.strategyName) : route.strategyName}
                    {route.rank && (
                      <span className="ml-2 text-sm font-normal text-muted-foreground">
                        {isEnglish ? `(Rank ${route.rank})` : `（${route.rank}位）`}
                      </span>
                    )}
                  </div>
                </CardTitle>
                <CardDescription>
                  {isEnglish
                    ? `Total Score: ${route.totalScore.toFixed(1)} points`
                    : `総合スコア: ${route.totalScore.toFixed(1)} 点`}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="mb-3 flex flex-wrap">{getRiskBadges(route)}</div>
                <p className="text-sm text-muted-foreground mb-1">
                  {isEnglish ? `Properties: ${route.properties.length}` : `物件数: ${route.properties.length}件`}
                </p>
                <p className="text-sm font-medium mb-1">
                  {isEnglish
                    ? `Total Revenue: ¥${calculateTotalRevenue(route).toLocaleString()}`
                    : `売上合計: ${calculateTotalRevenue(route).toLocaleString()}円`}
                </p>
                <p className="text-sm text-muted-foreground">
                  {isEnglish ? "Main Properties: " : "主な物件: "}
                  {route.properties
                    .map((p) => p.name)
                    .slice(0, 2)
                    .join(", ")}
                  {route.properties.length > 2 ? "..." : ""}
                </p>
              </CardContent>
              <CardFooter>
                <Button className="w-full" onClick={() => onSelectRoute(route.id)}>
                  {isEnglish ? "View Route Details" : "このルートの詳細を見る"}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
