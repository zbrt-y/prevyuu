import { useState, useEffect } from 'react'
import { listenToFeed, listenToUserPosts, toggleLike, isPostLiked } from '../firebase/firestore'
import { useAuth } from '../context/AuthContext'

export function useFeed() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timeout = setTimeout(() => setLoading(false), 5000)
    const unsub = listenToFeed((data) => {
      clearTimeout(timeout)
      setPosts(data)
      setLoading(false)
    })
    return () => { unsub(); clearTimeout(timeout) }
  }, [])

  return { posts, loading }
}

export function useUserPosts(uid) {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!uid) return
    const unsub = listenToUserPosts(uid, (data) => {
      setPosts(data)
      setLoading(false)
    })
    return unsub
  }, [uid])

  return { posts, loading }
}

export function useLike(postId) {
  const { user } = useAuth()
  const [liked, setLiked] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user || !postId) return
    isPostLiked(postId, user.uid).then(v => { setLiked(v); setLoading(false) })
  }, [postId, user])

  async function toggle() {
    if (!user) return
    const nowLiked = await toggleLike(postId, user.uid)
    setLiked(nowLiked)
  }

  return { liked, toggle, loading }
}
