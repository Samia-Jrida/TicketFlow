"use client"

import { useRouter, useSearchParams } from "next/navigation"

const TABS = ["tickets", "faq", "contact"]

/** Onglet actif du tableau de bord, porté par l'URL (`/dashboard?tab=faq`) pour être partageable. */
export function useDashboardTab() {
  const router = useRouter()
  const requested = useSearchParams().get("tab") ?? ""
  const tab = TABS.includes(requested) ? requested : TABS[0]
  const setTab = (next: string) => router.replace(`/dashboard?tab=${next}`, { scroll: false })
  return [tab, setTab] as const
}
