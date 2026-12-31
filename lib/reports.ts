import {
  averageResolutionHours,
  formatDateTime,
  formatDuration,
  isClosed,
  TICKET_CATEGORIES,
  TICKET_STATUSES,
  type Ticket,
} from "@/lib/tickets"

export type ReportType = "daily" | "weekly" | "monthly" | "custom"

export const REPORT_TYPES: Record<ReportType, { label: string; description: string; days?: number }> = {
  daily: { label: "Quotidien", description: "Dernières 24 heures", days: 1 },
  weekly: { label: "Hebdomadaire", description: "7 derniers jours", days: 7 },
  monthly: { label: "Mensuel", description: "30 derniers jours", days: 30 },
  custom: { label: "Personnalisé", description: "Période au choix" },
}

export interface TicketFilter {
  /** Bornes ISO, incluses. */
  from?: string
  to?: string
  category?: string
}

export interface Report extends TicketFilter {
  id: string
  name: string
  description: string
  type: ReportType
  createdAt: string
  favorite: boolean
  downloads: number
  includeTickets: boolean
}

const REPORTS_KEY = "itsupport.reports.v1"

export function loadReports(): Report[] {
  try {
    return JSON.parse(localStorage.getItem(REPORTS_KEY) ?? "[]") as Report[]
  } catch {
    return []
  }
}

export function saveReports(reports: Report[]) {
  localStorage.setItem(REPORTS_KEY, JSON.stringify(reports))
}

export function filterTickets(tickets: Ticket[], { from, to, category }: TicketFilter) {
  return tickets.filter(
    (ticket) =>
      (!from || ticket.createdAt >= from) &&
      (!to || ticket.createdAt <= to) &&
      (!category || ticket.category === category),
  )
}

export function computeStats(tickets: Ticket[]) {
  const technicians = new Map<string, Ticket[]>()
  for (const ticket of tickets) {
    if (!ticket.assignedTo) continue
    const { name } = ticket.assignedTo
    technicians.set(name, [...(technicians.get(name) ?? []), ticket])
  }

  return {
    total: tickets.length,
    resolved: tickets.filter((ticket) => ticket.resolvedAt).length,
    active: tickets.filter((ticket) => !isClosed(ticket)).length,
    urgent: tickets.filter((ticket) => ticket.priority === "Urgent" && !isClosed(ticket)).length,
    averageResolution: formatDuration(averageResolutionHours(tickets)),
    byStatus: TICKET_STATUSES.map((name) => ({
      name,
      value: tickets.filter((ticket) => ticket.status === name).length,
    })),
    byCategory: TICKET_CATEGORIES.map((name) => ({
      name,
      value: tickets.filter((ticket) => ticket.category === name).length,
    })),
    byTechnician: [...technicians].map(([name, assigned]) => ({
      name,
      resolved: assigned.filter((ticket) => ticket.resolvedAt).length,
      active: assigned.filter((ticket) => !isClosed(ticket)).length,
    })),
  }
}

/** Tickets créés et résolus sur les six derniers mois, mois courant compris. */
export function monthlyActivity(tickets: Ticket[], today = new Date()) {
  return Array.from({ length: 6 }, (_, index) => {
    const month = new Date(today.getFullYear(), today.getMonth() - 5 + index, 1)
    const isInMonth = (date: string | null) => {
      if (!date) return false
      const value = new Date(date)
      return value.getFullYear() === month.getFullYear() && value.getMonth() === month.getMonth()
    }
    return {
      name: month.toLocaleDateString("fr-FR", { month: "short" }),
      created: tickets.filter((ticket) => isInMonth(ticket.createdAt)).length,
      resolved: tickets.filter((ticket) => isInMonth(ticket.resolvedAt)).length,
    }
  })
}

function csvCell(value: string | number) {
  let text = String(value)
  // Empêche un tableur d'exécuter un titre de ticket comme une formule.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

export function buildCsv(title: string, tickets: Ticket[], includeTickets = true) {
  const stats = computeStats(tickets)
  const rows: (string | number)[][] = [
    [title],
    [],
    ["Indicateur", "Valeur"],
    ["Tickets créés", stats.total],
    ["Tickets résolus", stats.resolved],
    ["Tickets actifs", stats.active],
    ["Urgents actifs", stats.urgent],
    ["Résolution moyenne", stats.averageResolution],
    [],
    ["Catégorie", "Tickets"],
    ...stats.byCategory.map(({ name, value }) => [name, value]),
  ]
  if (includeTickets) {
    rows.push(
      [],
      ["Ticket", "Titre", "Statut", "Priorité", "Catégorie", "Créé par", "Assigné à", "Créé le", "Résolu le"],
      ...tickets.map((ticket) => [
        ticket.id,
        ticket.title,
        ticket.status,
        ticket.priority,
        ticket.category,
        ticket.createdBy.name,
        ticket.assignedTo?.name ?? "",
        formatDateTime(ticket.createdAt),
        ticket.resolvedAt ? formatDateTime(ticket.resolvedAt) : "",
      ]),
    )
  }
  return rows.map((row) => row.map(csvCell).join(";")).join("\r\n")
}

export function downloadCsv(name: string, content: string) {
  // Le BOM permet à Excel de reconnaître l'UTF-8 et donc les accents.
  const url = URL.createObjectURL(new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" }))
  const link = document.createElement("a")
  link.href = url
  link.download = `${name.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "rapport"}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
