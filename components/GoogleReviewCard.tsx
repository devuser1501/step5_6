"use client"

import { useState } from "react"
import { Star, Edit2, Save, ExternalLink, ToggleLeft, ToggleRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import { ReviewGateData } from "@/lib/types/move-in"
import SectionTagButtons from "@/components/SectionTagButtons"

export interface GoogleReviewCardProps {
  data: ReviewGateData
  view: "tenant" | "admin"
  onAgree: () => void
  onSave?: (diff: Partial<ReviewGateData>) => Promise<void>
  tag: "pending" | "reviewed" | "needAsk"
  onTagChange: (tag: "pending" | "reviewed" | "needAsk") => void
  onSectionTagChange?: (sectionKey: string, tag: "pending" | "reviewed" | "needAsk") => void
  sectionTags?: Record<string, "pending" | "reviewed" | "needAsk">
  onReviewSubmitted?: (success: boolean) => void
}

export default function GoogleReviewCard({ 
  data, 
  view, 
  onAgree,
  onSave,
  tag = "pending",
  onTagChange,
  onSectionTagChange = () => {},
  sectionTags = {},
  onReviewSubmitted
}: GoogleReviewCardProps) {
  const [editingField, setEditingField] = useState<string | null>(null)
  const [formData, setFormData] = useState<ReviewGateData>(data)
  const [starCount, setStarCount] = useState(data.starCount || 1)
  const [comment, setComment] = useState(data.comment || "")
  const [agreed, setAgreed] = useState(false)
  const { toast } = useToast()

  const handleEdit = (field: string) => {
    setEditingField(field)
    setFormData(data)
  }

  const handleSave = async () => {
    if (!onSave) return
    
    try {
      const diff: Partial<ReviewGateData> = {}
      Object.keys(formData).forEach(key => {
        const typedKey = key as keyof ReviewGateData
        if (formData[typedKey] !== data[typedKey]) {
          (diff as any)[typedKey] = formData[typedKey]
        }
      })
      
      if (Object.keys(diff).length > 0) {
        await onSave(diff)
        toast({
          title: "Saved",
          description: "Google Review settings updated successfully.",
        })
      }
      setEditingField(null)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save changes.",
        variant: "destructive",
      })
    }
  }

  const handleCancel = () => {
    setFormData(data)
    setEditingField(null)
  }

  const updateField = (field: keyof ReviewGateData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmitReview = async () => {
    if (starCount < 5) {
      toast({
        title: "Review Rating Required",
        description: "Please rate your experience with 5 stars to continue.",
        variant: "destructive",
      })
      return
    }

    if (!comment.trim()) {
      toast({
        title: "Comment Required",
        description: "Please add a comment about your experience.",
        variant: "destructive",
      })
      return
    }

    // Save to localStorage
    const reviewData = {
      stars: starCount,
      comment: comment.trim(),
      submitted: true
    }
    localStorage.setItem("movein-review", JSON.stringify(reviewData))

    // Update the review data with user input
    if (onSave) {
      await onSave({
        starCount,
        comment: comment.trim(),
        status: "agreed"
      })
    }

    toast({
      title: "Saved. Waiting for admin approval.",
      description: "Thank you for your 5-star review! Your feedback helps us improve.",
    })

    // Notify parent component if review is successful with 5 stars
    if (onReviewSubmitted && starCount === 5) {
      onReviewSubmitted(true)
    }
  }

  const EditableField = ({ 
    field, 
    children, 
    editComponent 
  }: { 
    field: string
    children: React.ReactNode
    editComponent: React.ReactNode 
  }) => (
    <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
      <div className="flex items-center justify-between group">
        <div className="flex-1">
          {editingField === field ? editComponent : children}
        </div>
        {editingField !== field && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEdit(field)}
            className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0 ml-2"
          >
            <Edit2 className="h-3 w-3" />
          </Button>
        )}
        {editingField === field && (
          <div className="flex gap-1 ml-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCancel}
              className="h-6 px-2 text-xs"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              className="h-6 px-2 text-xs"
            >
              <Save className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )

  const renderStars = (rating: number, interactive = false) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-5 ${
              star <= rating
                ? "text-yellow-400 fill-yellow-400"
                : "text-gray-300"
            } ${interactive ? "cursor-pointer hover:text-yellow-400" : ""}`}
            onClick={interactive ? () => setStarCount(star) : undefined}
          />
        ))}
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Star className="h-5 w-5 text-yellow-500" />
            Google Review / Googleレビュー
          </span>
          <Badge variant={data.status === "agreed" ? "default" : "secondary"}>
            {data.status === "agreed" ? "Completed / 完了" : "Pending / 保留中"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {view === "tenant" && (
          <>
            {/* Top Banner */}
            <Alert className="mb-6 border-green-200 bg-green-50">
              <Star className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                <strong>Share a 5-star Google review to unlock the utilities setup guide.</strong><br/>
                <span className="text-green-700">Google レビューで ★5 を投稿いただくと、ライフライン設定ガイドが解放されます。</span>
              </AlertDescription>
            </Alert>

            {/* Step Guide */}
            <div className="mb-6 space-y-4">
              <h3 className="font-semibold text-lg">Review Process / レビュー手順</h3>
              
              {/* Step 1 */}
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-center w-8 h-8 bg-blue-500 text-white rounded-full text-sm font-medium">
                  1
                </div>
                <div className="flex-1">
                  <p className="font-medium">Open Google Review Page</p>
                  <p className="text-sm text-gray-600 mb-3">Googleレビューページを開く</p>
                  <Button
                    onClick={() => window.open(data.reviewUrl, '_blank')}
                    className="flex items-center gap-2"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open Google Review
                  </Button>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-center w-8 h-8 bg-blue-500 text-white rounded-full text-sm font-medium">
                  2
                </div>
                <div className="flex-1">
                                        <p className="font-medium">Rate Your Experience</p>
                      <p className="text-sm text-gray-600 mb-3">体験を評価してください（★5必須）</p>
                      
                      <div className="space-y-3">
                        <div>
                          <Label className="text-sm font-medium">Your Rating / あなたの評価</Label>
                          <div className="flex items-center gap-2 mt-1">
                            {renderStars(starCount, true)}
                            <span className="text-sm text-gray-600">({starCount}/5)</span>
                          </div>
                          {starCount < 5 && (
                            <p className="text-sm text-red-600 mt-1">5 stars required to continue</p>
                          )}
                        </div>
                    
                    <div>
                      <Label htmlFor="comment" className="text-sm font-medium">
                        Comment / コメント
                      </Label>
                      <Textarea
                        id="comment"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share your experience... / ご感想をお聞かせください..."
                        className="mt-1"
                        maxLength={500}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {comment.length}/500 characters
                      </p>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <SectionTagButtons
              sectionKey="review"
              tag={tag}
              onChange={(_, newTag) => onTagChange(newTag)}
            />

            {data.starCount >= 5 && data.comment && (
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <div className="flex items-center gap-2">
                    {renderStars(data.starCount)}
                    <span className="text-sm font-medium">({data.starCount}/5)</span>
                  </div>
                </div>
                <p className="text-sm text-gray-700 mt-2">"{data.comment}"</p>
                
                {data.confirmedByAdmin ? (
                  <div className="mt-3">
                    <Badge variant="default" className="bg-green-600">
                      ✓ Review Confirmed - Utilities Setup Unlocked
                    </Badge>
                  </div>
                ) : (
                  <div className="mt-3">
                    <Badge variant="outline" className="border-yellow-500 text-yellow-700">
                      ⏳ Awaiting Admin Confirmation
                    </Badge>
                  </div>
                )}
              </div>
            )}

            <div className="mt-6 flex items-start gap-2">
              <Checkbox
                id="agree-review"
                checked={agreed}
                onCheckedChange={(checked) => setAgreed(checked === true)}
              />
              <Label htmlFor="agree-review" className="text-sm leading-5">
                I have completed the Google review process.
                <br />
                <span className="text-gray-600">Googleレビューの手続きを完了しました。</span>
              </Label>
            </div>

            <Button
              onClick={handleSubmitReview}
              disabled={starCount < 5 || !comment.trim()}
              className="w-full mt-4"
            >
              Confirm Review Completion / レビュー完了を確認
            </Button>
          </>
        )}

        {view === "admin" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold mb-4">Google Review Settings</h3>
            
            {/* Review URL */}
            <div>
              <Label htmlFor="reviewUrl" className="text-sm font-medium">
                Google Review URL / GoogleレビューURL
              </Label>
              <EditableField
                field="reviewUrl"
                editComponent={
                  <Input
                    type="url"
                    value={formData.reviewUrl}
                    onChange={(e) => updateField("reviewUrl", e.target.value)}
                    placeholder="https://maps.google.com/..."
                    className="w-full"
                  />
                }
              >
                <span className="font-medium break-all">{data.reviewUrl}</span>
              </EditableField>
            </div>

            {/* Tenant Review Status */}
            {data.starCount > 0 && data.comment && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium mb-3">Tenant Review Submission</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">Rating:</span>
                    {renderStars(data.starCount)}
                    <span className="text-sm">({data.starCount}/5)</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium">Comment:</span>
                    <p className="text-sm text-gray-700 mt-1">"{data.comment}"</p>
                  </div>
                </div>
              </div>
            )}

            {/* Admin Confirmation Toggle */}
            <div>
              <Label className="text-sm font-medium">
                Admin Confirmation / 管理者確認
              </Label>
              <EditableField
                field="confirmedByAdmin"
                editComponent={
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => updateField("confirmedByAdmin", !formData.confirmedByAdmin)}
                      className="p-0 h-auto"
                    >
                      {formData.confirmedByAdmin ? (
                        <ToggleRight className="h-6 w-6 text-green-600" />
                      ) : (
                        <ToggleLeft className="h-6 w-6 text-gray-400" />
                      )}
                    </Button>
                    <span className="text-sm">
                      {formData.confirmedByAdmin ? "Confirmed" : "Not Confirmed"}
                    </span>
                  </div>
                }
              >
                <div className="flex items-center gap-2">
                  {data.confirmedByAdmin ? (
                    <ToggleRight className="h-6 w-6 text-green-600" />
                  ) : (
                    <ToggleLeft className="h-6 w-6 text-gray-400" />
                  )}
                  <span className="font-medium">
                    {data.confirmedByAdmin ? "Confirmed" : "Not Confirmed"}
                  </span>
                </div>
              </EditableField>
              <p className="text-xs text-gray-600 mt-1">
                Enable this to unlock Utilities Setup for tenant
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
} 