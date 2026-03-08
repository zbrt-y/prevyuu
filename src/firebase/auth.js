import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  onAuthStateChanged,
} from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp, collection, query, where, getDocs, limit } from 'firebase/firestore'
import { auth, db } from './config'

async function isUsernameTaken(username) {
  const q = query(
    collection(db, 'users'),
    where('username', '==', username.toLowerCase()),
    limit(1)
  )
  const snap = await getDocs(q)
  return !snap.empty
}

const googleProvider = new GoogleAuthProvider()

// ── Sign up with email/password ───────────────────────────────────────────────
export async function registerWithEmail(email, password, displayName, username) {
  const clean = username.toLowerCase().trim()

  // Validate format
  if (!/^[a-z0-9_]{3,30}$/.test(clean)) {
    throw Object.assign(new Error('Invalid username'), { code: 'auth/invalid-username' })
  }

  // Check uniqueness BEFORE creating the auth account
  const taken = await isUsernameTaken(clean)
  if (taken) {
    throw Object.assign(new Error('Username already taken'), { code: 'auth/username-taken' })
  }

  const credential = await createUserWithEmailAndPassword(auth, email, password)
  const user = credential.user

  await updateProfile(user, { displayName })

  // Create user document in Firestore
  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    email,
    displayName,
    username: clean,
    bio: '',
    avatar: '',
    coverPhoto: '',
    location: '',
    isCreator: false,
    subscriptionPrice: 9.99,
    currency: 'USD',
    isOnline: true,
    followers: 0,
    following: 0,
    totalEarnings: 0,
    balance: 0,
    createdAt: serverTimestamp(),
    lastSeen: serverTimestamp(),
  })

  return user
}

// ── Sign in with email/password ───────────────────────────────────────────────
export async function loginWithEmail(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email, password)
  return credential.user
}

// ── Sign in with Google ───────────────────────────────────────────────────────
export async function loginWithGoogle() {
  const credential = await signInWithPopup(auth, googleProvider)
  const user = credential.user

  // Create user doc only if it doesn't exist
  const userRef = doc(db, 'users', user.uid)
  const snap = await getDoc(userRef)

  if (!snap.exists()) {
    const username = user.email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '')
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      username,
      bio: '',
      avatar: user.photoURL || '',
      coverPhoto: '',
      location: '',
      isCreator: false,
      subscriptionPrice: 9.99,
      currency: 'USD',
      isOnline: true,
      followers: 0,
      following: 0,
      totalEarnings: 0,
      balance: 0,
      createdAt: serverTimestamp(),
      lastSeen: serverTimestamp(),
    })
  }

  return user
}

// ── Sign out ──────────────────────────────────────────────────────────────────
export async function logout() {
  await signOut(auth)
}

// ── Password reset ────────────────────────────────────────────────────────────
export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email)
}

// ── Auth state listener ───────────────────────────────────────────────────────
export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback)
}
