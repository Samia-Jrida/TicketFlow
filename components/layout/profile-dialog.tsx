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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth, type User } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"
import { ROLE_LABELS } from "@/lib/roles"

export default function ProfileDialog({ user, onClose }: { user: User; onClose: () => void }) {
  const { updateProfile } = useAuth()
  const { toast } = useToast()
  const [error, setError] = useState("")
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    department: user.department ?? "",
    phone: user.phone ?? "",
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!updateProfile({ ...form, name: form.name.trim() || user.name })) {
      setError("Cet email est déjà utilisé par un autre compte")
      return
    }
    toast({ title: "Profil mis à jour" })
    onClose()
  }

  const field = (id: keyof typeof form, label: string, type = "text", required = false) => (
    <div className="space-y-2">
      <Label htmlFor={`profile-${id}`}>{label}</Label>
      <Input
        id={`profile-${id}`}
        type={type}
        required={required}
        value={form[id]}
        onChange={(event) => setForm({ ...form, [id]: event.target.value })}
      />
    </div>
  )

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Mon profil</DialogTitle>
          <DialogDescription>Compte {ROLE_LABELS[user.role].toLowerCase()}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {field("name", "Nom complet", "text", true)}
          {field("email", "Email", "email", true)}
          {field("department", "Département")}
          {field("phone", "Téléphone", "tel")}
          {error && <p className="text-sm text-red-600">{error}</p>}
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" className="bg-green-600 hover:bg-green-700">
              Sauvegarder
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
