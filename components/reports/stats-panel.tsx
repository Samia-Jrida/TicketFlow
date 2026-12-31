"use client"

import { useState, type ReactElement } from "react"
import type { DateRange } from "react-day-picker"
import { AlertTriangle, CheckCircle, Clock, Download, FileText } from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { Button } from "@/components/ui/button"
import StatCard from "@/components/dashboards/stat-card"
import CategorySelect from "@/components/reports/category-select"
import PeriodPicker, { toPeriod } from "@/components/reports/period-picker"
import { buildCsv, computeStats, downloadCsv, filterTickets, monthlyActivity } from "@/lib/reports"
import type { Ticket, TicketStatus } from "@/lib/tickets"

const STATUS_FILL: Record<TicketStatus, string> = {
  Ouvert: "#3B82F6",
  "En cours": "#F97316",
  "En attente": "#EAB308",
  Résolu: "#10B981",
  Fermé: "#6B7280",
}

function ChartCard({ title, isEmpty, children }: { title: string; isEmpty: boolean; children: ReactElement }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      <div className="h-[280px]">
        {isEmpty ? (
          <p className="h-full flex items-center justify-center text-gray-500">Aucune donnée sur cette sélection.</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {children}
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}

export default function StatsPanel({ tickets }: { tickets: Ticket[] }) {
  const [range, setRange] = useState<DateRange>()
  const [category, setCategory] = useState<string>()

  const selection = filterTickets(tickets, { ...toPeriod(range), category })
  const stats = computeStats(selection)
  const statuses = stats.byStatus.filter((item) => item.value > 0)
  const isEmpty = selection.length === 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <PeriodPicker value={range} onChange={setRange} />
        <CategorySelect value={category} onChange={setCategory} />
        <Button
          variant="outline"
          className="sm:ml-auto"
          onClick={() => downloadCsv("statistiques-tickets", buildCsv("Statistiques des tickets", selection))}
        >
          <Download className="mr-2 h-4 w-4" />
          Exporter en CSV
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Tickets créés" value={stats.total} icon={FileText} color="blue" />
        <StatCard label="Résolus" value={stats.resolved} icon={CheckCircle} color="green" />
        <StatCard label="Résolution moyenne" value={stats.averageResolution} icon={Clock} color="orange" />
        <StatCard label="Urgents actifs" value={stats.urgent} icon={AlertTriangle} color="red" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <ChartCard title="Activité des six derniers mois" isEmpty={isEmpty}>
          <BarChart data={monthlyActivity(selection)}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} width={30} />
            <Tooltip />
            <Legend />
            <Bar dataKey="created" name="Créés" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="resolved" name="Résolus" fill="#10B981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartCard>

        <ChartCard title="Statut des tickets" isEmpty={isEmpty}>
          <PieChart>
            <Pie data={statuses} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} label>
              {statuses.map((item) => (
                <Cell key={item.name} fill={STATUS_FILL[item.name]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ChartCard>

        <ChartCard title="Répartition par catégorie" isEmpty={isEmpty}>
          <BarChart layout="vertical" data={stats.byCategory.filter((item) => item.value > 0)}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" allowDecimals={false} />
            <YAxis dataKey="name" type="category" width={90} />
            <Tooltip />
            <Bar dataKey="value" name="Tickets" fill="#3B82F6" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ChartCard>

        <ChartCard title="Tickets par technicien" isEmpty={stats.byTechnician.length === 0}>
          <BarChart layout="vertical" data={stats.byTechnician}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" allowDecimals={false} />
            <YAxis dataKey="name" type="category" width={110} />
            <Tooltip />
            <Legend />
            <Bar dataKey="resolved" name="Résolus" stackId="tickets" fill="#10B981" />
            <Bar dataKey="active" name="Actifs" stackId="tickets" fill="#F97316" />
          </BarChart>
        </ChartCard>
      </div>
    </div>
  )
}
