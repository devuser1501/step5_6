"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Search, Key, Star, ArrowUpDown, DollarSign, ShieldCheck } from "lucide-react"
import type { FavoriteProperty } from "@/types/routeOptimization"
import { routeOptimizerService } from "@/lib/services/routeOptimizerService"

interface FavoritePropertySelectorProps {
  onSelectionChange: (selectedIds: string[]) => void
  isEnglish?: boolean
}

type SortType = "overall" | "score" | "revenue" | "nokey"

export default function FavoritePropertySelector({
  onSelectionChange,
  isEnglish = false,
}: FavoritePropertySelectorProps) {
  const [properties, setProperties] = useState<FavoriteProperty[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCount, setSelectedCount] = useState(0)
  const [sortType, setSortType] = useState<SortType>("overall")

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const data = await routeOptimizerService.getFavoriteProperties()
        // 総合評価順にソート
        const sortedData = sortProperties(data, "overall")
        setProperties(sortedData.map((p) => ({ ...p, isSelected: false })))
      } catch (error) {
        console.error("お気に入り物件の取得に失敗しました:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchProperties()
  }, [])

  const sortProperties = (props: FavoriteProperty[], type: SortType): FavoriteProperty[] => {
    const filtered = [...props].filter((p) => p.customerScore >= 7)

    switch (type) {
      case "overall":
        return filtered.sort((a, b) => {
          // 総合評価 = スコア×2 + 売上/10000 + (鍵なし ? 2 : 0)
          const scoreA = a.customerScore * 2 + (a.rent + a.ad) / 10000 + (a.needsKey ? 0 : 2)
          const scoreB = b.customerScore * 2 + (b.rent + b.ad) / 10000 + (b.needsKey ? 0 : 2)
          return scoreB - scoreA
        })
      case "score":
        return filtered.sort((a, b) => b.customerScore - a.customerScore)
      case "revenue":
        return filtered.sort((a, b) => b.rent + b.ad - (a.rent + a.ad))
      case "nokey":
        return filtered.sort((a, b) => {
          // 鍵なしを優先、同じ場合はスコア順
          if (a.needsKey === b.needsKey) return b.customerScore - a.customerScore
          return a.needsKey ? 1 : -1
        })
      default:
        return filtered.sort((a, b) => b.customerScore - a.customerScore)
    }
  }

  const handleToggleSelect = (id: string) => {
    setProperties((prev) => {
      const updated = prev.map((p) => {
        if (p.id === id) {
          return { ...p, isSelected: !p.isSelected }
        }
        return p
      })

      // 選択数を更新
      const newSelectedCount = updated.filter((p) => p.isSelected).length
      setSelectedCount(newSelectedCount)

      // 選択されたIDを親コンポーネントに通知
      const selectedIds = updated.filter((p) => p.isSelected).map((p) => p.id)
      onSelectionChange(selectedIds)

      return updated
    })
  }

  const handleSortChange = (type: SortType) => {
    setSortType(type)
    setProperties((prev) => {
      // 選択状態を保持したままソート
      const selectedIds = prev.filter((p) => p.isSelected).map((p) => p.id)
      const sorted = sortProperties(prev, type)
      return sorted.map((p) => ({
        ...p,
        isSelected: selectedIds.includes(p.id),
      }))
    })
  }

  const filteredProperties = properties.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.area.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.address.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // ソートタイプに応じたアイコンとラベルを取得
  const getSortIcon = (type: SortType) => {
    switch (type) {
      case "overall":
        return <ArrowUpDown className="h-4 w-4 mr-1" />
      case "score":
        return <Star className="h-4 w-4 mr-1" />
      case "revenue":
        return <DollarSign className="h-4 w-4 mr-1" />
      case "nokey":
        return <ShieldCheck className="h-4 w-4 mr-1" />
    }
  }

  const getSortLabel = (type: SortType) => {
    switch (type) {
      case "overall":
        return isEnglish ? "Overall" : "総合順"
      case "score":
        return isEnglish ? "By Score" : "スコア順"
      case "revenue":
        return isEnglish ? "By Revenue" : "売上順"
      case "nokey":
        return isEnglish ? "No Key First" : "鍵なし優先"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <Star className="mr-2 h-5 w-5 text-yellow-500" />
            {isEnglish ? "Select from Favorite Properties" : "お気に入り物件から選択"}
          </div>
          <Badge variant={selectedCount >= 3 ? "default" : "outline"}>
            {isEnglish ? `${selectedCount} selected` : `${selectedCount}件選択中`}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder={isEnglish ? "Search by property name or area..." : "物件名・エリアで検索..."}
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <Tabs
              defaultValue="overall"
              value={sortType}
              onValueChange={(v) => handleSortChange(v as SortType)}
              className="w-full sm:w-auto"
            >
              <TabsList className="grid grid-cols-4 w-full">
                <TabsTrigger value="overall" className="text-xs flex items-center">
                  <ArrowUpDown className="h-3 w-3 mr-1" /> {isEnglish ? "Overall" : "総合"}
                </TabsTrigger>
                <TabsTrigger value="score" className="text-xs flex items-center">
                  <Star className="h-3 w-3 mr-1" /> {isEnglish ? "Score" : "スコア"}
                </TabsTrigger>
                <TabsTrigger value="revenue" className="text-xs flex items-center">
                  <DollarSign className="h-3 w-3 mr-1" /> {isEnglish ? "Revenue" : "売上"}
                </TabsTrigger>
                <TabsTrigger value="nokey" className="text-xs flex items-center">
                  <ShieldCheck className="h-3 w-3 mr-1" /> {isEnglish ? "No Key" : "鍵なし"}
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <div className="text-sm text-muted-foreground mb-2">
                {getSortIcon(sortType)}
                <span className="ml-1">
                  {isEnglish
                    ? `Displaying in ${getSortLabel(sortType)} order. Please select at least 3 properties for route optimization.`
                    : `${getSortLabel(sortType)}で表示しています。ルート最適化に含める物件を3件以上選択してください。`}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[400px] overflow-y-auto p-1">
                {filteredProperties.map((property) => (
                  <div
                    key={property.id}
                    className={`border rounded-md p-3 transition-colors relative ${
                      property.isSelected ? "bg-primary/5 border-primary/30" : ""
                    }`}
                  >
                    {/* スコアバッジ - 右上に表示 */}
                    <div className="absolute top-2 right-2">
                      <Badge
                        className={`${
                          property.customerScore >= 9
                            ? "bg-green-600"
                            : property.customerScore >= 8
                              ? "bg-blue-600"
                              : "bg-yellow-600"
                        }`}
                      >
                        {Math.round(property.customerScore)}/10
                      </Badge>
                    </div>

                    <div className="flex items-start space-x-2 pt-1">
                      <Checkbox
                        id={`property-${property.id}`}
                        checked={property.isSelected}
                        onCheckedChange={() => handleToggleSelect(property.id)}
                      />
                      <div className="flex-1 pr-12">
                        {" "}
                        {/* 右側にスコアバッジのスペースを確保 */}
                        <Label htmlFor={`property-${property.id}`} className="font-medium cursor-pointer">
                          {property.name}
                        </Label>
                        <div className="text-sm text-muted-foreground mt-1">{property.address}</div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="text-sm">
                            <span className="font-medium">
                              {isEnglish
                                ? `¥${(property.rent + property.ad).toLocaleString()}`
                                : `${(property.rent + property.ad).toLocaleString()}円`}
                            </span>
                            <span className="text-muted-foreground text-xs ml-1">
                              {isEnglish
                                ? `(Rent: ¥${property.rent.toLocaleString()})`
                                : `(賃料: ${property.rent.toLocaleString()}円)`}
                            </span>
                          </div>
                          {property.needsKey && (
                            <Badge variant="outline" className="flex items-center">
                              <Key className="h-3 w-3 mr-1" /> {isEnglish ? "Key Required" : "鍵必要"}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredProperties.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  {isEnglish ? "No properties match your search criteria." : "検索条件に一致する物件がありません"}
                </div>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
