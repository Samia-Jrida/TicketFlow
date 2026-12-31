"use client"

import { MoreVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/contexts/auth-context"
import { useTickets } from "@/contexts/ticket-context"
import { useToast } from "@/hooks/use-toast"
import { isClosed, type Ticket, type TicketStatus } from "@/lib/tickets"

const STATUS_ACTIONS: { status: TicketStatus; label: string }[] = [
  { status: "En cours", label: "Marquer en cours" },
  { status: "En attente", label: "Mettre en attente" },
  { status: "Résolu", label: "Marquer résolu" },
  { status: "Fermé", label: "Clôturer" },
]

/** Actions de traitement d'un ticket, pour les techniciens et l'administrateur. */
export default function TicketActions({ ticket, onOpen }: { ticket: Ticket; onOpen: () => void }) {
  const { user } = useAuth()
  const { assignTicket, setTicketStatus } = useTickets()
  const { toast } = useToast()

  if (!user) return null

  const take = () => {
    assignTicket(ticket.id, { id: user.id, name: user.name, email: user.email })
    toast({ title: "Ticket pris en charge", description: `Vous avez pris en charge le ticket #${ticket.id}` })
  }

  const release = () => {
    assignTicket(ticket.id, null)
    toast({ title: "Ticket libéré", description: `Le ticket #${ticket.id} est de nouveau disponible` })
  }

  const setStatus = (status: TicketStatus) => {
    setTicketStatus(ticket.id, status)
    toast({ title: "Statut mis à jour", description: `Le ticket #${ticket.id} est maintenant « ${status} »` })
  }

  // Un technicien ne modifie que ses propres tickets ; l'administrateur les gère tous.
  const canManage = Boolean(ticket.assignedTo) && (user.role === "admin" || ticket.assignedTo?.id === user.id)

  return (
    <>
      {!ticket.assignedTo && !isClosed(ticket) && user.role === "technician" && (
        <Button className="bg-blue-600 hover:bg-blue-700" onClick={take}>
          Prendre en charge
        </Button>
      )}
      <Button variant="outline" onClick={onOpen}>
        Voir détails
      </Button>
      {canManage && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={`Actions du ticket ${ticket.id}`}>
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {STATUS_ACTIONS.filter((action) => action.status !== ticket.status).map((action) => (
              <DropdownMenuItem key={action.status} onClick={() => setStatus(action.status)}>
                {action.label}
              </DropdownMenuItem>
            ))}
            {!isClosed(ticket) && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-red-600" onClick={release}>
                  Libérer le ticket
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </>
  )
}
