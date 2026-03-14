import { useState } from 'react'
import { uploadPostMedia, uploadAvatar, uploadCover } from '../firebase/storage'
import { createPost } from '../firebase/firestore'
import { useAuth } from '../context/AuthContext'

export function useUpload() {
  const { user, profile } = useAuth()
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)

  async function submitPost({ text, file, isExclusive, exclusivePrice }) {
    if (!user) return
    setUploading(true)
    setProgress(0)
    setError(null)

    try {
      let mediaUrls = []
      let mediaTypes = []

      if (file) {
        const url = await uploadPostMedia(user.uid, file, (pct) => setProgress(pct))
        mediaUrls = [url]
        mediaTypes = [file.type.startsWith('video') ? 'video' : 'image']
      }

      await createPost(user.uid, profile, {
        text,
        mediaUrls,
        mediaTypes,
        isExclusive,
        exclusivePrice: isExclusive ? Number(exclusivePrice) : 0,
      })

      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setUploading(false)
      setProgress(0)
    }
  }

  async function changeAvatar(file) {
    if (!user) return null
    return uploadAvatar(user.uid, file)
  }

  async function changeCover(file) {
    if (!user) return null
    return uploadCover(user.uid, file)
  }

  return { submitPost, changeAvatar, changeCover, uploading, progress, error }
}
