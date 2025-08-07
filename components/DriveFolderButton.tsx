"use client"

import { ExternalLink, FolderOpen } from "lucide-react"
import { Button } from "@/components/ui/button"

interface DriveFolderButtonProps {
  url: string
}

export default function DriveFolderButton({ url }: DriveFolderButtonProps) {
  if (!url) return null

  return (
    <Button
      variant="outline"
      className="w-full mb-6 h-12 rounded-xl border-2 border-blue-200 hover:border-blue-300 hover:bg-blue-50"
      onClick={() => window.open(url, '_blank')}
    >
      <FolderOpen className="w-5 h-5 mr-2 text-blue-600" />
      <span className="font-medium text-blue-700">Drive Folder</span>
      <ExternalLink className="w-4 h-4 ml-2 text-blue-500" />
    </Button>
  )
} 