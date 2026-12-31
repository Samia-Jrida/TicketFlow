"use client"

import { useState } from "react"
import { AlertCircle, CheckCircle, Clock, Edit, MessageSquare, MoreHorizontal, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import PageHeader from "@/components/dashboards/page-header"
import StatCard from "@/components/dashboards/stat-card"
import DashboardLayout from "@/components/layout/dashboard-layout"
import CancelTicketDialog from "@/components/tickets/cancel-ticket-dialog"
import CreateTicketDialog from "@/components/tickets/create-ticket-dialog"
import EditTicketDialog from "@/components/tickets/edit-ticket-dialog"
import TicketHistory from "@/components/tickets/ticket-history"
import TicketList from "@/components/tickets/ticket-list"
import { useAuth } from "@/contexts/auth-context"
import { useTickets } from "@/contexts/ticket-context"
import { isClosed, type Ticket } from "@/lib/tickets"

export default function EmployeeTicketsPage() {
  const { user } = useAuth()
  const { tickets, history } = useTickets()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editing, setEditing] = useState<Ticket | null>(null)
  const [cancelling, setCancelling] = useState<Ticket | null>(null)

  const myTickets = tickets.filter((ticket) => ticket.createdBy.id === user?.id)
  const myIds = new Set(myTickets.map((ticket) => ticket.id))
  const myHistory = history.filter((item) => myIds.has(item.ticketId))
  const activeTickets = myTickets.filter((ticket) => !isClosed(ticket))

  return (
    <DashboardLayout allow={["employee"]}>
      <div className="space-y-8">
        <PageHeader
          title={
            <>
              Bonjour <span className="text-green-600">{user?.name.split(" ")[0]}</span> 👋
            </>
          }
          subtitle={user?.department || "Suivez et mettez à jour vos demandes de support"}
        >
          <Button size="lg" className="bg-green-600 hover:bg-green-700" onClick={() => setIsCreateOpen(true)}>
            <Plus className="w-5 h-5 mr-2" />
            Nouveau ticket
          </Button>
        </PageHeader>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard label="Tickets actifs" value={activeTickets.length} icon={Clock} color="blue" />
          <StatCard
            label="Tickets résolus"
            value={myTickets.filter((ticket) => ticket.status === "Résolu").length}
            icon={CheckCircle}
            color="green"
          />
          <StatCard
            label="Priorité haute"
            value={activeTickets.filter((ticket) => ["Urgent", "Haute"].includes(ticket.priority)).length}
            hint="Parmi vos tickets actifs"
            icon={AlertCircle}
            color="red"
          />
          <StatCard
            label="Commentaires"
            value={myTickets.reduce((sum, ticket) => sum + ticket.comments.length, 0)}
            icon={MessageSquare}
            color="purple"
          />
        </div>

        <Tabs defaultValue="tickets" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2 mx-auto">
            <TabsTrigger value="tickets">Mes tickets ({myTickets.length})</TabsTrigger>
            <TabsTrigger value="history">Historique ({myHistory.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="tickets">
            <TicketList
              tickets={myTickets}
              emptyMessage="Créez votre premier ticket pour contacter le support."
              renderActions={(ticket, open) => (
                <>
                  <Button variant="outline" onClick={open}>
                    Voir détails
                  </Button>
                  {!isClosed(ticket) && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label={`Actions du ticket ${ticket.id}`}>
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setEditing(ticket)}>
                          <Edit className="w-4 h-4 mr-2" />
                          Modifier
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600" onClick={() => setCancelling(ticket)}>
                          <X className="w-4 h-4 mr-2" />
                          Annuler le ticket
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </>
              )}
            />
          </TabsContent>

          <TabsContent value="history">
            <TicketHistory items={myHistory} />
          </TabsContent>
        </Tabs>
      </div>

      <CreateTicketDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
      {editing && <EditTicketDialog ticket={editing} onClose={() => setEditing(null)} />}
      {cancelling && <CancelTicketDialog ticket={cancelling} onClose={() => setCancelling(null)} />}
    </DashboardLayout>
  )
}
