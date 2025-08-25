'use client'

import { useState, useRef } from 'react'
import { CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Upload, X, Image as ImageIcon } from 'lucide-react'
import Image from 'next/image'

interface BannerUploadProps {
  canUpload: boolean
}

export function BannerUpload({ canUpload }: BannerUploadProps) {
  const [bannerImage, setBannerImage] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file (PNG, JPG, GIF)')
        return
      }

      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB')
        return
      }

      setIsUploading(true)

      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setBannerImage(e.target?.result as string)
        setIsUploading(false)
      }
      reader.readAsDataURL(file)

      // Here you would typically upload to your server
      // uploadBannerImage(file)
    }
  }

  const removeBanner = () => {
    setBannerImage(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const triggerFileSelect = () => {
    fileInputRef.current?.click()
  }

  if (!canUpload) {
    return null
  }

  return (
    <>
      {/* Upload Button - Always visible for authorized users */}
      <div className="absolute top-4 right-4">
        <Button
          variant="outline"
          size="sm"
          className="gap-2 hover:bg-dromic-blue-50 hover:border-dromic-blue-300"
          onClick={triggerFileSelect}
          disabled={isUploading}
        >
          <Upload className="h-4 w-4" />
          {bannerImage ? 'Change Banner' : 'Upload Banner'}
        </Button>
        
        {bannerImage && (
          <Button
            variant="outline"
            size="sm"
            className="ml-2 hover:bg-red-50 hover:border-red-300"
            onClick={removeBanner}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Banner Display/Upload Area */}
      <CardContent className="pt-0 pb-6">
        {bannerImage ? (
          // Display uploaded banner
          <div className="relative rounded-lg overflow-hidden border border-neutral-300">
            <Image
              src={bannerImage}
              alt="Uploaded banner"
              width={1200}
              height={300}
              className="w-full h-48 object-cover"
            />
            <div className="absolute top-2 right-2 bg-black/50 rounded px-2 py-1">
              <span className="text-white text-xs">Current Banner</span>
            </div>
          </div>
        ) : (
          // Upload area placeholder
          <div 
            className="border-2 border-dashed border-neutral-300 rounded-lg p-8 text-center hover:border-dromic-blue-300 transition-colors cursor-pointer"
            onClick={triggerFileSelect}
          >
            {isUploading ? (
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-dromic-blue-500 mb-4"></div>
                <p className="text-sm text-neutral-600">Uploading banner...</p>
              </div>
            ) : (
              <>
                <ImageIcon className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
                <p className="text-sm text-neutral-600 mb-2">Click to upload banner image</p>
                <p className="text-xs text-neutral-500">PNG, JPG up to 10MB. Recommended size: 1200x300px</p>
              </>
            )}
          </div>
        )}
      </CardContent>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
    </>
  )
}
