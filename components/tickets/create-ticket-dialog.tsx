"use client"

import type React from "react"
import { useState, useRef } from "react"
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
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useTickets } from "@/contexts/ticket-context"
import { TICKET_CATEGORIES, type Ticket, type TicketCategory, type TicketPriority } from "@/lib/tickets"
import { Upload, X, CheckCircle, FileText, AlertTriangle, Zap, Monitor } from "lucide-react"

const MAX_FILE_SIZE = 10 * 1024 * 1024
const ACCEPTED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".pdf", ".doc", ".docx", ".txt"]

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "" as TicketCategory | "",
  priority: "" as TicketPriority | "",
}

interface CreateTicketDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function CreateTicketDialog({ open, onOpenChange }: CreateTicketDialogProps) {
  const { createTicket } = useTickets()
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [attachments, setAttachments] = useState<File[]>([])
  const [fileError, setFileError] = useState("")
  const [createdTicket, setCreatedTicket] = useState<Ticket | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const { title, description, category, priority } = formData
  const isComplete = Boolean(title.trim() && description.trim() && category && priority)

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setFormData(EMPTY_FORM)
      setAttachments([])
      setFileError("")
      setCreatedTicket(null)
    }
    onOpenChange(nextOpen)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isComplete || !category || !priority) return
    setCreatedTicket(
      createTicket({
        title,
        description,
        category,
        priority,
        attachments: attachments.map((file) => ({ name: file.name, size: file.size })),
      }),
    )
  }

  const addFiles = (files: File[]) => {
    const accepted = files.filter(
      (file) =>
        file.size <= MAX_FILE_SIZE && ACCEPTED_EXTENSIONS.some((extension) => file.name.toLowerCase().endsWith(extension)),
    )
    setFileError(accepted.length < files.length ? "Certains fichiers ont été ignorés (format ou taille non accepté)" : "")
    setAttachments((prev) => [...prev, ...accepted])
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    addFiles(Array.from(e.target.files || []))
    e.target.value = ""
  }

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index))
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    addFiles(Array.from(e.dataTransfer.files))
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
  }

  if (createdTicket) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          <div className="group relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-green-400 to-green-600 rounded-2xl blur opacity-25"></div>
            <div className="relative bg-white p-8 rounded-2xl text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <DialogTitle className="text-2xl font-bold text-gray-900 mb-4">Ticket créé avec succès !</DialogTitle>
              <div className="space-y-4 mb-6">
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <p className="text-green-800 font-semibold">ID du ticket: {createdTicket.id}</p>
                </div>
                {createdTicket.tags.length > 0 && (
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <p className="text-blue-800 font-medium mb-2">Étiquettes générées:</p>
                    <div className="flex flex-wrap gap-2">
                      {createdTicket.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-medium border border-blue-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <DialogDescription className="text-gray-600 mb-6">
                Votre demande a été transmise aux techniciens. Suivez son avancement dans « Mes tickets ».
              </DialogDescription>
              <Button className="bg-green-600 hover:bg-green-700" onClick={() => handleOpenChange(false)}>
                Fermer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="group relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-green-400 to-green-600 rounded-2xl blur opacity-25"></div>
          <div className="relative bg-white p-6 rounded-2xl">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-2xl font-bold text-gray-900">Créer un nouveau ticket</DialogTitle>
              <DialogDescription className="text-gray-600">
                Décrivez votre problème en détail pour obtenir une assistance rapide
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                {/* Catégorie */}
                <div className="space-y-2">
                  <Label htmlFor="category" className="text-sm font-medium text-gray-700">
                    Catégorie *
                  </Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value as TicketCategory })}
                  >
                    <SelectTrigger id="category" className="h-12 border-gray-200 focus:border-green-500 focus:ring-green-500">
                      <SelectValue placeholder="Sélectionner une catégorie" />
                    </SelectTrigger>
                    <SelectContent>
                      {TICKET_CATEGORIES.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Urgence */}
                <div className="space-y-2">
                  <Label htmlFor="priority" className="text-sm font-medium text-gray-700">
                    Urgence *
                  </Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) => setFormData({ ...formData, priority: value as TicketPriority })}
                  >
                    <SelectTrigger id="priority" className="h-12 border-gray-200 focus:border-green-500 focus:ring-green-500">
                      <SelectValue placeholder="Sélectionner l'urgence" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Basse">
                        <div className="flex items-center space-x-2">
                          <Monitor className="w-4 h-4 text-green-500" />
                          <span>Basse</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="Moyenne">
                        <div className="flex items-center space-x-2">
                          <Zap className="w-4 h-4 text-yellow-500" />
                          <span>Moyenne</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="Haute">
                        <div className="flex items-center space-x-2">
                          <AlertTriangle className="w-4 h-4 text-red-500" />
                          <span>Haute</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="Urgent">
                        <div className="flex items-center space-x-2">
                          <AlertTriangle className="w-4 h-4 text-red-700" />
                          <span>Urgent</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Titre du problème */}
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-medium text-gray-700">
                  Titre du problème *
                </Label>
                <Input
                  id="title"
                  placeholder="Ex: Problème de connexion VPN"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="h-12 border-gray-200 focus:border-green-500 focus:ring-green-500"
                  required
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                  Description détaillée *
                </Label>
                <Textarea
                  id="description"
                  placeholder="Décrivez votre problème en détail : quand est-ce arrivé, quelles actions avez-vous effectuées, messages d'erreur..."
                  rows={5}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="border-gray-200 focus:border-green-500 focus:ring-green-500 resize-none"
                  required
                />
              </div>

              {/* Pièces jointes */}
              <div
                className="space-y-2"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                style={{ cursor: "pointer" }}
                onClick={() => fileInputRef.current?.click()}
              >
                <Label className="text-sm font-medium text-gray-700 select-none">
                  Pièces jointes (optionnel)
                </Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-400 transition-colors">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 mb-2">Glissez vos fichiers ici ou cliquez pour sélectionner</p>
                  <p className="text-xs text-gray-500 mb-3">Images, PDF, Word ou texte (10 Mo max par fichier)</p>
                  <input
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    ref={fileInputRef}
                    className="hidden"
                    accept={ACCEPTED_EXTENSIONS.join(",")}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="border-green-500 text-green-600 hover:bg-green-50 bg-transparent"
                    onClick={(e) => {
                      e.stopPropagation()
                      fileInputRef.current?.click()
                    }}
                  >
                    Choisir des fichiers
                  </Button>
                </div>

                {fileError && <p className="text-sm text-red-600">{fileError}</p>}

                {attachments.length > 0 && (
                  <div className="space-y-2 mt-2">
                    {attachments.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                        <div className="flex items-center space-x-2">
                          <FileText className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">{file.name}</span>
                          <span className="text-xs text-gray-500">({(file.size / 1024).toFixed(1)} KB)</span>
                        </div>
                        <Button type="button" variant="ghost" size="sm" onClick={(e) => {
                            e.stopPropagation()
                            removeAttachment(index)
                          }}>
                          <X className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <AlertDescription className="text-green-700">
                  <strong>Conseil :</strong> Plus votre description est détaillée, plus nous pourrons vous aider
                  rapidement. Les étiquettes seront générées automatiquement pour faciliter le traitement.
                </AlertDescription>
              </Alert>

              <DialogFooter className="flex space-x-3">
                <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
                  Annuler
                </Button>
                <Button
                  type="submit"
                  disabled={!isComplete}
                  className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
                >
                  Créer le ticket
                </Button>
              </DialogFooter>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
