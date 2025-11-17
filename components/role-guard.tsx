"use client"

import type React from "react"
import type { UserRole, Permission } from "@/types/User"

import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Shield } from "lucide-react"

interface RoleGuardProps {
  children: React.ReactNode
  requiredRole?: UserRole
  requiredPermission?: Permission
  fallback?: React.ReactNode
}

export function RoleGuard({ children, requiredRole, requiredPermission, fallback }: RoleGuardProps) {
  const { user, isLoading, hasPermission, hasRole } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!isLoading) {
      if (!user && pathname !== "/login") {
        router.push("/login")
      }

      if (user && pathname === "/login") {
        router.push("/")
      }
    }
  }, [user, isLoading, router, pathname])

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    )
  }

  const hasAccess =
    pathname === "/login" ||
    (user &&
      ((!requiredRole && !requiredPermission) ||
        (requiredRole && hasRole(requiredRole)) ||
        (requiredPermission && hasPermission(requiredPermission))))

  if (hasAccess) {
    return <>{children}</>
  }

  if (
    user &&
    ((requiredRole && !hasRole(requiredRole)) || (requiredPermission && !hasPermission(requiredPermission)))
  ) {
    if (fallback) {
      return <>{fallback}</>
    }

    return (
      <div className="flex h-[calc(100vh-64px)] flex-col items-center justify-center p-4">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
          <Shield className="h-8 w-8 text-amber-600" />
        </div>
        <h1 className="mb-2 text-2xl font-bold">Access Restricted</h1>
        <p className="mb-6 text-center text-muted-foreground">
          You don't have permission to access this page. Please contact an administrator.
        </p>
        <button
          onClick={() => router.push("/")}
          className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground ring-offset-background transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
        >
          Go to Dashboard
        </button>
      </div>
    )
  }

  return null
}
