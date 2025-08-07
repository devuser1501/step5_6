"use client"

import { useEffect } from 'react'

interface InlineUnlockCardProps {
  unlock: 'locked' | 'pending' | 'unlocked'
  onExpand: () => void
}

export default function InlineUnlockCard({ 
  unlock, 
  onExpand 
}: InlineUnlockCardProps) {
  // Don't render if unlocked (server handles transition)
  if (unlock === 'unlocked') {
    return null
  }

  // Analytics
  useEffect(() => {
    console.log('eligibility.inline_card_impression')
  }, [])

  const handleKeepBrowsing = () => {
    console.log('eligibility.inline_card_click_keep')
    // No navigation - stay on current page
  }

  const handleFastTrack = () => {
    console.log('eligibility.inline_card_click_fasttrack')
    onExpand()
  }

  const handleHelp = () => {
    window.open('https://example.com/why-we-ask', '_blank')
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 my-6">
      {/* New card body */}
      <div className="text-sm text-gray-700 mb-4 leading-relaxed">
        <strong>Next step 🚀</strong><br/>
        <strong>Smooth viewing prep</strong><br/><br/>

        1. <a href="https://www.athearth.com/account/favorites" className="text-blue-600 hover:text-blue-800 underline">Add &amp; score 6+ favourites ⭐</a><br/><br/>

        2. Pre-register your ID now so we can begin property checks right away<br/><br/>

        3. Our team 📞 calls each property and notifies you here or by email 📧<br/><br/>

        🔒 ID verification is required before viewing &amp; screening.<br/><br/>
        
        <em className="text-gray-500 text-xs">Malicious fake registrations may be reported to the relevant authorities.</em><br/><br/>

        <hr className="my-4 border-gray-300"/><br/>

        <strong>次のステップ 🚀</strong><br/>
        <strong>内覧準備をもっとスムーズに</strong><br/><br/>

        1. <a href="https://www.athearth.com/account/favorites" className="text-blue-600 hover:text-blue-800 underline">お気に入りを 6 件以上選んで ★スコア</a><br/><br/>

        2. 本人確認を事前登録すると、物件可否チェックをすぐ開始できます<br/><br/>

        3. スタッフが 📞 各物件に確認し、結果を この画面／📧 メール でお知らせ<br/><br/>

        🔒 内覧・審査前には本人確認が必須です。<br/><br/>
        
        <em className="text-gray-500 text-xs">悪質な虚偽登録が判明した場合、所管機関へ報告することがあります。</em><br/><br/>
      </div>

      {/* CTAs */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={handleFastTrack}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
Pre-register ID (optional)<br/>本人確認を事前登録する（任意）
          </button>
        </div>
      </div>

      {/* Status for pending */}
      {unlock === 'pending' && (
        <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md">
          <div className="text-sm text-amber-800 font-medium">
            確認中 / Under review
          </div>
        </div>
      )}
    </div>
  )
} 