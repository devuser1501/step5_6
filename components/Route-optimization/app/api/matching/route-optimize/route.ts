// app/api/matching/route-optimize/route.ts
import { NextResponse } from "next/server"
import { routeOptimizerService } from "@/lib/services/routeOptimizerService"
import type { RouteOptimizationParams } from "@/types/routeOptimization"

export async function POST(request: Request) {
  try {
    // リクエストボディからパラメータを取得
    const params: RouteOptimizationParams = await request.json()

    // パラメータのバリデーション
    if (!params.startTime || !params.endTime) {
      return NextResponse.json({ error: "開始時間と終了時間は必須です" }, { status: 400 })
    }

    // ルート最適化サービスを呼び出し
    const routes = await routeOptimizerService.getOptimizedRoutes(params)

    // 結果を返す
    return NextResponse.json({ routes })
  } catch (error) {
    console.error("Route optimization API error:", error)
    return NextResponse.json({ error: "ルート最適化中にエラーが発生しました" }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const routeId = searchParams.get("id")

    if (!routeId) {
      return NextResponse.json({ error: "ルートIDが指定されていません" }, { status: 400 })
    }

    const route = await routeOptimizerService.getRouteById(routeId)

    if (!route) {
      return NextResponse.json({ error: "指定されたIDのルートが見つかりません" }, { status: 404 })
    }

    return NextResponse.json({ route })
  } catch (error) {
    console.error("Route detail API error:", error)
    return NextResponse.json({ error: "ルート詳細の取得中にエラーが発生しました" }, { status: 500 })
  }
}
