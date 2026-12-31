"use client"

import { useState, type FormEvent } from "react"
import type { DateRange } from "react-day-picker"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import CategorySelect from "@/components/reports/category-select"
import PeriodPicker, { toPeriod } from "@/components/reports/period-picker"
import { REPORT_TYPES, type Report, type ReportType } from "@/lib/reports"
import { createId } from "@/lib/tickets"

interface CreateReportDialogProps {
  onCreate: (report: Report) => void
  onClose: () => void
}

export default function CreateReportDialog({ onCreate, onClose }: CreateReportDialogProps) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [type, setType] = useState<ReportType>("weekly")
  const [range, setRange] = useState<DateRange>()
  const [category, setCategory] = useState<string>()
  const [includeTickets, setIncludeTickets] = useState(true)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const now = new Date()
    const { days } = REPORT_TYPES[type]
    const period = days
      ? { from: new Date(now.getTime() - days * 86_400_000).toISOString(), to: now.toISOString() }
      : toPeriod(range)

    onCreate({
      id: createId("R"),
      name: name.trim(),
      description: description.trim(),
      type,
      createdAt: now.toISOString(),
      favorite: false,
      downloads: 0,
      includeTickets,
      category,
      ...period,
    })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Créer un rapport</DialogTitle>
          <DialogDescription>Le rapport est calculé à partir des tickets, puis téléchargeable en CSV.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="report-name">Nom du rapport</Label>
            <Input id="report-name" required value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="report-description">Description (optionnel)</Label>
            <Textarea
              id="report-description"
              rows={2}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="report-type">Type de rapport</Label>
            <Select value={type} onValueChange={(value) => setType(value as ReportType)}>
              <SelectTrigger id="report-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(REPORT_TYPES).map(([value, option]) => (
                  <SelectItem key={value} value={value}>
                    {option.label} – {option.description}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap gap-3">
            {type === "custom" && <PeriodPicker value={range} onChange={setRange} />}
            <CategorySelect value={category} onChange={setCategory} />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="include-tickets">Inclure la liste détaillée des tickets</Label>
            <Switch id="include-tickets" checked={includeTickets} onCheckedChange={setIncludeTickets} />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" disabled={!name.trim()} className="bg-green-600 hover:bg-green-700">
              Générer le rapport
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
