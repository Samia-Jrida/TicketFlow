"use client"

import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useTickets } from "@/contexts/ticket-context"
import { useToast } from "@/hooks/use-toast"
import type { Ticket } from "@/lib/tickets"

export default function CancelTicketDialog({ ticket, onClose }: { ticket: Ticket; onClose: () => void }) {
  const { cancelTicket } = useTickets()
  const { toast } = useToast()
  const [reason, setReason] = useState("")

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!reason.trim()) return
    cancelTicket(ticket.id, reason)
    toast({ title: "Ticket annulé", description: `Le ticket #${ticket.id} est maintenant fermé` })
    onClose()
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-red-600">Annuler le ticket #{ticket.id}</DialogTitle>
          <DialogDescription>Le ticket sera fermé et restera visible dans votre historique.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cancel-reason">Raison de l'annulation</Label>
            <Textarea
              id="cancel-reason"
              rows={3}
              required
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Garder le ticket
            </Button>
            <Button type="submit" variant="destructive">
              Annuler le ticket
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
