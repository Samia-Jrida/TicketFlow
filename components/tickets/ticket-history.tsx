import type { TicketAction, TicketHistoryItem } from "@/lib/tickets"
import { formatDateTime } from "@/lib/tickets"

const ACTION_ICONS: Record<TicketAction, string> = {
  "Ticket créé": "🎫",
  "Ticket modifié": "📝",
  "Assigné à": "👤",
  "Ticket libéré": "↩️",
  "Commentaire ajouté": "💬",
  "Statut changé": "🔄",
  "Ticket annulé": "❌",
}

export default function TicketHistory({ items }: { items: TicketHistoryItem[] }) {
  if (items.length === 0) return <p className="text-center text-gray-500 py-12">Aucune activité pour le moment.</p>

  return (
    <ol className="space-y-4">
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-4">
          <span className="w-11 h-11 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 text-lg">
            {ACTION_ICONS[item.action]}
          </span>
          <div className="flex-1 min-w-0 bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex flex-wrap justify-between gap-2 mb-1">
              <p className="font-semibold text-gray-900">
                {item.action} <span className="font-mono font-normal text-sm text-gray-500">#{item.ticketId}</span>
              </p>
              <time className="text-sm text-gray-500" dateTime={item.timestamp}>
                {formatDateTime(item.timestamp)}
              </time>
            </div>
            <p className="text-gray-700 break-words">{item.details}</p>
            <p className="text-sm text-gray-500 mt-1">Par {item.user}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
