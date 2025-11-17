import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/contexts/auth-context"
import { UserProvider } from "@/contexts/user-context"
import { SWRProvider } from "@/providers/swr-provider"
import { AgreementProvider } from "@/contexts/agreement-context"
import { DiscountsProvider } from "@/contexts/discount-context"
import { QuotationProvider } from "@/contexts/quotation-context"
import { Toaster } from "@/components/ui/toaster"
import { RoleGuard } from "@/components/role-guard"
import { MobileLogoutButton } from "@/components/mobile-logout-button"
import { MainNav } from "@/components/main-nav"
import { ProtectedRoute } from "@/components/protected-route"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "",
  description: "",
  icons: {
    icon: "/logo.png"
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" data-arp="">
      <body className={inter.className}>
        <AuthProvider>
          <UserProvider>
            <ProtectedRoute>
              <QuotationProvider>
                <DiscountsProvider initialOptions={{ limit: 20 }}>
                  <AgreementProvider>
                  <div className="flex h-screen overflow-hidden">
                    <MainNav />
                    <div className="flex flex-1 flex-col overflow-auto">
                      <RoleGuard>
                        <SWRProvider>{children}</SWRProvider>
                      </RoleGuard>
                      <Toaster />
                      <div className="fixed bottom-4 right-4 md:hidden">
                        <MobileLogoutButton />
                      </div>
                    </div>
                  </div>
                </AgreementProvider>
              </DiscountsProvider>
              </QuotationProvider>
            </ProtectedRoute>
          </UserProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
