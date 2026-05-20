'use client'
import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { ImagePlus, X, ScanEye } from 'lucide-react'

interface Props {
  onImageSelect: (base64: string | null) => void
  selectedImage: string | null
}

export default function ImageUploader({ onImageSelect, selectedImage }: Props) {
  const [preview, setPreview] = useState<string | null>(null)

  const onDrop = useCallback((files: File[]) => {
    const file = files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      setPreview(result)
      onImageSelect(result.split(',')[1])
    }
    reader.readAsDataURL(file)
  }, [onImageSelect])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  })

  const remove = () => { setPreview(null); onImageSelect(null) }

  if (preview || selectedImage) return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <div className="w-16 h-16 rounded-xl overflow-hidden" style={{ border: '2px solid var(--green)' }}>
          <img src={preview ?? `data:image/jpeg;base64,${selectedImage}`} alt="" className="w-full h-full object-cover" />
        </div>
        <button onClick={remove}
          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center"
          style={{ background: 'var(--rose)', color: '#fff' }}>
          <X size={10} />
        </button>
      </div>
      <div className="text-xs" style={{ color: 'var(--ink-3)' }}>
        <div className="flex items-center gap-1 font-semibold" style={{ color: 'var(--green)' }}>
          <ScanEye size={12} /> Image attached
        </div>
        <div>MindBridge will analyze it alongside your words</div>
      </div>
    </div>
  )

  return (
    <div {...getRootProps()} className="flex items-center gap-2 px-4 py-2.5 rounded-xl cursor-pointer transition-all"
      style={{
        border: `1.5px dashed ${isDragActive ? 'var(--green)' : 'var(--border)'}`,
        background: isDragActive ? 'var(--green-light)' : 'transparent',
        color: 'var(--ink-4)',
      }}>
      <input {...getInputProps()} />
      <ImagePlus size={15} />
      <span className="text-sm">{isDragActive ? 'Drop it here...' : 'Attach an image — journal, artwork, anything (optional)'}</span>
    </div>
  )
}
