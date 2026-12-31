"use client"

import { useState } from "react"
import Link from "next/link"
import { CheckCircle, FileText, Inbox, Search, Users } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import PageHeader from "@/components/dashboards/page-header"
import StatCard from "@/components/dashboards/stat-card"
import { useAuth } from "@/contexts/auth-context"
import { useTickets } from "@/contexts/ticket-context"
import { ROLE_BADGES, ROLE_LABELS } from "@/lib/roles"
import { averageResolutionHours, formatDuration, isClosed } from "@/lib/tickets"

export default function AdminDashboard() {
  const { users } = useAuth()
  const { tickets } = useTickets()
  const [search, setSearch] = useState("")

  const query = search.trim().toLowerCase()
  const visibleUsers = users.filter((item) => `${item.name} ${item.email}`.toLowerCase().includes(query))
  const openTickets = tickets.filter((ticket) => !isClosed(ticket))

  return (
    <div className="space-y-8">
      <PageHeader
        title={
          <>
            Tableau de bord <span className="text-purple-600">Administrateur</span>
          </>
        }
        subtitle="Vue d'ensemble des tickets et des comptes"
      >
        <Button asChild size="lg" className="bg-purple-600 hover:bg-purple-700">
          <Link href="/manage-tickets">Gérer les tickets</Link>
        </Button>
      </PageHeader>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Utilisateurs" value={users.length} icon={Users} color="purple" />
        <StatCard label="Tickets actifs" value={openTickets.length} icon={FileText} color="blue" />
        <StatCard
          label="Non assignés"
          value={openTickets.filter((ticket) => !ticket.assignedTo).length}
          icon={Inbox}
          color="orange"
        />
        <StatCard
          label="Résolution moyenne"
          value={formatDuration(averageResolutionHours(tickets))}
          icon={CheckCircle}
          color="green"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Utilisateurs</CardTitle>
          <CardDescription>Comptes enregistrés et activité de chacun</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              aria-label="Rechercher un utilisateur"
              placeholder="Rechercher un utilisateur..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-10"
            />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rôle</TableHead>
                <TableHead>Tickets créés</TableHead>
                <TableHead>Tickets assignés</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleUsers.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>{item.email}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={ROLE_BADGES[item.role]}>
                      {ROLE_LABELS[item.role]}
                    </Badge>
                  </TableCell>
                  <TableCell>{tickets.filter((ticket) => ticket.createdBy.id === item.id).length}</TableCell>
                  <TableCell>{tickets.filter((ticket) => ticket.assignedTo?.id === item.id).length}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
