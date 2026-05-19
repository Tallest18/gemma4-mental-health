'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { ImagePlus, X, Eye } from 'lucide-react'

interface ImageUploaderProps {
  onImageSelect: (base64: string | null) => void
  selectedImage: string | null
}

export default function ImageUploader({ onImageSelect, selectedImage }: ImageUploaderProps) {
  const [preview, setPreview] = useState<string | null>(null)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      setPreview(result)
      // Extract base64 part
      const base64 = result.split(',')[1]
      onImageSelect(base64)
    }
    reader.readAsDataURL(file)
  }, [onImageSelect])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.gif'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  })

  const removeImage = () => {
    setPreview(null)
    onImageSelect(null)
  }

  if (preview || selectedImage) {
    return (
      <div className="relative inline-block">
        <div
          className="w-24 h-24 rounded-xl overflow-hidden border-2"
          style={{ borderColor: 'var(--accent-sage)' }}
        >
          <img
            src={preview || `data:image/jpeg;base64,${selectedImage}`}
            alt="Uploaded"
            className="w-full h-full object-cover"
          />
        </div>
        <button
          onClick={removeImage}
          className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center"
          style={{ background: 'var(--accent-clay)', color: 'white' }}
        >
          <X size={12} />
        </button>
        <div
          className="mt-2 text-xs flex items-center gap-1"
          style={{ color: 'var(--text-muted)' }}
        >
          <Eye size={10} />
          <span>Gemma 4 will analyze this image</span>
        </div>
      </div>
    )
  }

  return (
    <div
      {...getRootProps()}
      className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all"
      style={{
        border: `1.5px dashed ${isDragActive ? 'var(--accent-sage)' : 'var(--border)'}`,
        background: isDragActive ? 'rgba(90, 130, 90, 0.06)' : 'transparent',
        color: 'var(--text-muted)',
      }}
    >
      <input {...getInputProps()} />
      <ImagePlus size={16} />
      <span className="text-sm">
        {isDragActive ? 'Drop image here...' : 'Attach journal/image (optional)'}
      </span>
    </div>
  )
}
