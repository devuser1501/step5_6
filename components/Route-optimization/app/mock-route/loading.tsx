import { Loader2 } from "lucide-react"

export default function Loading() {
  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-2">内覧ルート最適化 モックページ</h1>
      <p className="text-muted-foreground mb-8">
        このページは内覧ルート最適化機能のモックです。実際のAPIとの連携はありません。
      </p>

      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-lg text-muted-foreground">ページを読み込み中...</p>
      </div>
    </div>
  )
}
