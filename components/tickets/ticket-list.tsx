"use client"

import { useState, type ReactNode } from "react"
import { FileText, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import TicketCard from "@/components/tickets/ticket-card"
import TicketDetailsDialog from "@/components/tickets/ticket-details-dialog"
import { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES, type Ticket } from "@/lib/tickets"

const ALL = "all"

interface TicketListProps {
  tickets: Ticket[]
  emptyMessage: string
  /** Boutons propres à la page ; `open` affiche le détail du ticket. */
  renderActions: (ticket: Ticket, open: () => void) => ReactNode
}

function Filter({
  label,
  allLabel,
  options,
  value,
  onChange,
}: {
  label: string
  allLabel: string
  options: readonly string[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="w-full sm:w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** Liste avec recherche, filtres, tri et fenêtre de détail. */
export default function TicketList({ tickets, emptyMessage, renderActions }: TicketListProps) {
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState(ALL)
  const [priority, setPriority] = useState(ALL)
  const [category, setCategory] = useState(ALL)
  const [sort, setSort] = useState("date")
  const [openedId, setOpenedId] = useState<string | null>(null)

  const query = search.trim().toLowerCase()
  const visibleTickets = tickets
    .filter(
      (ticket) =>
        [ticket.id, ticket.title, ticket.description, ...ticket.tags].some((text) =>
          text.toLowerCase().includes(query),
        ) &&
        (status === ALL || ticket.status === status) &&
        (priority === ALL || ticket.priority === priority) &&
        (category === ALL || ticket.category === category),
    )
    .sort(
      (a, b) =>
        (sort === "priority" ? TICKET_PRIORITIES.indexOf(a.priority) - TICKET_PRIORITIES.indexOf(b.priority) : 0) ||
        b.createdAt.localeCompare(a.createdAt),
    )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            aria-label="Rechercher un ticket"
            placeholder="Rechercher un ticket..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-10"
          />
        </div>
        <Filter label="Statut" allLabel="Tous les statuts" options={TICKET_STATUSES} value={status} onChange={setStatus} />
        <Filter
          label="Priorité"
          allLabel="Toutes priorités"
          options={TICKET_PRIORITIES}
          value={priority}
          onChange={setPriority}
        />
        <Filter
          label="Catégorie"
          allLabel="Toutes catégories"
          options={TICKET_CATEGORIES}
          value={category}
          onChange={setCategory}
        />
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger aria-label="Tri" className="w-full sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date">Plus récents</SelectItem>
            <SelectItem value="priority">Plus urgents</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {visibleTickets.map((ticket) => (
        <TicketCard key={ticket.id} ticket={ticket}>
          {renderActions(ticket, () => setOpenedId(ticket.id))}
        </TicketCard>
      ))}

      {visibleTickets.length === 0 && (
        <div className="text-center py-12">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-lg font-medium text-gray-900">Aucun ticket trouvé</h3>
          <p className="text-gray-500 mt-1">
            {tickets.length === 0 ? emptyMessage : "Aucun ticket ne correspond à vos critères."}
          </p>
        </div>
      )}

      <TicketDetailsDialog ticketId={openedId} onClose={() => setOpenedId(null)} />
    </div>
  )
}
