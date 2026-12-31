"use client"

import { useState } from "react"
import { AlertCircle, CheckCircle, Clock, FileText, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import DashboardTabs from "@/components/dashboards/dashboard-tabs"
import PageHeader from "@/components/dashboards/page-header"
import StatCard from "@/components/dashboards/stat-card"
import CreateTicketDialog from "@/components/tickets/create-ticket-dialog"
import TicketList from "@/components/tickets/ticket-list"
import { useAuth } from "@/contexts/auth-context"
import { useTickets } from "@/contexts/ticket-context"

export default function EmployeeDashboard() {
  const { user } = useAuth()
  const { tickets } = useTickets()
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const myTickets = tickets.filter((ticket) => ticket.createdBy.id === user?.id)
  const count = (...statuses: string[]) => myTickets.filter((ticket) => statuses.includes(ticket.status)).length

  return (
    <div className="space-y-8">
      <PageHeader
        title={
          <>
            Tableau de bord <span className="text-green-600">Employé</span>
          </>
        }
        subtitle="Gérez vos demandes de support technique"
      >
        <Button size="lg" className="bg-green-600 hover:bg-green-700" onClick={() => setIsCreateOpen(true)}>
          <Plus className="w-5 h-5 mr-2" />
          Nouveau ticket
        </Button>
      </PageHeader>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Tickets actifs" value={count("Ouvert", "En cours")} icon={Clock} color="blue" />
        <StatCard label="En attente" value={count("En attente")} icon={AlertCircle} color="orange" />
        <StatCard label="Tickets résolus" value={count("Résolu")} icon={CheckCircle} color="green" />
        <StatCard label="Total" value={myTickets.length} icon={FileText} color="purple" />
      </div>

      <DashboardTabs ticketsLabel="Mes tickets">
        <TicketList
          tickets={myTickets}
          emptyMessage="Créez votre premier ticket pour contacter le support."
          renderActions={(_ticket, open) => (
            <Button variant="outline" onClick={open}>
              Voir détails
            </Button>
          )}
        />
      </DashboardTabs>

      <CreateTicketDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
    </div>
  )
}
