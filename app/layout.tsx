import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/contexts/auth-context"
import { TicketProvider } from "@/contexts/ticket-context"
import { Toaster } from "@/components/ui/toaster"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "IT Support - Gestion de tickets",
  description: "Application de gestion de tickets de support informatique",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <AuthProvider>
          <TicketProvider>{children}</TicketProvider>
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  )
}
