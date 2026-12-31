"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

export type UserRole = "employee" | "technician" | "admin"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  department?: string
  phone?: string
}

/**
 * Authentification de démonstration : les comptes vivent dans le navigateur,
 * mots de passe en clair. À remplacer par un vrai backend avant toute mise en production.
 */
interface StoredUser extends User {
  password: string
}

export type ProfileUpdate = Pick<User, "name" | "email" | "department" | "phone">

interface AuthContextType {
  user: User | null
  /** Tous les comptes connus, sans leurs mots de passe. */
  users: User[]
  login: (email: string, password: string, remember?: boolean) => Promise<boolean>
  register: (email: string, password: string, name: string, role: UserRole) => Promise<boolean>
  /** Renvoie false si l'email est déjà utilisé par un autre compte. */
  updateProfile: (updates: ProfileUpdate) => boolean
  logout: () => void
  isLoading: boolean
}

const SESSION_KEY = "itsupport.session.v1"
const USERS_KEY = "itsupport.users.v1"

const DEMO_USERS: StoredUser[] = [
  { id: "1", email: "employee@demo.com", password: "password", name: "Jean Dupont", role: "employee" },
  { id: "2", email: "tech@demo.com", password: "password", name: "Marie Martin", role: "technician" },
  { id: "3", email: "admin@demo.com", password: "password", name: "Admin User", role: "admin" },
]

const normalizeEmail = (email: string) => email.trim().toLowerCase()

function toPublicUser(account: StoredUser): User {
  const { id, email, name, role, department, phone } = account
  return { id, email, name, role, department, phone }
}

function loadUsers(): StoredUser[] {
  try {
    const saved = localStorage.getItem(USERS_KEY)
    if (saved) return JSON.parse(saved) as StoredUser[]
  } catch {
    // Données illisibles : on repart des comptes de démonstration.
  }
  return DEMO_USERS
}

/** La session ne contient que l'identifiant ; le profil est toujours relu depuis les comptes. */
function loadSessionUser(): User | null {
  const id = sessionStorage.getItem(SESSION_KEY) ?? localStorage.getItem(SESSION_KEY)
  const account = loadUsers().find((item) => item.id === id)
  return account ? toPublicUser(account) : null
}

const simulateNetwork = () => new Promise((resolve) => setTimeout(resolve, 400))

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const refresh = () => {
      setUser(loadSessionUser())
      setUsers(loadUsers().map(toPublicUser))
    }
    refresh()
    setIsLoading(false)

    window.addEventListener("storage", refresh)
    return () => window.removeEventListener("storage", refresh)
  }, [])

  const saveUsers = (accounts: StoredUser[]) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(accounts))
    setUsers(accounts.map(toPublicUser))
  }

  const openSession = (account: StoredUser, remember: boolean) => {
    sessionStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(SESSION_KEY)
    const storage = remember ? localStorage : sessionStorage
    storage.setItem(SESSION_KEY, account.id)
    setUser(toPublicUser(account))
  }

  const login = async (email: string, password: string, remember = true) => {
    setIsLoading(true)
    await simulateNetwork()
    const account = loadUsers().find((item) => item.email === normalizeEmail(email) && item.password === password)
    if (account) openSession(account, remember)
    setIsLoading(false)
    return Boolean(account)
  }

  const register = async (email: string, password: string, name: string, role: UserRole) => {
    setIsLoading(true)
    await simulateNetwork()
    const accounts = loadUsers()
    const isAvailable = !accounts.some((item) => item.email === normalizeEmail(email))
    if (isAvailable) {
      const account: StoredUser = {
        id: `u-${Date.now()}`,
        email: normalizeEmail(email),
        password,
        name: name.trim(),
        role,
      }
      saveUsers([...accounts, account])
      openSession(account, true)
    }
    setIsLoading(false)
    return isAvailable
  }

  const updateProfile = (updates: ProfileUpdate) => {
    if (!user) return false
    const email = normalizeEmail(updates.email)
    const accounts = loadUsers()
    if (accounts.some((item) => item.id !== user.id && item.email === email)) return false
    saveUsers(accounts.map((item) => (item.id === user.id ? { ...item, ...updates, email } : item)))
    setUser({ ...user, ...updates, email })
    return true
  }

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, users, login, register, updateProfile, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth doit être utilisé dans un AuthProvider")
  return context
}
