import { Badge } from "@/components/ui/badge"
import type { TicketPriority, TicketStatus } from "@/lib/tickets"

const STATUS_COLORS: Record<TicketStatus, string> = {
  Ouvert: "bg-blue-100 text-blue-700 border-blue-200",
  "En cours": "bg-orange-100 text-orange-700 border-orange-200",
  "En attente": "bg-yellow-100 text-yellow-700 border-yellow-200",
  Résolu: "bg-green-100 text-green-700 border-green-200",
  Fermé: "bg-gray-100 text-gray-700 border-gray-200",
}

const PRIORITY_COLORS: Record<TicketPriority, string> = {
  Urgent: "bg-red-100 text-red-700 border-red-200",
  Haute: "bg-orange-100 text-orange-700 border-orange-200",
  Moyenne: "bg-yellow-100 text-yellow-700 border-yellow-200",
  Basse: "bg-gray-100 text-gray-700 border-gray-200",
}

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <Badge variant="outline" className={STATUS_COLORS[status]}>
      {status}
    </Badge>
  )
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <Badge variant="outline" className={PRIORITY_COLORS[priority]}>
      {priority}
    </Badge>
  )
}
