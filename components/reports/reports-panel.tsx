"use client"

import { useState } from "react"
import { Download, FileText, Search, Star, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { buildCsv, downloadCsv, filterTickets, REPORT_TYPES, type Report } from "@/lib/reports"
import { formatDateTime, type Ticket } from "@/lib/tickets"

interface ReportsPanelProps {
  reports: Report[]
  tickets: Ticket[]
  onChange: (reports: Report[]) => void
}

export default function ReportsPanel({ reports, tickets, onChange }: ReportsPanelProps) {
  const [search, setSearch] = useState("")
  const [onlyFavorites, setOnlyFavorites] = useState(false)

  const update = (id: string, changes: Partial<Report>) =>
    onChange(reports.map((report) => (report.id === id ? { ...report, ...changes } : report)))

  const download = (report: Report) => {
    downloadCsv(report.name, buildCsv(report.name, filterTickets(tickets, report), report.includeTickets))
    update(report.id, { downloads: report.downloads + 1 })
  }

  const visibleReports = reports.filter(
    (report) =>
      report.name.toLowerCase().includes(search.trim().toLowerCase()) && (!onlyFavorites || report.favorite),
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            aria-label="Rechercher un rapport"
            placeholder="Rechercher un rapport..."
            className="pl-10"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Button
          variant={onlyFavorites ? "default" : "outline"}
          aria-pressed={onlyFavorites}
          onClick={() => setOnlyFavorites(!onlyFavorites)}
        >
          <Star className="h-4 w-4 mr-2" />
          Favoris
        </Button>
      </div>

      {visibleReports.map((report) => (
        <div
          key={report.id}
          className="bg-white p-6 rounded-xl border border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-gray-900 break-words">{report.name}</h3>
              <Badge variant="outline">{REPORT_TYPES[report.type].label}</Badge>
              {report.category && <Badge variant="outline">{report.category}</Badge>}
            </div>
            {report.description && <p className="text-gray-600 mt-1 break-words">{report.description}</p>}
            <p className="text-sm text-gray-500 mt-1">
              Créé le {formatDateTime(report.createdAt)} · {report.downloads} téléchargement(s)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Favori"
              aria-pressed={report.favorite}
              onClick={() => update(report.id, { favorite: !report.favorite })}
            >
              <Star className={`h-4 w-4 ${report.favorite ? "fill-yellow-400 text-yellow-400" : ""}`} />
            </Button>
            <Button className="bg-green-600 hover:bg-green-700" onClick={() => download(report)}>
              <Download className="h-4 w-4 mr-2" />
              Télécharger
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Supprimer"
              className="text-red-600"
              onClick={() => onChange(reports.filter((item) => item.id !== report.id))}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ))}

      {visibleReports.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">
            {reports.length === 0 ? "Vous n'avez pas encore créé de rapport." : "Aucun rapport ne correspond."}
          </p>
        </div>
      )}
    </div>
  )
}
