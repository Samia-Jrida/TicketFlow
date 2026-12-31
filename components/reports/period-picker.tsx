"use client"

import { CalendarIcon } from "lucide-react"
import { endOfDay, format } from "date-fns"
import { fr } from "date-fns/locale"
import type { DateRange } from "react-day-picker"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

interface PeriodPickerProps {
  value: DateRange | undefined
  onChange: (range: DateRange | undefined) => void
}

const formatDay = (date: Date) => format(date, "dd MMM yyyy", { locale: fr })

/** Convertit une sélection de calendrier en bornes ISO, dernier jour inclus. */
export function toPeriod(range: DateRange | undefined) {
  if (!range?.from) return {}
  return { from: range.from.toISOString(), to: endOfDay(range.to ?? range.from).toISOString() }
}

export default function PeriodPicker({ value, onChange }: PeriodPickerProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="justify-start text-left font-normal">
          <CalendarIcon className="mr-2 h-4 w-4" />
          {value?.from
            ? `${formatDay(value.from)} – ${formatDay(value.to ?? value.from)}`
            : "Toutes les dates"}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar mode="range" selected={value} onSelect={onChange} locale={fr} />
        {value && (
          <Button variant="ghost" className="w-full" onClick={() => onChange(undefined)}>
            Effacer
          </Button>
        )}
      </PopoverContent>
    </Popover>
  )
}
