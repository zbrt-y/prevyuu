import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage'
import { storage } from './config'

/**
 * Upload a file and get back its download URL + a progress callback.
 * @param {File} file
 * @param {string} path  e.g. "avatars/uid.jpg" or "posts/uid/filename.jpg"
 * @param {function} onProgress  callback(0–100)
 * @returns {Promise<string>} download URL
 */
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
      async () => {
        const url = await getDownloadURL(task.snapshot.ref)
        resolve(url)
      }
    )
  })
}

export async function uploadAvatar(uid, file, onProgress) {
  const ext = file.name.split('.').pop()
  return uploadFile(file, `avatars/${uid}.${ext}`, onProgress)
}

export async function uploadCover(uid, file, onProgress) {
  const ext = file.name.split('.').pop()
  return uploadFile(file, `covers/${uid}.${ext}`, onProgress)
}

export async function uploadPostMedia(uid, file, onProgress) {
  const ext = file.name.split('.').pop()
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
