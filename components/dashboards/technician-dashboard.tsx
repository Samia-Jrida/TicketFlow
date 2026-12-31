"use client"

import { AlertCircle, CheckCircle, Inbox, User } from "lucide-react"
import DashboardTabs from "@/components/dashboards/dashboard-tabs"
import PageHeader from "@/components/dashboards/page-header"
import StatCard from "@/components/dashboards/stat-card"
import TicketActions from "@/components/tickets/ticket-actions"
import TicketList from "@/components/tickets/ticket-list"
import { useAuth } from "@/contexts/auth-context"
import { useTickets } from "@/contexts/ticket-context"
import { averageResolutionHours, formatDuration, isClosed } from "@/lib/tickets"

export default function TechnicianDashboard() {
  const { user } = useAuth()
  const { tickets } = useTickets()

  const openTickets = tickets.filter((ticket) => !isClosed(ticket))
  const myTickets = tickets.filter((ticket) => ticket.assignedTo?.id === user?.id)

  return (
    <div className="space-y-8">
      <PageHeader
        title={
          <>
            Tableau de bord <span className="text-blue-600">Technicien</span>
          </>
        }
        subtitle="Gestion des tickets et support technique"
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="À prendre en charge"
          value={openTickets.filter((ticket) => !ticket.assignedTo).length}
          icon={Inbox}
          color="blue"
        />
        <StatCard
          label="Mes tickets actifs"
          value={myTickets.filter((ticket) => !isClosed(ticket)).length}
          icon={User}
          color="purple"
        />
        <StatCard
          label="En attente"
          value={openTickets.filter((ticket) => ticket.status === "En attente").length}
          icon={AlertCircle}
          color="orange"
        />
        <StatCard
          label="Résolution moyenne"
          value={formatDuration(averageResolutionHours(myTickets))}
          hint="Sur vos tickets résolus"
          icon={CheckCircle}
          color="green"
        />
      </div>

      <DashboardTabs ticketsLabel="Tickets employés">
        <TicketList
          tickets={openTickets}
          emptyMessage="Aucune demande en cours."
          renderActions={(ticket, open) => <TicketActions ticket={ticket} onOpen={open} />}
        />
      </DashboardTabs>
    </div>
  )
}
