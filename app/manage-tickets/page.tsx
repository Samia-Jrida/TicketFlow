"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import PageHeader from "@/components/dashboards/page-header"
import DashboardLayout from "@/components/layout/dashboard-layout"
import TicketActions from "@/components/tickets/ticket-actions"
import TicketList from "@/components/tickets/ticket-list"
import { useAuth } from "@/contexts/auth-context"
import { useTickets } from "@/contexts/ticket-context"
import { useToast } from "@/hooks/use-toast"
import { isClosed, type Ticket } from "@/lib/tickets"

export default function ManageTicketsPage() {
  const { users } = useAuth()
  const { tickets, assignTicket } = useTickets()
  const { toast } = useToast()
  const technicians = users.filter((item) => item.role === "technician")

  const assign = (ticket: Ticket, technicianId: string) => {
    const technician = technicians.find((item) => item.id === technicianId)
    if (!technician) return
    assignTicket(ticket.id, { id: technician.id, name: technician.name, email: technician.email })
    toast({ title: "Ticket assigné", description: `#${ticket.id} est confié à ${technician.name}` })
  }

  return (
    <DashboardLayout allow={["admin"]}>
      <div className="space-y-8">
        <PageHeader
          title={
            <>
              Gestion des <span className="text-purple-600">tickets</span>
            </>
          }
          subtitle="Assignez les demandes et suivez leur avancement"
        />
        <TicketList
          tickets={tickets}
          emptyMessage="Aucun ticket n'a encore été créé."
          renderActions={(ticket, open) => (
            <>
              {!isClosed(ticket) && (
                <Select value={ticket.assignedTo?.id ?? ""} onValueChange={(value) => assign(ticket, value)}>
                  <SelectTrigger className="w-44" aria-label={`Technicien du ticket ${ticket.id}`}>
                    <SelectValue placeholder="Assigner à..." />
                  </SelectTrigger>
                  <SelectContent>
                    {technicians.map((technician) => (
                      <SelectItem key={technician.id} value={technician.id}>
                        {technician.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <TicketActions ticket={ticket} onOpen={open} />
            </>
          )}
        />
      </div>
    </DashboardLayout>
  )
}
