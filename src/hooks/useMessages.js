import { useState, useEffect } from 'react'
import {
  listenToChats, listenToMessages, sendMessage,
  getOrCreateChat, markMessagesRead,
} from '../firebase/firestore'
import { getUserProfile } from '../firebase/firestore'
import { useAuth } from '../context/AuthContext'

export function useChats() {
  const { user } = useAuth()
  const [chats, setChats] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const unsub = listenToChats(user.uid, async (rawChats) => {
      // Enrich each chat with the other participant's profile
      const enriched = await Promise.all(
        rawChats.map(async (chat) => {
          const otherId = chat.participants.find(p => p !== user.uid)
          const otherProfile = otherId ? await getUserProfile(otherId) : null
          return { ...chat, otherUser: otherProfile }
        })
      )
      setChats(enriched)
      setLoading(false)
    })
    return unsub
  }, [user])

  return { chats, loading }
}

export function useMessages(chatId) {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!chatId || !user) return
    const unsub = listenToMessages(chatId, (data) => {
      setMessages(data)
      setLoading(false)
      // Mark as read
      markMessagesRead(chatId, user.uid).catch(() => {})
    })
    return unsub
  }, [chatId, user])

  async function send(text, mediaUrl = null, isLocked = false, unlockPrice = 0) {
    if (!user || !chatId) return
    await sendMessage(chatId, user.uid, text, mediaUrl, isLocked, unlockPrice)
  }

  return { messages, loading, send }
}

export function useChat(otherUserId) {
  const { user } = useAuth()
  const [chatId, setChatId] = useState(null)

  useEffect(() => {
    if (!user || !otherUserId) return
    getOrCreateChat(user.uid, otherUserId).then(setChatId)
  }, [user, otherUserId])

  return chatId
}
