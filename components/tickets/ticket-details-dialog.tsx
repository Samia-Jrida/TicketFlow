"use client"

import { useState, type FormEvent } from "react"
import { MessageSquare, Paperclip, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { PriorityBadge, StatusBadge } from "@/components/tickets/ticket-badges"
import { useTickets } from "@/contexts/ticket-context"
import { formatDateTime, isClosed } from "@/lib/tickets"

interface TicketDetailsDialogProps {
  ticketId: string | null
  onClose: () => void
}

export default function TicketDetailsDialog({ ticketId, onClose }: TicketDetailsDialogProps) {
  const { tickets, addComment } = useTickets()
  const [comment, setComment] = useState("")
  const ticket = tickets.find((item) => item.id === ticketId)

  const close = () => {
    setComment("")
    onClose()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!ticket || !comment.trim()) return
    addComment(ticket.id, comment)
    setComment("")
  }

  if (!ticket) return null

  const facts = [
    ["Créé par", ticket.createdBy.name],
    ["Assigné à", ticket.assignedTo?.name ?? "En attente d'assignation"],
    ["Catégorie", ticket.category],
    ["Créé le", formatDateTime(ticket.createdAt)],
    ["Mis à jour le", formatDateTime(ticket.updatedAt)],
    ["Résolu le", ticket.resolvedAt ? formatDateTime(ticket.resolvedAt) : "–"],
  ]

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-2 pr-6">
            Ticket #{ticket.id}
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </DialogTitle>
          <DialogDescription>{ticket.tags.join(" · ")}</DialogDescription>
        </DialogHeader>

        <div>
          <h3 className="text-lg font-semibold mb-2 break-words">{ticket.title}</h3>
          <p className="text-gray-600 whitespace-pre-wrap break-words">{ticket.description}</p>
        </div>

        <dl className="grid sm:grid-cols-2 gap-3 text-sm">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-gray-500">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>

        {ticket.attachments.length > 0 && (
          <ul className="space-y-1 text-sm text-gray-600">
            {ticket.attachments.map((file, index) => (
              <li key={index} className="flex items-center gap-2">
                <Paperclip className="w-4 h-4" />
                {file.name} ({(file.size / 1024).toFixed(1)} Ko)
              </li>
            ))}
          </ul>
        )}

        <Separator />

        <section className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            Commentaires ({ticket.comments.length})
          </h4>
          {ticket.comments.map((item) => (
            <div key={item.id} className="bg-gray-50 p-3 rounded-lg text-sm">
              <p className="text-gray-500 mb-1">
                <span className="font-medium text-gray-900">{item.author}</span> · {formatDateTime(item.createdAt)}
              </p>
              <p className="text-gray-700 whitespace-pre-wrap break-words">{item.text}</p>
            </div>
          ))}
          {ticket.comments.length === 0 && <p className="text-sm text-gray-500">Aucun commentaire pour le moment.</p>}

          {!isClosed(ticket) && (
            <form onSubmit={handleSubmit} className="space-y-2">
              <Label htmlFor="comment">Ajouter un commentaire</Label>
              <Textarea id="comment" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
              <div className="flex justify-end">
                <Button type="submit" disabled={!comment.trim()} className="bg-green-600 hover:bg-green-700">
                  <Send className="w-4 h-4 mr-2" />
                  Envoyer
                </Button>
              </div>
            </form>
          )}
        </section>
      </DialogContent>
    </Dialog>
  )
}
