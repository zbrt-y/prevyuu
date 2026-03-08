import { useState, useEffect } from 'react'
import { listenToNotifications, markNotificationRead, markAllNotificationsRead } from '../firebase/firestore'
import { useAuth } from '../context/AuthContext'

export function useNotifications() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const unsub = listenToNotifications(user.uid, (data) => {
      setNotifications(data)
      setLoading(false)
    })
    return unsub
  }, [user])

  const unreadCount = notifications.filter(n => !n.read).length

  async function markRead(notifId) {
    if (!user) return
    await markNotificationRead(user.uid, notifId)
  }

  async function markAllRead() {
    if (!user) return
    await markAllNotificationsRead(user.uid)
  }

  return { notifications, unreadCount, loading, markRead, markAllRead }
}
