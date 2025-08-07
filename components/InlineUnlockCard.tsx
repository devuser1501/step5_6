"use client"

import { useEffect } from 'react'

interface InlineUnlockCardProps {
  favorites: number
  unlock: 'locked' | 'pending' | 'unlocked'
  onExpand: () => void
}

export default function InlineUnlockCard({ 
  favorites, 
  unlock, 
  onExpand 
}: InlineUnlockCardProps) {
  // Don't render if unlocked (server handles transition)
  if (unlock === 'unlocked') {
    return null
  }

  const isStateB = favorites >= 6

  // Analytics
  useEffect(() => {
    console.log('eligibility.inline_card_impression')
  }, [])

  const handleKeepBrowsing = () => {
    console.log('eligibility.inline_card_click_keep_browsing')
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
      {/* Label */}
      <div className="text-xs font-medium text-blue-600 mb-2">
        {isStateB ? '内覧準備 / Viewing Prep' : 'アシスト / Assist'}
      </div>

      {/* Heading */}
      <h3 className="text-lg font-semibold text-gray-900 mb-3">
        {isStateB 
          ? '次のステップの準備OK / Ready for next steps'
          : '計画をスムーズに / Make planning smoother'
        }
      </h3>

             {/* Body */}
       <div className="text-sm text-gray-700 mb-4 leading-relaxed">
         {isStateB ? (
           <>
             <div className="font-medium">
               候補が揃いました。次のステップに進むため、本人確認を一度だけ行います。
             </div>
             <div className="mt-2 text-gray-600">
               With your shortlist ready, a one-time ID check keeps the next steps smooth.
             </div>
           </>
         ) : (
           <>
             <div className="font-medium">
               お気に入りをあと数件（目安：6件以上）集めましょう。今 在留カード／CoE／パスポート を事前登録しておくと、後の進行が速くなります。
             </div>
             <div className="mt-2 text-gray-600">
               Add a few favorites (aim for 6+). If you pre-register a Residence Card, CoE, or passport ID page now, later steps go faster.
             </div>
           </>
         )}
       </div>

      {/* Points */}
      <div className="text-xs text-blue-700 mb-4 font-medium">
        予約が早い · 候補整理がラク · 手続きが一画面で進む / Faster scheduling · Smarter shortlisting · One-flow paperwork
      </div>

      {/* CTAs */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={handleKeepBrowsing}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            物件選びを続ける / Keep choosing homes
          </button>
          
          <button 
            onClick={handleFastTrack}
            className="border border-blue-300 text-blue-700 hover:bg-blue-50 px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            本人確認を事前登録（任意） / Pre-register ID (optional)
          </button>
        </div>
      </div>

      {/* Note */}
      <div className="text-xs text-gray-500 mt-4">
        確認は通常1営業日以内。内覧・審査前には提出必須です。 / Review in ~1 business day. ID is required before viewing & screening.
      </div>

      {/* Status for pending */}
      {unlock === 'pending' && (
        <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md">
          <div className="text-sm text-amber-800 font-medium">
            確認中（~1営業日） / Under review (~1 business day)
          </div>
        </div>
      )}
    </div>
  )
} 