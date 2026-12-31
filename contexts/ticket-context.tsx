"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { useAuth } from "@/contexts/auth-context"
import {
  createId,
  generateTags,
  loadStore,
  nextTicketId,
  saveStore,
  TICKET_STORAGE_KEY,
  withStatus,
  type Ticket,
  type TicketAction,
  type TicketDraft,
  type TicketHistoryItem,
  type TicketPerson,
  type TicketStatus,
  type TicketStore,
} from "@/lib/tickets"

interface TicketContextType {
  tickets: Ticket[]
  history: TicketHistoryItem[]
  createTicket: (draft: TicketDraft) => Ticket | null
  editTicket: (id: string, draft: TicketDraft) => void
  assignTicket: (id: string, person: TicketPerson | null) => void
  setTicketStatus: (id: string, status: TicketStatus) => void
  addComment: (id: string, text: string) => void
  cancelTicket: (id: string, reason: string) => void
}

const TicketContext = createContext<TicketContextType | undefined>(undefined)

export function TicketProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [store, setStore] = useState<TicketStore>({ tickets: [], history: [] })

  useEffect(() => {
    setStore(loadStore())

    // Garde les onglets ouverts synchronisés entre eux.
    const onStorage = (event: StorageEvent) => {
      if (event.key === TICKET_STORAGE_KEY || event.key === null) setStore(loadStore())
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  const commit = useCallback((next: TicketStore) => {
    saveStore(next)
    setStore(next)
  }, [])

  const value = useMemo<TicketContextType>(() => {
    const entry = (ticketId: string, action: TicketAction, timestamp: string, details: string): TicketHistoryItem => ({
      id: createId("H"),
      ticketId,
      action,
      user: user?.name ?? "Système",
      timestamp,
      details,
    })

    /** Relit le stockage avant d'écrire, pour ne pas écraser les changements d'un autre onglet. */
    const change = (
      id: string,
      action: TicketAction,
      update: (ticket: Ticket, now: string) => { ticket: Ticket; details: string },
    ) => {
      const current = loadStore()
      const ticket = current.tickets.find((item) => item.id === id)
      if (!user || !ticket) return
      const now = new Date().toISOString()
      const result = update(ticket, now)
      commit({
        tickets: current.tickets.map((item) => (item.id === id ? { ...result.ticket, updatedAt: now } : item)),
        history: [entry(id, action, now, result.details), ...current.history],
      })
    }

    return {
      ...store,

      createTicket: (draft) => {
        if (!user) return null
        const current = loadStore()
        const now = new Date().toISOString()
        const ticket: Ticket = {
          id: nextTicketId(current.tickets),
          title: draft.title.trim(),
          description: draft.description.trim(),
          status: "Ouvert",
          priority: draft.priority,
          category: draft.category,
          tags: generateTags(draft),
          attachments: draft.attachments ?? [],
          comments: [],
          createdBy: { id: user.id, name: user.name, email: user.email },
          assignedTo: null,
          createdAt: now,
          updatedAt: now,
          resolvedAt: null,
        }
        commit({
          tickets: [ticket, ...current.tickets],
          history: [
            entry(ticket.id, "Ticket créé", now, `Priorité ${ticket.priority} : ${ticket.title}`),
            ...current.history,
          ],
        })
        return ticket
      },

      editTicket: (id, draft) =>
        change(id, "Ticket modifié", (ticket) => ({
          ticket: {
            ...ticket,
            title: draft.title.trim(),
            description: draft.description.trim(),
            priority: draft.priority,
            category: draft.category,
            tags: generateTags(draft),
          },
          details: draft.title.trim(),
        })),

      assignTicket: (id, person) =>
        change(id, person ? "Assigné à" : "Ticket libéré", (ticket, now) => ({
          ticket: { ...withStatus(ticket, person ? "En cours" : "Ouvert", now), assignedTo: person },
          details: person ? `Pris en charge par ${person.name}` : "Le ticket est de nouveau disponible",
        })),

      setTicketStatus: (id, status) =>
        change(id, "Statut changé", (ticket, now) => ({
          ticket: withStatus(ticket, status, now),
          details: `${ticket.status} → ${status}`,
        })),

      addComment: (id, text) =>
        change(id, "Commentaire ajouté", (ticket, now) => ({
          ticket: {
            ...ticket,
            comments: [
              ...ticket.comments,
              { id: createId("C"), author: user?.name ?? "Système", text: text.trim(), createdAt: now },
            ],
          },
          details: text.trim(),
        })),

      cancelTicket: (id, reason) =>
        change(id, "Ticket annulé", (ticket, now) => ({
          ticket: withStatus(ticket, "Fermé", now),
          details: reason.trim(),
        })),
    }
  }, [store, user, commit])

  return <TicketContext.Provider value={value}>{children}</TicketContext.Provider>
}

export function useTickets() {
  const context = useContext(TicketContext)
  if (!context) throw new Error("useTickets doit être utilisé dans un TicketProvider")
  return context
}
