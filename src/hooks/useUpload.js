import { useState } from 'react'
import { createPost } from '../firebase/firestore'
import { useAuth } from '../context/AuthContext'

// Resize + compress an image file → base64 dataURL (no Firebase Storage needed)
function resizeImageFile(file, maxW = 1080, maxH = 1080, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      let { width, height } = img
      if (width > maxW || height > maxH) {
        const ratio = Math.min(maxW / width, maxH / height)
        width = Math.round(width * ratio)
        height = Math.round(height * ratio)
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d').drawImage(img, 0, 0, width, height)
      resolve(canvas.toDataURL('image/jpeg', quality))
    }
    img.onerror = reject
    img.src = url
  })
}

export function useUpload() {
  const { user, profile } = useAuth()
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)

  async function submitPost({ text, file, isExclusive, exclusivePrice }) {
    if (!user) return false
    setUploading(true)
    setProgress(0)
    setError(null)

    try {
      let mediaUrls = []
      let mediaTypes = []

      if (file) {
        if (file.type.startsWith('image/')) {
          // Convert image to base64 — same approach as profile photos, no Storage needed
          setProgress(30)
          const dataUrl = await resizeImageFile(file)
          setProgress(80)
          mediaUrls = [dataUrl]
          mediaTypes = ['image']
        } else if (file.type.startsWith('video/')) {
          // Read video as base64 dataURL directly
          setProgress(20)
          const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = e => resolve(e.target.result)
            reader.onerror = reject
            reader.onprogress = e => {
              if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 70) + 10)
            }
            reader.readAsDataURL(file)
          })
          setProgress(90)
          mediaUrls = [dataUrl]
          mediaTypes = ['video']
        }
      }

      setProgress(95)
      await createPost(user.uid, profile, {
        text,
        mediaUrls,
        mediaTypes,
        isExclusive,
        exclusivePrice: isExclusive ? Number(exclusivePrice) : 0,
      })
      setProgress(100)

      return true
    } catch (err) {
      setError(err.message || 'Failed to post. Please try again.')
      return false
    } finally {
      setUploading(false)
      setProgress(0)
    }
  }

  return { submitPost, uploading, progress, error }
}
