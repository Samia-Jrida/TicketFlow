"use client"

import type { ReactNode } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ContactPanel, FaqPanel } from "@/components/support/support-panels"
import { useDashboardTab } from "@/hooks/use-dashboard-tab"

const TRIGGER_CLASS = "data-[state=active]:bg-green-600 data-[state=active]:text-white"

export default function DashboardTabs({ ticketsLabel, children }: { ticketsLabel: string; children: ReactNode }) {
  const [tab, setTab] = useDashboardTab()

  return (
    <Tabs
      value={tab}
      onValueChange={setTab}
      className="bg-white rounded-2xl shadow-xl border border-gray-100 p-4 md:p-6"
    >
      <TabsList className="grid w-full grid-cols-3 mb-6">
        <TabsTrigger value="tickets" className={TRIGGER_CLASS}>
          {ticketsLabel}
        </TabsTrigger>
        <TabsTrigger value="faq" className={TRIGGER_CLASS}>
          FAQ
        </TabsTrigger>
        <TabsTrigger value="contact" className={TRIGGER_CLASS}>
          Contact
        </TabsTrigger>
      </TabsList>
      <TabsContent value="tickets">{children}</TabsContent>
      <TabsContent value="faq">
        <FaqPanel />
      </TabsContent>
      <TabsContent value="contact">
        <ContactPanel />
      </TabsContent>
    </Tabs>
  )
}
