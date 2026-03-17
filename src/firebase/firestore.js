import {
  collection, doc, getDoc, getDocs, setDoc, addDoc,
  updateDoc, deleteDoc, query, where, orderBy, limit,
  onSnapshot, serverTimestamp, arrayUnion, arrayRemove,
  increment, writeBatch, startAfter,
} from 'firebase/firestore'
import { db } from './config'

// ─────────────────────────────────────────────────────────────────────────────
// USERS
// ─────────────────────────────────────────────────────────────────────────────

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export async function getUserByUsername(username) {
  const q = query(
    collection(db, 'users'),
    where('username', '==', username.toLowerCase()),
    limit(1)
  )
  const snap = await getDocs(q)
  if (snap.empty) return null
  return { id: snap.docs[0].id, ...snap.docs[0].data() }
}

export async function updateUserProfile(uid, data) {
  await updateDoc(doc(db, 'users', uid), { ...data, updatedAt: serverTimestamp() })
}

export function listenToUser(uid, callback) {
  return onSnapshot(doc(db, 'users', uid), snap => {
    callback(snap.exists() ? { id: snap.id, ...snap.data() } : null)
  })
}

export async function searchUsers(queryStr) {
  // Firestore doesn't support full-text search natively.
  // This does a prefix match on displayName (works for short queries).
  const end = queryStr + '\uf8ff'
  const q = query(
    collection(db, 'users'),
    where('displayName', '>=', queryStr),
    where('displayName', '<=', end),
    limit(20)
  )
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

// ─────────────────────────────────────────────────────────────────────────────
// POSTS
// ─────────────────────────────────────────────────────────────────────────────

export async function createPost(authorId, authorProfile, data) {
  const ref = await addDoc(collection(db, 'posts'), {
    authorId,
    authorName: authorProfile?.displayName || '',
    authorHandle: '@' + (authorProfile?.username || ''),
    authorAvatar: authorProfile?.avatar || '',
    text: data.text || '',
    mediaUrls: data.mediaUrls || [],
    mediaTypes: data.mediaTypes || [],
    isExclusive: data.isExclusive || false,
    exclusivePrice: data.exclusivePrice || 0,
    likes: 0,
    comments: 0,
    createdAt: serverTimestamp(),
  })
  return ref.id
}

export function listenToFeed(callback, pageSize = 20) {
  const q = query(
    collection(db, 'posts'),
    orderBy('createdAt', 'desc'),
    limit(pageSize)
  )
  return onSnapshot(
    q,
    snap => { callback(snap.docs.map(d => ({ id: d.id, ...d.data() }))) },
    () => callback([])
  )
}

export function listenToUserPosts(uid, callback) {
  const q = query(
    collection(db, 'posts'),
    where('authorId', '==', uid),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  })
}

export async function deletePost(postId) {
  await deleteDoc(doc(db, 'posts', postId))
}

// ─────────────────────────────────────────────────────────────────────────────
// LIKES
// ─────────────────────────────────────────────────────────────────────────────

export async function toggleLike(postId, userId) {
  const likeRef = doc(db, 'posts', postId, 'likes', userId)
  const snap = await getDoc(likeRef)
  const postRef = doc(db, 'posts', postId)

  if (snap.exists()) {
    await deleteDoc(likeRef)
    await updateDoc(postRef, { likes: increment(-1) })
    return false // unliked
  } else {
    await setDoc(likeRef, { userId, createdAt: serverTimestamp() })
    await updateDoc(postRef, { likes: increment(1) })
    return true // liked
  }
}

export async function isPostLiked(postId, userId) {
  const snap = await getDoc(doc(db, 'posts', postId, 'likes', userId))
  return snap.exists()
}

// ─────────────────────────────────────────────────────────────────────────────
// COMMENTS
// ─────────────────────────────────────────────────────────────────────────────

export async function addComment(postId, authorId, text) {
  await addDoc(collection(db, 'posts', postId, 'comments'), {
    authorId,
    text,
    createdAt: serverTimestamp(),
  })
  await updateDoc(doc(db, 'posts', postId), { comments: increment(1) })
}

export function listenToComments(postId, callback) {
  const q = query(
    collection(db, 'posts', postId, 'comments'),
    orderBy('createdAt', 'asc')
  )
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// SUBSCRIPTIONS
// ─────────────────────────────────────────────────────────────────────────────

export async function subscribe(subscriberId, creatorId, price, currency = 'USD') {
  const subId = `${subscriberId}_${creatorId}`
  await setDoc(doc(db, 'subscriptions', subId), {
    subscriberId,
    creatorId,
    status: 'active',
    price,
    currency,
    startDate: serverTimestamp(),
    endDate: null,
    createdAt: serverTimestamp(),
  })
  // Increment follower/following counts
  const batch = writeBatch(db)
  batch.update(doc(db, 'users', creatorId), { followers: increment(1) })
  batch.update(doc(db, 'users', subscriberId), { following: increment(1) })
  await batch.commit()

  // Add notification for creator
  await addNotification(creatorId, {
    type: 'subscribe',
    fromUserId: subscriberId,
    message: 'subscribed to you',
  })
}

export async function unsubscribe(subscriberId, creatorId) {
  const subId = `${subscriberId}_${creatorId}`
  await updateDoc(doc(db, 'subscriptions', subId), { status: 'cancelled' })
  const batch = writeBatch(db)
  batch.update(doc(db, 'users', creatorId), { followers: increment(-1) })
  batch.update(doc(db, 'users', subscriberId), { following: increment(-1) })
  await batch.commit()
}

export async function isSubscribed(subscriberId, creatorId) {
  const snap = await getDoc(doc(db, 'subscriptions', `${subscriberId}_${creatorId}`))
  return snap.exists() && snap.data().status === 'active'
}

export function listenToSubscribers(creatorId, callback) {
  const q = query(
    collection(db, 'subscriptions'),
    where('creatorId', '==', creatorId),
    where('status', '==', 'active'),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────────────────────────────────────

export async function addNotification(userId, data) {
  await addDoc(collection(db, 'notifications', userId, 'items'), {
    ...data,
    read: false,
    createdAt: serverTimestamp(),
  })
}

export function listenToNotifications(userId, callback) {
  const q = query(
    collection(db, 'notifications', userId, 'items'),
    orderBy('createdAt', 'desc'),
    limit(50)
  )
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  })
}

export async function markNotificationRead(userId, notifId) {
  await updateDoc(
    doc(db, 'notifications', userId, 'items', notifId),
    { read: true }
  )
}

export async function markAllNotificationsRead(userId) {
  const q = query(
    collection(db, 'notifications', userId, 'items'),
    where('read', '==', false)
  )
  const snap = await getDocs(q)
  const batch = writeBatch(db)
  snap.docs.forEach(d => batch.update(d.ref, { read: true }))
  await batch.commit()
}

// ─────────────────────────────────────────────────────────────────────────────
// MESSAGES / CHATS
// ─────────────────────────────────────────────────────────────────────────────

export async function getOrCreateChat(uid1, uid2) {
  // Chat ID is always sorted to be deterministic
  const chatId = [uid1, uid2].sort().join('_')
  const chatRef = doc(db, 'chats', chatId)
  const snap = await getDoc(chatRef)

  if (!snap.exists()) {
    await setDoc(chatRef, {
      participants: [uid1, uid2],
      lastMessage: '',
      lastMessageTime: serverTimestamp(),
      createdAt: serverTimestamp(),
    })
  }
  return chatId
}

export function listenToChats(uid, callback) {
  const q = query(
    collection(db, 'chats'),
    where('participants', 'array-contains', uid),
    orderBy('lastMessageTime', 'desc')
  )
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  })
}

export async function sendMessage(chatId, senderId, text, mediaUrl = null, isLocked = false, unlockPrice = 0) {
  const msgRef = await addDoc(collection(db, 'chats', chatId, 'messages'), {
    senderId,
    text,
    mediaUrl,
    isLocked,
    unlockPrice,
    readBy: [senderId],
    createdAt: serverTimestamp(),
  })

  await updateDoc(doc(db, 'chats', chatId), {
    lastMessage: isLocked ? '🔒 Locked content' : text,
    lastMessageTime: serverTimestamp(),
  })

  return msgRef.id
}

export function listenToMessages(chatId, callback) {
  const q = query(
    collection(db, 'chats', chatId, 'messages'),
    orderBy('createdAt', 'asc')
  )
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  })
}

export async function markMessagesRead(chatId, userId) {
  const q = query(
    collection(db, 'chats', chatId, 'messages'),
    where('readBy', 'not-in', [[userId]])
  )
  const snap = await getDocs(q)
  const batch = writeBatch(db)
  snap.docs.forEach(d => {
    if (!d.data().readBy.includes(userId)) {
      batch.update(d.ref, { readBy: arrayUnion(userId) })
    }
  })
  await batch.commit()
}

// ─────────────────────────────────────────────────────────────────────────────
// WITHDRAWALS
// ─────────────────────────────────────────────────────────────────────────────

export async function requestWithdrawal(userId, amount) {
  const userSnap = await getDoc(doc(db, 'users', userId))
  const balance = userSnap.data()?.balance || 0

  if (amount > balance) throw new Error('Insufficient balance')

  await addDoc(collection(db, 'withdrawals'), {
    userId,
    amount,
    status: 'pending',
    requestedAt: serverTimestamp(),
  })

  await updateDoc(doc(db, 'users', userId), {
    balance: increment(-amount),
  })
}

export function listenToWithdrawals(userId, callback) {
  const q = query(
    collection(db, 'withdrawals'),
    where('userId', '==', userId),
    orderBy('requestedAt', 'desc')
  )
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  })
}
