/**
 * Domaine « tickets » : types, règles métier et persistance.
 * Aucun code React ici : l'interface passe par `contexts/ticket-context.tsx`.
 */

export const TICKET_STATUSES = ["Ouvert", "En cours", "En attente", "Résolu", "Fermé"] as const
export const TICKET_PRIORITIES = ["Urgent", "Haute", "Moyenne", "Basse"] as const
export const TICKET_CATEGORIES = [
  "Technique",
  "Réseau",
  "Matériel",
  "Logiciel",
  "Accès",
  "Serveur",
  "Formation",
  "Autre",
] as const

export type TicketStatus = (typeof TICKET_STATUSES)[number]
export type TicketPriority = (typeof TICKET_PRIORITIES)[number]
export type TicketCategory = (typeof TICKET_CATEGORIES)[number]

export interface TicketPerson {
  id: string
  name: string
  email: string
}

export interface TicketComment {
  id: string
  author: string
  text: string
  createdAt: string
}

/** Seules les métadonnées sont conservées : il n'y a pas de serveur de fichiers. */
export interface TicketAttachment {
  name: string
  size: number
}

export interface Ticket {
  id: string
  title: string
  description: string
  status: TicketStatus
  priority: TicketPriority
  category: TicketCategory
  tags: string[]
  attachments: TicketAttachment[]
  comments: TicketComment[]
  createdBy: TicketPerson
  assignedTo: TicketPerson | null
  createdAt: string
  updatedAt: string
  resolvedAt: string | null
}

export type TicketAction =
  | "Ticket créé"
  | "Ticket modifié"
  | "Assigné à"
  | "Ticket libéré"
  | "Commentaire ajouté"
  | "Statut changé"
  | "Ticket annulé"

export interface TicketHistoryItem {
  id: string
  ticketId: string
  action: TicketAction
  user: string
  timestamp: string
  details: string
}

export interface TicketDraft {
  title: string
  description: string
  priority: TicketPriority
  category: TicketCategory
  attachments?: TicketAttachment[]
}

export interface TicketStore {
  tickets: Ticket[]
  history: TicketHistoryItem[]
}

export const TICKET_STORAGE_KEY = "itsupport.tickets.v1"

const HOUR = 3_600_000
const DAY = 24 * HOUR

export const isClosed = (ticket: Ticket) => ticket.status === "Résolu" || ticket.status === "Fermé"

export function createId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

/** Numéro séquentiel (T-001, T-002…), donc sans collision possible. */
export function nextTicketId(tickets: Ticket[]) {
  const highest = tickets.reduce((max, ticket) => Math.max(max, Number(ticket.id.replace(/\D/g, "")) || 0), 0)
  return `T-${String(highest + 1).padStart(3, "0")}`
}

const PRIORITY_TAGS: Record<TicketPriority, string> = {
  Urgent: "urgence-très-haute",
  Haute: "urgence-haute",
  Moyenne: "priorité-moyenne",
  Basse: "priorité-basse",
}

const KEYWORD_TAGS = ["vpn", "écran", "imprimante", "wifi", "messagerie"]

export function generateTags({ title, description, priority, category }: TicketDraft) {
  const text = `${title} ${description}`.toLowerCase()
  const keywords = KEYWORD_TAGS.filter((keyword) => text.includes(keyword))
  return [...new Set([PRIORITY_TAGS[priority], category.toLowerCase(), ...keywords])]
}

/** Change le statut en gardant `resolvedAt` cohérent (null dès que le ticket est rouvert). */
export function withStatus(ticket: Ticket, status: TicketStatus, now: string): Ticket {
  const resolvedAt = status === "Résolu" ? now : status === "Fermé" ? ticket.resolvedAt : null
  return { ...ticket, status, resolvedAt, updatedAt: now }
}

export function averageResolutionHours(tickets: Ticket[]) {
  const durations = tickets
    .filter((ticket) => ticket.resolvedAt)
    .map((ticket) => (Date.parse(ticket.resolvedAt!) - Date.parse(ticket.createdAt)) / HOUR)
  if (durations.length === 0) return null
  return durations.reduce((sum, hours) => sum + hours, 0) / durations.length
}

export function formatDuration(hours: number | null) {
  if (hours === null) return "–"
  if (hours >= 48) return `${Math.round(hours / 24)} j`
  if (hours >= 1) return `${Math.round(hours)} h`
  return `${Math.max(1, Math.round(hours * 60))} min`
}

export function formatDateTime(date: string) {
  return new Date(date).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })
}

// ---------------------------------------------------------------------------
// Persistance
// ---------------------------------------------------------------------------

export function loadStore(): TicketStore {
  try {
    const saved = localStorage.getItem(TICKET_STORAGE_KEY)
    if (saved) return JSON.parse(saved) as TicketStore
  } catch {
    // Données illisibles : on repart du jeu de démonstration.
  }
  const seed = createSeed(Date.now())
  saveStore(seed)
  return seed
}

export function saveStore(store: TicketStore) {
  localStorage.setItem(TICKET_STORAGE_KEY, JSON.stringify(store))
}

// ---------------------------------------------------------------------------
// Jeu de démonstration (dates relatives au premier lancement)
// ---------------------------------------------------------------------------

const JEAN: TicketPerson = { id: "1", name: "Jean Dupont", email: "employee@demo.com" }
const MARIE: TicketPerson = { id: "2", name: "Marie Martin", email: "tech@demo.com" }
const LEA: TicketPerson = { id: "demo-lea", name: "Léa Bernard", email: "lea@demo.com" }
const HUGO: TicketPerson = { id: "demo-hugo", name: "Hugo Petit", email: "hugo@demo.com" }

type SeedRow = [
  title: string,
  description: string,
  category: TicketCategory,
  priority: TicketPriority,
  status: TicketStatus,
  author: TicketPerson,
  assignee: TicketPerson | null,
  ageInDays: number,
  resolutionHours?: number,
]

const SEED_ROWS: SeedRow[] = [
  ["Messagerie bloquée", "Je ne reçois plus aucun email.", "Logiciel", "Haute", "Résolu", LEA, MARIE, 150, 5],
  ["Demande de second écran", "Besoin d'un second écran pour la comptabilité.", "Matériel", "Basse", "Fermé", HUGO, MARIE, 122, 72],
  ["Wifi instable en salle de réunion", "Coupures toutes les dix minutes.", "Réseau", "Moyenne", "Résolu", LEA, MARIE, 95, 26],
  ["Formation au nouvel outil de paie", "Trois personnes à former.", "Formation", "Basse", "Résolu", HUGO, MARIE, 64, 96],
  ["Installation du logiciel de comptabilité", "Licence déjà validée par la direction.", "Logiciel", "Moyenne", "Résolu", JEAN, MARIE, 33, 8],
  ["Problème d'impression au 3ème étage", "L'imprimante ne répond plus depuis hier.", "Matériel", "Basse", "Résolu", JEAN, MARIE, 12, 20],
  ["Problème de connexion VPN", "Impossible de se connecter au VPN, erreur de timeout.", "Réseau", "Urgent", "En cours", JEAN, MARIE, 2],
  ["Écran qui clignote", "L'écran externe clignote dès que je le branche.", "Matériel", "Moyenne", "En attente", LEA, MARIE, 3],
  ["Accès au serveur de fichiers", "Accès nécessaire pour un projet client.", "Accès", "Moyenne", "Ouvert", JEAN, null, 1],
  ["Serveur partagé inaccessible", "Erreur de permission sur le dossier commun.", "Serveur", "Haute", "Ouvert", HUGO, null, 0.2],
]

function createSeed(now: number): TicketStore {
  const history: TicketHistoryItem[] = []

  const tickets = SEED_ROWS.map((row, index): Ticket => {
    const [title, description, category, priority, status, createdBy, assignedTo, age, resolutionHours] = row
    const id = `T-${String(index + 1).padStart(3, "0")}`
    const created = now - age * DAY
    const createdAt = new Date(created).toISOString()
    const resolvedAt = resolutionHours ? new Date(created + resolutionHours * HOUR).toISOString() : null
    const assignedAt = new Date(created + HOUR).toISOString()

    const log = (action: TicketAction, user: string, timestamp: string, details: string) =>
      history.push({ id: `H-${history.length + 1}`, ticketId: id, action, user, timestamp, details })

    log("Ticket créé", createdBy.name, createdAt, `Priorité ${priority} : ${title}`)
    if (assignedTo) log("Assigné à", assignedTo.name, assignedAt, `Pris en charge par ${assignedTo.name}`)
    if (resolvedAt && assignedTo) log("Statut changé", assignedTo.name, resolvedAt, "En cours → Résolu")

    return {
      id,
      title,
      description,
      status,
      priority,
      category,
      tags: generateTags({ title, description, priority, category }),
      attachments: [],
      comments:
        status === "En cours"
          ? [{ id: `C-${id}`, author: MARIE.name, text: "Vérification des logs VPN en cours.", createdAt: assignedAt }]
          : [],
      createdBy,
      assignedTo,
      createdAt,
      updatedAt: resolvedAt ?? (assignedTo ? assignedAt : createdAt),
      resolvedAt,
    }
  })

  return {
    tickets: tickets.reverse(),
    history: history.sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
  }
}
