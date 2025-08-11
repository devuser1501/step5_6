"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { AlertCircle } from "lucide-react"

interface ErrorProps {
  error: Error
  reset: () => void
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // エラーをログに記録
    console.error("ページエラー:", error)
  }, [error])

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-2">内覧ルート最適化 モックページ</h1>

      <div className="bg-red-50 border border-red-200 rounded-md p-6 my-8">
        <div className="flex items-start">
          <AlertCircle className="h-6 w-6 text-red-600 mr-3 mt-0.5" />
          <div>
            <h2 className="text-lg font-semibold text-red-800 mb-2">エラーが発生しました</h2>
            <p className="text-red-700 mb-4">
              ページの読み込み中に問題が発生しました。しばらく経ってからもう一度お試しください。
            </p>
            <Button onClick={reset} variant="outline">
              再試行する
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
