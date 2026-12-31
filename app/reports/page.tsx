"use client"

import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import PageHeader from "@/components/dashboards/page-header"
import DashboardLayout from "@/components/layout/dashboard-layout"
import CreateReportDialog from "@/components/reports/create-report-dialog"
import ReportsPanel from "@/components/reports/reports-panel"
import StatsPanel from "@/components/reports/stats-panel"
import { useTickets } from "@/contexts/ticket-context"
import { useToast } from "@/hooks/use-toast"
import { loadReports, saveReports, type Report } from "@/lib/reports"

export default function ReportsPage() {
  const { tickets } = useTickets()
  const { toast } = useToast()
  const [tab, setTab] = useState("stats")
  const [reports, setReports] = useState<Report[]>([])
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  useEffect(() => setReports(loadReports()), [])

  const updateReports = (next: Report[]) => {
    saveReports(next)
    setReports(next)
  }

  const handleCreate = (report: Report) => {
    updateReports([report, ...reports])
    setIsCreateOpen(false)
    setTab("reports")
    toast({ title: "Rapport généré", description: "Il est prêt à être téléchargé." })
  }

  return (
    <DashboardLayout allow={["technician", "admin"]}>
      <div className="space-y-8">
        <PageHeader
          title={
            <>
              Analytiques & <span className="text-green-600">Rapports</span>
            </>
          }
          subtitle="Mesurez les performances et gérez vos rapports"
        >
          <Button size="lg" className="bg-green-600 hover:bg-green-700" onClick={() => setIsCreateOpen(true)}>
            <Plus className="mr-2 h-5 w-5" />
            Nouveau rapport
          </Button>
        </PageHeader>

        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2 mx-auto">
            <TabsTrigger value="stats">Statistiques</TabsTrigger>
            <TabsTrigger value="reports">Mes rapports ({reports.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="stats">
            <StatsPanel tickets={tickets} />
          </TabsContent>
          <TabsContent value="reports">
            <ReportsPanel reports={reports} tickets={tickets} onChange={updateReports} />
          </TabsContent>
        </Tabs>
      </div>

      {isCreateOpen && <CreateReportDialog onCreate={handleCreate} onClose={() => setIsCreateOpen(false)} />}
    </DashboardLayout>
  )
}
