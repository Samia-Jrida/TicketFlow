import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

const COLORS = {
  blue: "from-blue-400 to-blue-600",
  green: "from-green-400 to-green-600",
  orange: "from-orange-400 to-orange-600",
  red: "from-red-400 to-red-600",
  purple: "from-purple-400 to-purple-600",
}

interface StatCardProps {
  label: string
  value: number | string
  hint?: string
  icon: LucideIcon
  color: keyof typeof COLORS
}

export default function StatCard({ label, value, hint, icon: Icon, color }: StatCardProps) {
  return (
    <div className="group relative">
      <div
        className={cn(
          "absolute -inset-1 bg-gradient-to-r rounded-2xl blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200",
          COLORS[color],
        )}
      />
      <div className="relative bg-white p-6 rounded-2xl shadow-xl border border-gray-100 h-full">
        <div className="flex items-center justify-between mb-4">
          <div className={cn("w-12 h-12 bg-gradient-to-br rounded-2xl flex items-center justify-center", COLORS[color])}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-gray-900">{value}</div>
            <p className="text-sm text-gray-600">{label}</p>
          </div>
        </div>
        {hint && <p className="text-xs text-gray-500">{hint}</p>}
      </div>
    </div>
  )
}
