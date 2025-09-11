# n8n ワークフロー概要

## 🎯 目的
前日または当日の不動産内覧予約を効率化。鍵受け取りや顧客の特殊な要求にも対応し、**迅速な微調整、混乱ゼロ**を実現。

## 🔧 使用API
- **ODPT API**: 電車の運行状況・メタデータ取得
- **Google Maps Directions/Distance Matrix**: ルート計算
- **制約**: `transit = 電車+地下鉄のみ`（バス除外）+ 徒歩

## ⏰ タイミング戦略
- **1番目の物件**: 16:00開始固定、15:45到着目標
- **出発時刻**: 15:45から逆算して自宅出発時刻を計算
- **帰宅時刻**: 3番目の内覧後の自宅到着時刻を計算

## 🔑 鍵管理
- 鍵が必要な物件: その物件の前に**鍵受け取りを挿入**
- **鍵返却**: 最終ステップとして計画（期限なし）

## 🏠 物件選定ルール
**候補から正確に3物件を選択:**
1. お気に入り**4または5**のみ（4=ロングリスト、**5=内覧希望**）
2. **優先順位**: 5優先 → 推定収益高 → 鍵なし優先
3. **例外**: 1番目に収益が大幅に向上する**お気に入り5の鍵あり物件**を許可

## 📋 n8nワークフロー手順

### 1. 物件選定
```javascript
// 候補物件をフィルタ・ソート
const filtered = candidates.filter(p => [4,5].includes(p.favorite_rating))
const sorted = filtered.sort((a, b) => {
  if (a.favorite_rating !== b.favorite_rating) return b.favorite_rating - a.favorite_rating
  if (a.estimated_revenue !== b.estimated_revenue) return b.estimated_revenue - a.estimated_revenue
  return a.key_pickup_required ? 1 : -1  // keyless優先
})
const selected = sorted.slice(0, 3)
```

### 2. 鍵受け取りステップ挿入
```javascript
// 鍵が必要な物件の前に10分の鍵受け取り時間を挿入
selected.forEach(property => {
  if (property.key_pickup_required) {
    // 物件近くの鍵オフィスを検索・挿入
    insertKeyPickup(property)
  }
})
```

### 3. ルート計算（Google Maps）
```javascript
// 1. 自宅 → (鍵?) → 物件1（15:45到着目標、逆算）
const route1 = await googleMaps.directions({
  destination: property1.address,
  arrival_time: "2025-01-15T15:45:00+09:00",
  mode: "transit"
})

// 2. 物件間移動（電車+徒歩のみ）
// 3. 各区間に+10分バッファ追加
```

### 4. 内覧時間枠
- **1番目**: 16:00-16:20（固定）
- **2・3番目**: 到着時刻（5分単位で繰り上げ）から20分間
- **電話予約用**: プランA（提案時刻）、プランB（+15分）

### 5. 鍵返却 & 帰宅
```javascript
// 鍵を受け取った場合、最後に返却ステップ追加
if (keyPickupRequired) {
  addKeyReturnStep()
}
// 最終物件 → 自宅のルート計算
const homeRoute = await googleMaps.directions({
  origin: lastProperty.address,
  destination: homeAddress,
  mode: "transit"
})
```

### 6. JSONビルド & フォーマット
```javascript
const scheduleJson = {
  date: targetDate,
  origin: homeAddress,
  depart_home_time: calculatedDepartTime,
  legs: allTransportLegs,
  stops: selectedProperties,
  phoneSlots: planAandB,
  keyReturn: keyReturnStep,
  home_eta_after_last: calculatedHomeETA,
  warnings: riskFactors
}

// LLMフォーマッターに送信
const formattedSchedule = await openai.complete(formatterPrompt, {schedule_json: scheduleJson})
```

## 🚫 重要な制約
- **LLMの役割**: フォーマットのみ。ルート計算やAPI呼び出しは行わない
- **データ整合性**: JSONの時刻・住所を変更禁止
- **バス除外**: 公共交通は電車・地下鉄のみ
- **バッファ戦略**: 全移動に+10分、確定的に追加

## 📞 アウトプット要件
1. **結論ファースト**: 予約時間を最上位に表示
2. **視覚的整理**: アイコン・区切り線で構造化
3. **実用性**: 管理会社への電話で使える形式
4. **バリエーション**: プランA/B両方提供

## 🔄 エラーハンドリング
- API障害時のフォールバック戦略
- 鍵オフィス営業時間外の対応
- 交通遅延時の代替ルート
- 物件キャンセル時の即時再計算
