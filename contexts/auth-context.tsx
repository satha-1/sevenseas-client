"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import axios from 'axios'
import { useRouter } from "next/navigation"
import { User, Permission, UserRole } from "@/types/User"
import { safeLocalStorage } from "@/lib/safeLocalStorage"

const API_URL = process.env.NEXT_PUBLIC_API_URL

type AuthContextType = {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  hasPermission: (permission: Permission) => boolean
  hasRole: (role: UserRole) => boolean
  getAllUsers: () => Promise<User[]>
  getUserById: (userId: string) => Promise<User | null>
  updateUser: (userData: Partial<User>) => Promise<void>
  refreshUser: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Define role-based permissions
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  super_admin: [
    "view_dashboard",
    "view_analytics",
    "view_all_sites",
    "view_assigned_sites",
    "manage_sites",
    "create_site",
    "edit_site",
    "delete_site",
    "view_all_agreements",
    "view_assigned_agreements",
    "manage_agreements",
    "create_agreement",
    "edit_agreement",
    "delete_agreement",
    "approve_agreement",
    "view_users",
    "manage_users",
    "create_user",
    "edit_user",
    "delete_user",
    "assign_roles",
    "view_clients",
    "create_client",
    "edit_client",
    "delete_client",
    "view_teams",
    "manage_teams",
    "create_team",
    "edit_team",
    "delete_team",
    "assign_teams",
    "view_reports",
    "view_team_reports",
    "view_personal_reports",
    "export_reports",
    "view_settings",
    "manage_settings",
    "system_configuration",
  ],
  admin: [
    "view_dashboard",
    "view_analytics",
    "view_all_sites",
    "view_assigned_sites",
    "manage_sites",
    "create_site",
    "edit_site",
    "view_all_agreements",
    "view_assigned_agreements",
    "manage_agreements",
    "create_agreement",
    "edit_agreement",
    "approve_agreement",
    "view_users",
    "manage_users",
    "create_user",
    "edit_user",
    "delete_user",
    "view_clients",
    "create_client",
    "edit_client",
    "delete_client",
    "view_teams",
    "manage_teams",
    "create_team",
    "edit_team",
    "assign_teams",
    "view_reports",
    "view_team_reports",
    "export_reports",
    "view_settings",
    "manage_settings",
  ],
  sales_manager: [
    "view_dashboard",
    "view_analytics",
    "view_all_sites",
    "view_assigned_sites",
    "manage_sites",
    "view_all_agreements",
    "view_assigned_agreements",
    "manage_agreements",
    "create_agreement",
    "edit_agreement",
    "approve_agreement",
    "view_users",
    "create_user",
    "edit_user",
    "delete_user",
    "view_clients",
    "create_client",
    "edit_client",
    "delete_client",
    "view_teams",
    "manage_teams",
    "assign_teams",
    "view_reports",
    "view_team_reports",
    "view_personal_reports",
    "export_reports",
    "view_settings",
  ],
  assistant_sales_manager: [
    "view_dashboard",
    "view_analytics",
    "view_all_sites",
    "view_assigned_sites",
    "view_all_agreements",
    "view_assigned_agreements",
    "create_agreement",
    "edit_agreement",
    "view_users",
    "create_user",
    "edit_user",
    "view_clients",
    "create_client",
    "edit_client",
    "view_teams",
    "view_reports",
    "view_team_reports",
    "view_personal_reports",
    "view_settings",
  ],
  sales_executive: [
    "view_dashboard",
    "view_assigned_sites",
    "view_assigned_agreements",
    "create_agreement",
    "view_users", 
    "create_user", 
    "view_clients", 
    "create_client", 
    "view_personal_reports",
    "view_settings",
  ],
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [token, setToken] = useState<string | null>(null)

  // Initialize axios instance with auth token
  const api = axios.create({
    baseURL: API_URL,
    headers: {
      'Content-Type': 'application/json',
      Authorization: token ? `Bearer ${token}` : '',
    },
  })

  // SWR fetcher using our axios instance
  const fetcher = (url: string) => api.get(url).then(res => res.data)

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = safeLocalStorage.getItem('sevenseas_token')
      const storedUser = safeLocalStorage.getItem('sevenseas_user')

      if (storedToken && storedUser) {
        try {
          setToken(storedToken)

          const response = await api.post('/auth/verify-token', {}, {
            headers: {
              Authorization: `Bearer ${storedToken}`
            }
          })

          const { user: freshUserData } = response.data
          setUser(freshUserData)
          safeLocalStorage.setItem('sevenseas_user', JSON.stringify(freshUserData))
        } catch (error) {
          console.error('Session validation failed:', error)
          logout()
          router.push('/login')
        }
      }
      setIsLoading(false)
    }

    initializeAuth()
  }, [])

  // Login function with role-based authentication
  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true)
    try {
      const response = await axios.post(`${API_URL}/auth/login`, { email, password })
      
      if (response.data.token && response.data.user) {
        const { token, user } = response.data
        
        // Store token and user
        safeLocalStorage.setItem('sevenseas_token', token)
        safeLocalStorage.setItem('sevenseas_user', JSON.stringify(user))
        
        setToken(token)
        setUser(user)
        setIsLoading(false)
        return true
      }
    } catch (error) {
      console.error('Login failed:', error)
    }
    
    setIsLoading(false)
    return false
  }

  // Logout function
  const logout = () => {
    safeLocalStorage.removeItem('sevenseas_token')
    safeLocalStorage.removeItem('sevenseas_user')
    setToken(null)
    setUser(null)
    router.push('/login')
  }

  // Update user function
  const updateUser = async (userData: Partial<User>) => {
    if (!user) return

    try {
      const response = await api.put(`/auth/update/${user.id}`, userData)
      const updatedUser = response.data
      
      setUser(updatedUser)
      safeLocalStorage.setItem('sevenseas_user', JSON.stringify(updatedUser))
    } catch (error) {
      console.error('Failed to update user:', error)
    }
  }

  const getAllUsers = async () => {
    if (!user) return
    
    try {
      const response = await api.get('/auth/')
      const allUsers = response.data.data
      return allUsers
    } catch (error) {
      console.error('Failed to fetch all users:', error)
    }
  }

  const getUserById = async (userId: string) => {
    if (!user) return

    try {
      const response = await api.get(`/auth/${userId}`)
      const userData = response.data.data
      return userData
    } catch (error) {
      console.error('Failed to fetch user by ID:', error)
    }
  }

  const refreshUser = async () => {
    if (!user) return

    try {
      const response = await api.get(`/users/${user.id}`)
      const updatedUser = response.data
      
      setUser(updatedUser)
      safeLocalStorage.setItem('sevenseas_user', JSON.stringify(updatedUser))
    } catch (error) {
      console.error('Failed to refresh user data:', error)
    }
  }

  // Check if user has a specific permission
  const hasPermission = (permission: Permission): boolean => {
    if (!user) return false
    return ROLE_PERMISSIONS[user.role].includes(permission)
  }


  // Check if user has a specific role or higher
   const hasRole = (requiredRole: UserRole): boolean => {
    if (!user) return false

    const roleHierarchy: Record<UserRole, number> = {
      super_admin: 5,
      admin: 4,
      sales_manager: 3,
      assistant_sales_manager: 2,
      sales_executive: 1,
    }

    return roleHierarchy[user.role] >= roleHierarchy[requiredRole]
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        hasPermission,
        hasRole,
        getAllUsers,
        getUserById,
        updateUser,
        refreshUser,
      }}
    >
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
