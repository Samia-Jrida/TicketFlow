"use client"

import { Suspense } from "react"
import { useAuth } from "@/contexts/auth-context"
import DashboardLayout from "@/components/layout/dashboard-layout"
import EmployeeDashboard from "@/components/dashboards/employee-dashboard"
import TechnicianDashboard from "@/components/dashboards/technician-dashboard"
import AdminDashboard from "@/components/dashboards/admin-dashboard"

const DASHBOARDS = {
  employee: EmployeeDashboard,
  technician: TechnicianDashboard,
  admin: AdminDashboard,
}

export default function DashboardPage() {
  const { user } = useAuth()
  const Dashboard = user ? DASHBOARDS[user.role] : null

  return (
    <DashboardLayout>
      <Suspense>{Dashboard && <Dashboard />}</Suspense>
    </DashboardLayout>
  )
}
