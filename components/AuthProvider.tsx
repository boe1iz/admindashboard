'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { auth, db } from '@/lib/firebase'
import { onAuthStateChanged, User } from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'

// Helper to get a cookie by name
function getCookie(name: string) {
  if (typeof document === 'undefined') return null
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop()?.split(';').shift()
  return null
}

interface AuthContextType {
  user: User | null
  isAdmin: boolean
  isClient: boolean
  loading: boolean
  refreshAuth: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAdmin: false,
  isClient: false,
  loading: true,
  refreshAuth: async () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const [loading, setLoading] = useState(true)

  // Move the session resolver to a reusable function
  const resolveSession = async (firebaseUser: User) => {
    // Check if browser-session is authorized via cookie (persists across tabs)
    // or legacy sessionStorage (per-tab)
    const isAuthorized = getCookie('tab_auth_granted') === '1' || sessionStorage.getItem('tab_auth_granted') === '1'

    if (!isAuthorized) {
      setUser(null)
      setIsAdmin(false)
      setIsClient(false)
      setLoading(false)
      return
    }

    setLoading(true)
    setUser(firebaseUser)
    try {
      // 1. Check for Admin status
      const adminDoc = await getDoc(doc(db, 'admin_users', firebaseUser.uid))
      const isUserAdmin = adminDoc.exists()
      setIsAdmin(isUserAdmin)

      // 2. Profile Sync (Ensure document exists in 'clients' for EVERYONE)
      const clientRef = doc(db, 'clients', firebaseUser.uid)
      const clientDoc = await getDoc(clientRef)

      if (!clientDoc.exists()) {
        await setDoc(clientRef, {
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'New User',
          email: firebaseUser.email?.toLowerCase() || '',
          is_active: true,
          created_at: serverTimestamp(),
          updated_at: serverTimestamp(),
          notes: ''
        })
      }

      // 3. Set Client status (If not admin, they are a client)
      setIsClient(!isUserAdmin)

    } catch (error) {
      console.error('Auth sync error:', error)
    } finally {
      setLoading(false)
    }
  }

  const refreshAuth = async () => {
    if (auth.currentUser) {
      await resolveSession(auth.currentUser)
    } else {
      setLoading(false)
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        await resolveSession(firebaseUser)
      } else {
        setUser(null)
        setIsAdmin(false)
        setLoading(false)
      }
    })

    return () => {
      unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, isAdmin, isClient, loading, refreshAuth }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
