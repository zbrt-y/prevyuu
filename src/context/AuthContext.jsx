import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthChange } from '../firebase/auth'
import { getUserProfile, updateUserProfile } from '../firebase/firestore'
import { serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'
import { doc, updateDoc } from 'firebase/firestore'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)        // Firebase Auth user
  const [profile, setProfile] = useState(null)  // Firestore user document
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthChange(async (firebaseUser) => {
      setUser(firebaseUser)

      if (firebaseUser) {
        // Mark user as online
        try {
          await updateDoc(doc(db, 'users', firebaseUser.uid), {
            isOnline: true,
            lastSeen: serverTimestamp(),
          })
        } catch { /* first login, doc may not exist yet */ }

        const profileData = await getUserProfile(firebaseUser.uid)
        setProfile(profileData)
      } else {
        setProfile(null)
      }

      setLoading(false)
    })

    // Mark offline on tab close
    const handleUnload = () => {
      if (user) {
        updateDoc(doc(db, 'users', user.uid), { isOnline: false, lastSeen: serverTimestamp() })
          .catch(() => {})
      }
    }
    window.addEventListener('beforeunload', handleUnload)

    return () => {
      unsub()
      window.removeEventListener('beforeunload', handleUnload)
    }
  }, [])

  // Refresh profile from Firestore
  async function refreshProfile() {
    if (user) {
      const data = await getUserProfile(user.uid)
      setProfile(data)
    }
  }

  const value = {
    user,
    profile,
    loading,
    refreshProfile,
    isAuthenticated: !!user,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
