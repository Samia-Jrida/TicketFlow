"use client"

import { useEffect, useState, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { BarChart3, Bell, FileText, HelpCircle, Home, LogOut, Menu, Monitor, User as UserIcon, type LucideIcon } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import ProfileDialog from "@/components/layout/profile-dialog"
import { useAuth, type UserRole } from "@/contexts/auth-context"
import { useTickets } from "@/contexts/ticket-context"
import { ROLE_LABELS } from "@/lib/roles"
import { formatDateTime } from "@/lib/tickets"

interface NavItem {
  icon: LucideIcon
  label: string
  href: string
}

const HOME: NavItem = { icon: Home, label: "Tableau de bord", href: "/dashboard" }
const REPORTS: NavItem = { icon: BarChart3, label: "Rapports", href: "/reports" }

const NAVIGATION: Record<UserRole, NavItem[]> = {
  employee: [
    HOME,
    { icon: FileText, label: "Mes tickets", href: "/tickets" },
    { icon: HelpCircle, label: "FAQ", href: "/dashboard?tab=faq" },
  ],
  technician: [HOME, { icon: FileText, label: "Mes tickets", href: "/tickets/all" }, REPORTS],
  admin: [HOME, { icon: FileText, label: "Gestion des tickets", href: "/manage-tickets" }, REPORTS],
}

interface DashboardLayoutProps {
  children: ReactNode
  /** Rôles autorisés sur la page ; tous les rôles connectés si omis. */
  allow?: UserRole[]
}

/** Cadre des pages connectées : navigation, menu utilisateur et contrôle d'accès. */
export default function DashboardLayout({ children, allow }: DashboardLayoutProps) {
  const { user, logout, isLoading } = useAuth()
  const { tickets, history } = useTickets()
  const router = useRouter()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)

  const isAllowed = Boolean(user && (!allow || allow.includes(user.role)))

  useEffect(() => {
    if (isLoading || isAllowed) return
    router.replace(user ? "/dashboard" : "/auth/login")
  }, [isLoading, isAllowed, user, router])

  if (!user || !isAllowed) {
    return (
      <div className="min-h-screen flex items-center justify-center" role="status" aria-label="Chargement">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600" />
      </div>
    )
  }

  const navItems = NAVIGATION[user.role]
  const initials = user.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  // Un employé ne voit que l'activité de ses propres tickets.
  const visibleIds = new Set(
    tickets.filter((ticket) => user.role !== "employee" || ticket.createdBy.id === user.id).map((ticket) => ticket.id),
  )
  const recentActivity = history.filter((item) => visibleIds.has(item.ticketId)).slice(0, 5)

  const brand = (
    <>
      <span className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
        <Monitor className="w-5 h-5 text-white" />
      </span>
      <span className="text-xl font-bold text-gray-900">IT Support</span>
    </>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden" aria-label="Ouvrir le menu">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72">
                <SheetTitle className="flex items-center gap-2 mb-6">{brand}</SheetTitle>
                <SheetDescription className="sr-only">Navigation principale</SheetDescription>
                <nav className="space-y-2">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
            <Link href="/dashboard" className="flex items-center gap-2">
              {brand}
            </Link>
          </div>

          <nav className="hidden md:flex gap-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 font-medium text-gray-600 hover:text-green-600 transition-colors"
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Activité récente">
                  <Bell className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Activité récente</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {recentActivity.map((item) => (
                  <div key={item.id} className="px-2 py-1.5 text-sm">
                    <p className="font-medium">
                      {item.action} · #{item.ticketId}
                    </p>
                    <p className="text-gray-600 truncate">{item.details}</p>
                    <p className="text-xs text-gray-500">
                      {item.user}, {formatDateTime(item.timestamp)}
                    </p>
                  </div>
                ))}
                {recentActivity.length === 0 && <p className="px-2 py-3 text-sm text-gray-500">Aucune activité.</p>}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 h-auto py-1" aria-label="Menu utilisateur">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:block text-left">
                    <span className="block text-sm font-medium text-gray-900">{user.name}</span>
                    <span className="block text-xs text-gray-500">{ROLE_LABELS[user.role]}</span>
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs font-normal text-gray-500 truncate">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setIsProfileOpen(true)}>
                  <UserIcon className="mr-2 h-4 w-4" />
                  Profil
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logout} className="text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  Déconnexion
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">{children}</main>

      {isProfileOpen && <ProfileDialog user={user} onClose={() => setIsProfileOpen(false)} />}
    </div>
  )
}
