import type { ReactNode } from "react"
import { Calendar, MessageSquare, Paperclip, User } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { PriorityBadge, StatusBadge } from "@/components/tickets/ticket-badges"
import { formatDateTime, type Ticket } from "@/lib/tickets"

/** Carte de ticket commune à tous les rôles ; `children` reçoit les actions propres à chaque page. */
export default function TicketCard({ ticket, children }: { ticket: Ticket; children?: ReactNode }) {
  return (
    <article
      data-ticket={ticket.id}
      className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-lg transition-shadow duration-300"
    >
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded text-gray-600">#{ticket.id}</span>
        <StatusBadge status={ticket.status} />
        <PriorityBadge priority={ticket.priority} />
        <Badge variant="outline">{ticket.category}</Badge>
      </div>

      <h3 className="text-lg font-bold text-gray-900 mb-1 break-words">{ticket.title}</h3>
      <p className="text-gray-600 mb-3 line-clamp-2 break-words">{ticket.description}</p>

      <div className="flex flex-wrap gap-2 mb-4">
        {ticket.tags.map((tag) => (
          <span key={tag} className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded-full border border-green-200">
            {tag}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <User className="w-4 h-4" />
            {ticket.createdBy.name} → {ticket.assignedTo?.name ?? "non assigné"}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {formatDateTime(ticket.createdAt)}
          </span>
          {ticket.comments.length > 0 && (
            <span className="flex items-center gap-1" title="Commentaires">
              <MessageSquare className="w-4 h-4" />
              {ticket.comments.length}
            </span>
          )}
          {ticket.attachments.length > 0 && (
            <span className="flex items-center gap-1" title="Pièces jointes">
              <Paperclip className="w-4 h-4" />
              {ticket.attachments.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">{children}</div>
      </div>
    </article>
  )
}
