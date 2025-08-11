"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { routeOptimizerService } from "@/lib/services/routeOptimizerService"
import type { RouteOption, RouteOptimizationParams } from "@/types/routeOptimization"
import RouteOptions from "./components/RouteOptions"
import RouteDetails from "./components/RouteDetails"
import FavoritePropertySelector from "./components/FavoritePropertySelector"
import { Search, MapPin, Clock, Loader2, AlertCircle, Globe } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function MockRoutePage() {
  // トースト通知
  const { toast } = useToast()

  // 言語切り替え状態
  const [isEnglish, setIsEnglish] = useState(false)

  // 検索パラメータの状態
  const [searchParams, setSearchParams] = useState<RouteOptimizationParams>({
    startTime: "16:00", // 16時をデフォルトに変更
    maxProperties: 3,
    strategyTypes: ["balanced", "highRisk", "timeSaving"],
    includeKeyPickup: true,
    preferredAreas: [],
    selectedPropertyIds: [],
  })

  // ルート一覧の状態
  const [routes, setRoutes] = useState<RouteOption[]>([])

  // 総パターン数
  const [totalPatterns, setTotalPatterns] = useState<number>(0)

  // 選択されたルートの状態
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null)
  const [selectedRoute, setSelectedRoute] = useState<RouteOption | undefined>(undefined)

  // ローディング状態
  const [isLoading, setIsLoading] = useState(false)

  // エラー状態
  const [error, setError] = useState<string | null>(null)

  // 検索パラメータの更新ハンドラ
  const handleParamChange = (key: keyof RouteOptimizationParams, value: any) => {
    setSearchParams((prev) => ({ ...prev, [key]: value }))
  }

  // 選択された物件IDの更新ハンドラ
  const handleSelectedPropertiesChange = (selectedIds: string[]) => {
    setSearchParams((prev) => ({ ...prev, selectedPropertyIds: selectedIds }))
  }

  // 言語切り替えハンドラ
  const toggleLanguage = () => {
    setIsEnglish(!isEnglish)
    toast({
      title: isEnglish ? "日本語に切り替えました" : "Switched to English",
      description: isEnglish ? "表示言語を日本語に変更しました" : "Display language has been changed to English",
      variant: "default",
    })
  }

  // ルート検索ハンドラ
  const handleSearch = async () => {
    // 選択された物件が3件未満の場合は警告
    if (searchParams.selectedPropertyIds && searchParams.selectedPropertyIds.length < 3) {
      toast({
        title: isEnglish ? "Not enough properties selected" : "物件選択が不足しています",
        description: isEnglish
          ? "Please select at least 3 properties for optimal route search."
          : "最適なルート検索のために、3件以上の物件を選択してください。",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    setError(null)
    setSelectedRouteId(null)
    setSelectedRoute(undefined)

    try {
      const result = await routeOptimizerService.getOptimizedRoutes(searchParams)
      setRoutes(result.routes)
      setTotalPatterns(result.totalPatterns)

      if (result.routes.length === 0) {
        toast({
          title: isEnglish ? "Search Results" : "検索結果",
          description: isEnglish
            ? "No routes found matching your criteria. Please change your search conditions."
            : "条件に合うルートが見つかりませんでした。条件を変更してお試しください。",
          variant: "default",
        })
      } else {
        // 全ルートの売上合計を計算
        const totalRevenue = result.routes.reduce((total, route) => {
          return total + route.properties.reduce((propTotal, prop) => propTotal + prop.rent + prop.ad, 0)
        }, 0)

        toast({
          title: isEnglish ? "Search Complete" : "検索完了",
          description: isEnglish
            ? `Showing ${result.routes.length} routes from ${result.totalPatterns} patterns (Total Revenue: ¥${totalRevenue.toLocaleString()})`
            : `${result.totalPatterns}パターン中、${result.routes.length}件のルートを表示しています（売上合計: ${totalRevenue.toLocaleString()}円）`,
          variant: "default",
        })
      }
    } catch (err) {
      console.error("ルート検索エラー:", err)
      setError(isEnglish ? "An error occurred while searching for routes." : "ルートの検索中にエラーが発生しました。")
      toast({
        title: isEnglish ? "Error" : "エラー",
        description: isEnglish
          ? "An error occurred while searching for routes."
          : "ルートの検索中にエラーが発生しました。",
        variant: "destructive",
      })
      setRoutes([])
    } finally {
      setIsLoading(false)
    }
  }

  // ルート選択ハンドラ
  const handleSelectRoute = async (routeId: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const route = await routeOptimizerService.getRouteById(routeId)
      setSelectedRouteId(routeId)
      setSelectedRoute(route)

      if (!route) {
        toast({
          title: isEnglish ? "Error" : "エラー",
          description: isEnglish
            ? "Could not find details for the selected route."
            : "選択したルートの詳細が見つかりませんでした。",
          variant: "destructive",
        })
      }
    } catch (err) {
      console.error("ルート詳細取得エラー:", err)
      setError(
        isEnglish ? "An error occurred while retrieving route details." : "ルート詳細の取得中にエラーが発生しました。",
      )
      toast({
        title: isEnglish ? "Error" : "エラー",
        description: isEnglish
          ? "An error occurred while retrieving route details."
          : "ルート詳細の取得中にエラーが発生しました。",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // ルート一覧に戻るハンドラ
  const handleBackToList = () => {
    setSelectedRouteId(null)
    setSelectedRoute(undefined)
  }

  // 選択された物件数
  const selectedCount = searchParams.selectedPropertyIds?.length || 0

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">
          {isEnglish ? "Viewing Route Optimization Mock Page" : "内覧ルート最適化 モックページ"}
        </h1>
        <Button variant="outline" onClick={toggleLanguage} className="flex items-center gap-2">
          <Globe className="h-4 w-4" />
          <span>{isEnglish ? "日本語" : "English"}</span>
        </Button>
      </div>
      <p className="text-muted-foreground mb-8">
        {isEnglish
          ? "This is a mock page for viewing route optimization. There is no actual API integration."
          : "このページは内覧ルート最適化機能のモックです。実際のAPIとの連携はありません。"}
      </p>

      <div className="space-y-8">
        <FavoritePropertySelector onSelectionChange={handleSelectedPropertiesChange} isEnglish={isEnglish} />

        {selectedCount > 0 && selectedCount < 3 && (
          <Alert variant="warning" className="bg-yellow-50 border-yellow-200">
            <AlertCircle className="h-4 w-4 text-yellow-600" />
            <AlertTitle>{isEnglish ? "Not enough properties selected" : "物件選択が不足しています"}</AlertTitle>
            <AlertDescription>
              {isEnglish
                ? `Please select at least ${3 - selectedCount} more properties for optimal route search. Currently ${selectedCount} selected.`
                : `最適なルート検索のために、あと${3 - selectedCount}件以上の物件を選択してください。 現在${selectedCount}件選択中です。`}
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Search className="mr-2 h-5 w-5" />
              {isEnglish ? "Route Search Criteria" : "ルート検索条件"}
            </CardTitle>
            <CardDescription>
              {isEnglish ? "Enter search criteria for viewing routes." : "内覧ルートの検索条件を入力してください。"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center">
                    <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
                    <Label htmlFor="startTime">
                      {isEnglish ? "Viewing start time for property 1" : "物件1の内覧開始時間"}
                    </Label>
                  </div>
                  <Input
                    id="startTime"
                    type="time"
                    value={searchParams.startTime}
                    onChange={(e) => handleParamChange("startTime", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxProperties">{isEnglish ? "Maximum number of properties" : "最大物件数"}</Label>
                  <Select
                    value={searchParams.maxProperties?.toString()}
                    onValueChange={(value) => handleParamChange("maxProperties", Number.parseInt(value))}
                  >
                    <SelectTrigger id="maxProperties">
                      <SelectValue placeholder={isEnglish ? "Select max properties" : "最大物件数を選択"} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2">{isEnglish ? "2 properties" : "2件"}</SelectItem>
                      <SelectItem value="3">{isEnglish ? "3 properties" : "3件"}</SelectItem>
                      <SelectItem value="4">{isEnglish ? "4 properties" : "4件"}</SelectItem>
                      <SelectItem value="5">{isEnglish ? "5 properties" : "5件"}</SelectItem>
                      <SelectItem value="6">{isEnglish ? "6 properties" : "6件"}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{isEnglish ? "Properties requiring key pickup" : "鍵取りを含む物件"}</Label>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="includeKeyPickup"
                      checked={searchParams.includeKeyPickup}
                      onCheckedChange={(checked) => handleParamChange("includeKeyPickup", !!checked)}
                    />
                    <label
                      htmlFor="includeKeyPickup"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {isEnglish ? "Include properties requiring key pickup" : "鍵取りが必要な物件も含める"}
                    </label>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">{isEnglish ? "Starting point" : "出発地点"}</Label>
                  <div className="flex">
                    <Input
                      id="location"
                      placeholder={isEnglish ? "e.g. Shibuya, Tokyo" : "例: 東京都渋谷区"}
                      className="flex-1"
                      disabled
                    />
                    <Button variant="outline" className="ml-2" disabled>
                      <MapPin className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {isEnglish
                      ? "* Location information is not used in the mock version"
                      : "※モック版では位置情報は使用しません"}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="flex justify-end">
                <Button
                  onClick={handleSearch}
                  disabled={isLoading || selectedCount < 3}
                  className={selectedCount >= 3 ? "bg-green-600 hover:bg-green-700" : ""}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {isEnglish ? "Searching..." : "検索中..."}
                    </>
                  ) : (
                    <>
                      {isEnglish
                        ? `Search optimal route with ${selectedCount} properties`
                        : `選択した${selectedCount}件から最適ルートを検索`}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md my-8">{error}</div>}

      {isLoading && !error && (
        <div className="flex justify-center items-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">{isEnglish ? "Calculating routes..." : "ルートを計算中..."}</span>
        </div>
      )}

      {!isLoading && !error && selectedRouteId && selectedRoute && (
        <RouteDetails route={selectedRoute} onBack={handleBackToList} isEnglish={isEnglish} />
      )}

      {!isLoading && !error && !selectedRouteId && routes.length > 0 && (
        <RouteOptions
          routes={routes}
          onSelectRoute={handleSelectRoute}
          totalPatterns={totalPatterns}
          isEnglish={isEnglish}
        />
      )}
    </div>
  )
}
