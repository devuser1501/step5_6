"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import type { RouteOption, RouteSchedule, TravelInfo } from "@/types/routeOptimization"
import {
  ArrowLeft,
  MapPin,
  ExternalLink,
  AlertTriangle,
  CheckCircle,
  Info,
  Key,
  Clock,
  Bus,
  Train,
  User,
} from "lucide-react"

interface RouteDetailsProps {
  route: RouteOption | undefined
  onBack: () => void
  isEnglish?: boolean
}

export default function RouteDetails({ route, onBack, isEnglish = false }: RouteDetailsProps) {
  if (!route) {
    return (
      <div className="text-center text-muted-foreground p-8 border rounded-md">
        <p className="mb-4">{isEnglish ? "Route information not found." : "ルート情報が見つかりませんでした。"}</p>
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {isEnglish ? "Return to suggestions" : "提案一覧に戻る"}
        </Button>
      </div>
    )
  }

  const formatSchedule = (schedule: RouteSchedule) => {
    const items = []
    if (schedule.departureTime)
      items.push({
        time: schedule.departureTime,
        event: isEnglish ? "Departure" : "出発",
        location: isEnglish ? "Home/Specified location" : "自宅/指定場所",
      })

    // 鍵取りがある場合
    if (schedule.keyPickupTime && schedule.keyPickupLocation) {
      items.push({
        time: schedule.keyPickupTime,
        event: isEnglish ? "Key Pickup" : "鍵取り",
        location: schedule.keyPickupLocation,
        isKey: true,
      })
    }

    if (schedule.firstStationArrivalTime && schedule.firstStationName)
      items.push({
        time: schedule.firstStationArrivalTime,
        event: isEnglish ? "Station Arrival" : "駅到着",
        location: schedule.firstStationName,
      })

    if (schedule.firstPropertyArrivalTime && schedule.firstPropertyName)
      items.push({
        time: schedule.firstPropertyArrivalTime,
        event: isEnglish ? "Property 1 Arrival" : "物件1到着",
        location: schedule.firstPropertyName,
      })

    // 物件1と物件2の間に鍵戻しがある場合
    if (
      schedule.keyReturnTime &&
      schedule.keyReturnLocation &&
      schedule.firstPropertyArrivalTime &&
      schedule.secondPropertyArrivalTime &&
      new Date(`2000/01/01 ${schedule.keyReturnTime}`) < new Date(`2000/01/01 ${schedule.secondPropertyArrivalTime}`)
    ) {
      items.push({
        time: schedule.keyReturnTime,
        event: isEnglish ? "Key Return" : "鍵戻し",
        location: schedule.keyReturnLocation,
        isKey: true,
      })
    }

    if (schedule.secondPropertyArrivalTime && schedule.secondPropertyName)
      items.push({
        time: schedule.secondPropertyArrivalTime,
        event: isEnglish ? "Property 2 Arrival" : "物件2到着",
        location: schedule.secondPropertyName,
      })

    if (schedule.thirdPropertyArrivalTime && schedule.thirdPropertyName)
      items.push({
        time: schedule.thirdPropertyArrivalTime,
        event: isEnglish ? "Property 3 Arrival" : "物件3到着",
        location: schedule.thirdPropertyName,
      })

    // 最後に鍵戻しがある場合
    if (
      schedule.keyReturnTime &&
      schedule.keyReturnLocation &&
      schedule.thirdPropertyArrivalTime &&
      new Date(`2000/01/01 ${schedule.keyReturnTime}`) > new Date(`2000/01/01 ${schedule.thirdPropertyArrivalTime}`)
    ) {
      items.push({
        time: schedule.keyReturnTime,
        event: isEnglish ? "Key Return" : "鍵戻し",
        location: schedule.keyReturnLocation,
        isKey: true,
      })
    } else if (
      schedule.keyReturnTime &&
      schedule.keyReturnLocation &&
      schedule.secondPropertyArrivalTime &&
      !schedule.thirdPropertyArrivalTime &&
      new Date(`2000/01/01 ${schedule.keyReturnTime}`) > new Date(`2000/01/01 ${schedule.secondPropertyArrivalTime}`)
    ) {
      items.push({
        time: schedule.keyReturnTime,
        event: isEnglish ? "Key Return" : "鍵戻し",
        location: schedule.keyReturnLocation,
        isKey: true,
      })
    }

    if (schedule.returnTime)
      items.push({
        time: schedule.returnTime,
        event: isEnglish ? "Return/End" : "帰宅/終了",
        location: isEnglish ? "Home/Specified location" : "自宅/指定場所",
      })
    return items
  }
  const scheduleItems = formatSchedule(route.schedule)

  // 総売上を計算
  const totalRevenue = route.properties.reduce((sum, prop) => sum + prop.rent + prop.ad, 0)

  // 移動手段のアイコンを取得
  const getTravelMethodIcon = (method: string) => {
    switch (method.toLowerCase()) {
      case "電車":
        return <Train className="h-4 w-4 mr-1" />
      case "バス":
        return <Bus className="h-4 w-4 mr-1" />
      case "徒歩":
        return <User className="h-4 w-4 mr-1" />
      default:
        return <MapPin className="h-4 w-4 mr-1" />
    }
  }

  // 移動手段の翻訳
  const translateTravelMethod = (method: string) => {
    if (!isEnglish) return method

    switch (method.toLowerCase()) {
      case "電車":
        return "Train"
      case "バス":
        return "Bus"
      case "徒歩":
        return "Walking"
      default:
        return method
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-semibold">
            {isEnglish
              ? `Route Details: ${translateStrategyName(route.strategyName)}`
              : `ルート詳細: ${route.strategyName}`}
            {route.rank && (
              <span className="text-lg">{isEnglish ? ` (Rank ${route.rank})` : ` （${route.rank}位）`}</span>
            )}
          </h2>
          <p className="text-muted-foreground">
            {isEnglish
              ? `Total Revenue: ¥${totalRevenue.toLocaleString()}`
              : `総売上: ${totalRevenue.toLocaleString()}円`}
          </p>
        </div>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {isEnglish ? "Return to suggestions" : "提案一覧に戻る"}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEnglish ? "Schedule" : "スケジュール"}</CardTitle>
          <CardDescription>
            {isEnglish ? "Scheduled times and visit locations" : "予定時刻と訪問場所"}
            {route.totalTravelTime && route.totalViewingTime && (
              <span className="block mt-1">
                {isEnglish
                  ? `Total time: ${route.totalTravelTime + route.totalViewingTime} min (Travel: ${route.totalTravelTime} min, Viewing: ${route.totalViewingTime} min)`
                  : `総所要時間: ${route.totalTravelTime + route.totalViewingTime}分（移動: ${route.totalTravelTime}分、内覧: ${route.totalViewingTime}分）`}
              </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {scheduleItems.map((item, index) => (
              <li key={index} className="flex items-center text-sm border-b pb-2 last:border-b-0 last:pb-0">
                <span className="w-16 font-medium text-gray-700">{item.time}</span>
                <Separator orientation="vertical" className="h-5 mx-3" />
                <span className={`flex-1 flex items-center ${item.isKey ? "text-amber-600 font-medium" : ""}`}>
                  {item.isKey && <Key className="mr-1 h-4 w-4" />}
                  {item.event} <span className="text-muted-foreground ml-1">({item.location})</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-4">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm" asChild>
                    <a href={route.googleMapsUrl.outbound} target="_blank" rel="noopener noreferrer">
                      <MapPin className="mr-2 h-4 w-4" />
                      {isEnglish ? "Google Maps (Home→Property 1)" : "Google Maps (自宅→物件1)"}{" "}
                      <ExternalLink className="ml-1 h-3 w-3" />
                    </a>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    {isEnglish
                      ? "Open route from home to first property in Google Maps"
                      : "自宅から最初の物件までの経路をGoogle Mapsで開く"}
                  </p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm" asChild>
                    <a href={route.googleMapsUrl.inbound} target="_blank" rel="noopener noreferrer">
                      <MapPin className="mr-2 h-4 w-4" />
                      {isEnglish ? "Google Maps (Last Property→Home)" : "Google Maps (最終物件→自宅)"}{" "}
                      <ExternalLink className="ml-1 h-3 w-3" />
                    </a>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    {isEnglish
                      ? "Open return route from last property to home in Google Maps"
                      : "最終物件から自宅までの帰路をGoogle Mapsで開く"}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </CardContent>
      </Card>

      {route.schedule.travels && route.schedule.travels.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{isEnglish ? "Travel Details" : "移動詳細"}</CardTitle>
            <CardDescription>
              {isEnglish
                ? "Transportation methods and required time for each segment (including buffer time)"
                : "各区間の移動手段と所要時間（バッファ時間含む）"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isEnglish ? "Segment" : "区間"}</TableHead>
                  <TableHead>{isEnglish ? "Transportation" : "移動手段"}</TableHead>
                  <TableHead className="text-right">{isEnglish ? "Duration" : "所要時間"}</TableHead>
                  <TableHead className="text-right">{isEnglish ? "Distance" : "距離"}</TableHead>
                  <TableHead className="text-right">{isEnglish ? "Buffer" : "バッファ"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {route.schedule.travels.map((travel: TravelInfo, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <span className="font-medium">{travel.from}</span> → {travel.to}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        {getTravelMethodIcon(travel.method)}
                        {isEnglish ? translateTravelMethod(travel.method) : travel.method}
                        {travel.details && (
                          <span className="text-xs text-muted-foreground ml-1">({travel.details})</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {isEnglish ? `${travel.duration} min` : `${travel.duration}分`}
                    </TableCell>
                    <TableCell className="text-right">
                      {travel.distance >= 1000
                        ? `${(travel.distance / 1000).toFixed(1)}${isEnglish ? "km" : "km"}`
                        : `${travel.distance}${isEnglish ? "m" : "m"}`}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end">
                        <Clock className="h-3 w-3 mr-1 text-muted-foreground" />
                        {isEnglish ? `+${travel.buffer} min` : `+${travel.buffer}分`}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <p className="text-sm text-muted-foreground mt-4">
              {isEnglish
                ? `* Viewing time is estimated at ${route.schedule.viewingDuration || 20} minutes per property. Buffer time accounts for transfer risks and waiting time.`
                : `※ 内覧時間は1物件あたり${route.schedule.viewingDuration || 20}分を想定しています。バッファ時間には乗り換えリスクや待ち時間を考慮しています。`}
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            {isEnglish ? `Properties (${route.properties.length})` : `訪問物件 (${route.properties.length}件)`}
          </CardTitle>
          <CardDescription>
            {isEnglish ? "Rent is an estimate excluding management fees." : "賃料は管理費等を含まない目安です。"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isEnglish ? "Property Name" : "物件名"}</TableHead>
                <TableHead className="text-right">{isEnglish ? "Rent" : "賃料"}</TableHead>
                <TableHead className="text-right">AD</TableHead>
                <TableHead className="text-right">{isEnglish ? "Revenue" : "売上"}</TableHead>
                <TableHead className="text-center">{isEnglish ? "Key" : "鍵"}</TableHead>
                <TableHead className="text-center">{isEnglish ? "Customer Rating" : "顧客評価"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {route.properties.map((prop) => (
                <TableRow key={prop.id}>
                  <TableCell className="font-medium">
                    {prop.name}
                    {prop.address && <div className="text-xs text-muted-foreground">{prop.address}</div>}
                  </TableCell>
                  <TableCell className="text-right">
                    {isEnglish ? `¥${prop.rent.toLocaleString()}` : `${prop.rent.toLocaleString()}円`}
                  </TableCell>
                  <TableCell className="text-right">
                    {isEnglish ? `¥${prop.ad.toLocaleString()}` : `${prop.ad.toLocaleString()}円`}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {isEnglish
                      ? `¥${(prop.rent + prop.ad).toLocaleString()}`
                      : `${(prop.rent + prop.ad).toLocaleString()}円`}
                  </TableCell>
                  <TableCell className="text-center">
                    {prop.needsKey ? (
                      <Badge variant="destructive">{isEnglish ? "Required" : "要"}</Badge>
                    ) : (
                      <Badge variant="secondary">{isEnglish ? "Not Required" : "不要"}</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-center">{prop.customerScore}/10</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{isEnglish ? "Evaluation and Comments" : "評価とコメント"}</CardTitle>
          <CardDescription>
            {isEnglish
              ? `Score Breakdown: Total ${route.totalScore.toFixed(1)} points (Base: ${route.scoreBreakdown.base.toFixed(1)}, 
                Strategy Bonus: ${route.scoreBreakdown.strategyBonus.toFixed(1)}, Avg. Customer Rating: ${route.scoreBreakdown.customerScoreAvg.toFixed(1)}, 
                Risk Adjustment: ${route.scoreBreakdown.riskAdjustment.toFixed(1)}
                ${route.scoreBreakdown.noKeyBonus !== undefined ? `, No Key Bonus: ${route.scoreBreakdown.noKeyBonus.toFixed(1)}` : ""})`
              : `スコア内訳: 総合 ${route.totalScore.toFixed(1)}点 (基本: ${route.scoreBreakdown.base.toFixed(1)},
                戦略ボーナス: ${route.scoreBreakdown.strategyBonus.toFixed(1)}, 顧客評価平均: ${route.scoreBreakdown.customerScoreAvg.toFixed(1)}, 
                リスク調整: ${route.scoreBreakdown.riskAdjustment.toFixed(1)}
                ${route.scoreBreakdown.noKeyBonus !== undefined ? `, 鍵なしボーナス: ${route.scoreBreakdown.noKeyBonus.toFixed(1)}` : ""})`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5 pt-4">
          <div>
            <h4 className="font-semibold mb-2 flex items-center">
              <CheckCircle className="mr-2 h-5 w-5 text-green-600" />
              {isEnglish ? "Recommendation Reasons" : "おすすめ理由"}
            </h4>
            <p className="text-sm text-muted-foreground pl-7">{route.recommendationReason}</p>
          </div>
          <Separator />
          <div>
            <h4 className="font-semibold mb-2 flex items-center">
              <AlertTriangle className="mr-2 h-5 w-5 text-yellow-600" />
              {isEnglish ? "Risks and Considerations" : "リスク・注意点"}
            </h4>
            {route.risks.length > 0 ? (
              <ul className="list-disc list-inside space-y-1 pl-7">
                {route.risks.map((risk, index) => (
                  <li key={index} className="text-sm text-muted-foreground">
                    {risk}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground pl-7">
                {isEnglish ? "No significant risks identified." : "特に大きなリスクはありません。"}
              </p>
            )}
          </div>
          {route.alternativeRouteId && (
            <div className="pt-2">
              <Separator />
              <p className="text-sm text-muted-foreground mt-4 flex items-center pl-1">
                <Info className="mr-2 h-4 w-4 flex-shrink-0" />{" "}
                {isEnglish
                  ? "Alternative routes with different strategies are available for comparison. (Return to the list to check them.)"
                  : "代替案として、別の戦略のルートも比較検討できます。（一覧に戻ってご確認ください）"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// 戦略名の翻訳関数
function translateStrategyName(name: string) {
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
