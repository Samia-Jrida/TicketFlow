"use client"

import { AlertCircle, CheckCircle, Clock, User } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import PageHeader from "@/components/dashboards/page-header"
import StatCard from "@/components/dashboards/stat-card"
import DashboardLayout from "@/components/layout/dashboard-layout"
import TicketActions from "@/components/tickets/ticket-actions"
import TicketList from "@/components/tickets/ticket-list"
import { useAuth } from "@/contexts/auth-context"
import { useTickets } from "@/contexts/ticket-context"
import { isClosed } from "@/lib/tickets"

export default function TechnicianTicketsPage() {
  const { user } = useAuth()
  const { tickets } = useTickets()

  const myTickets = tickets.filter((ticket) => ticket.assignedTo?.id === user?.id)
  const active = myTickets.filter((ticket) => !isClosed(ticket))
  const done = myTickets.filter(isClosed)

  return (
    <DashboardLayout allow={["technician"]}>
      <div className="space-y-8">
        <PageHeader
          title={
            <>
              Bonjour <span className="text-blue-600">{user?.name.split(" ")[0]}</span> 👋
            </>
          }
          subtitle="Voici vos tickets assignés"
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard label="Total assignés" value={myTickets.length} icon={User} color="blue" />
          <StatCard label="Actifs" value={active.length} icon={Clock} color="orange" />
          <StatCard label="Terminés" value={done.length} icon={CheckCircle} color="green" />
          <StatCard
            label="Urgents"
            value={active.filter((ticket) => ticket.priority === "Urgent").length}
            hint="Parmi vos tickets actifs"
            icon={AlertCircle}
            color="red"
          />
        </div>

        <Tabs defaultValue="active" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2 mx-auto">
            <TabsTrigger value="active">Actifs ({active.length})</TabsTrigger>
            <TabsTrigger value="done">Terminés ({done.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="active">
            <TicketList
              tickets={active}
              emptyMessage="Prenez en charge un ticket depuis le tableau de bord."
              renderActions={(ticket, open) => <TicketActions ticket={ticket} onOpen={open} />}
            />
          </TabsContent>
          <TabsContent value="done">
            <TicketList
              tickets={done}
              emptyMessage="Les tickets que vous résolvez apparaîtront ici."
              renderActions={(ticket, open) => <TicketActions ticket={ticket} onOpen={open} />}
            />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
