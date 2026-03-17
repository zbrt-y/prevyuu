import { ref, uploadBytes, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage'
import { storage } from './config'

function mimeToExt(file) {
  const map = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/heic': 'heic' }
  return map[file.type] || file.name.split('.').pop() || 'jpg'
}

// Simple upload — used for avatars/covers (no progress needed)
async function uploadSimple(file, path) {
  const storageRef = ref(storage, path)
  const snapshot = await uploadBytes(storageRef, file)
  return getDownloadURL(snapshot.ref)
}

// Resumable upload with progress — used for post media
export function uploadFile(file, path, onProgress) {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path)
    const task = uploadBytesResumable(storageRef, file)

    task.on(
      'state_changed',
      snapshot => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
        onProgress?.(pct)
      },
      reject,
      () => {
        // Wrap in try/catch so errors don't silently hang the Promise
        getDownloadURL(task.snapshot.ref).then(resolve).catch(reject)
      }
    )
  })
}

export async function uploadAvatar(uid, file) {
  const ext = mimeToExt(file)
  return uploadSimple(file, `avatars/${uid}.${ext}`)
}

export async function uploadCover(uid, file) {
  const ext = mimeToExt(file)
  return uploadSimple(file, `covers/${uid}.${ext}`)
}

export async function uploadPostMedia(uid, file, onProgress) {
  const ext = mimeToExt(file)
  const name = `${Date.now()}.${ext}`
  return uploadFile(file, `posts/${uid}/${name}`, onProgress)
}

export async function deleteFile(url) {
  try {
    const fileRef = ref(storage, url)
    await deleteObject(fileRef)
  } catch {
    // File may not exist, ignore
  }
}
