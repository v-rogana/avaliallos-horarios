import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Clock, User } from 'lucide-react'
import {
  startOfWeek,
  endOfWeek,
  addWeeks,
  subWeeks,
  eachDayOfInterval,
  format,
  isSameDay,
  isToday,
  isBefore,
  startOfDay,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'

const HOURS = Array.from({ length: 13 }, (_, i) => i + 7) // 7h to 19h

export default function WeeklyCalendar({ slots = [], bookings = [], onSlotClick, mode = 'booking' }) {
  const [currentDate, setCurrentDate] = useState(new Date())

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }) // Monday
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 })
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd })

  const today = new Date()

  // Build a map of slots: "YYYY-MM-DD_HH:mm" => slot data
  const slotMap = useMemo(() => {
    const map = {}
    slots.forEach((slot) => {
      const key = `${slot.data}_${slot.horario_inicio.substring(0, 5)}`
      if (!map[key]) {
        map[key] = { ...slot, count: 0 }
      }
      map[key].count = slot.total_avaliadores || 1
      map[key].ja_agendado = slot.ja_agendado || false
    })
    return map
  }, [slots])

  // Build a map of bookings
  const bookingMap = useMemo(() => {
    const map = {}
    bookings.forEach((b) => {
      const key = `${b.data}_${b.horario_inicio.substring(0, 5)}`
      map[key] = b
    })
    return map
  }, [bookings])

  function getSlotStatus(day, hour) {
    const dateStr = format(day, 'yyyy-MM-dd')
    const timeStr = `${String(hour).padStart(2, '0')}:00`
    const key = `${dateStr}_${timeStr}`

    const slot = slotMap[key]
    const booking = bookingMap[key]

    if (isBefore(day, startOfDay(today)) && !isToday(day)) {
      return { status: 'past', slot: null }
    }

    if (!slot) {
      return { status: 'empty', slot: null }
    }

    if (slot.ja_agendado || booking) {
      return { status: 'booked', slot, booking }
    }

    return { status: 'available', slot }
  }

  return (
    <div className="card overflow-hidden">
      {/* Week navigation */}
      <div className="flex items-center justify-between p-4 border-b border-surface-200 bg-surface-50">
        <button
          onClick={() => setCurrentDate(subWeeks(currentDate, 1))}
          className="p-2 rounded-lg hover:bg-surface-200 text-surface-600 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="text-center">
          <h3 className="font-semibold text-surface-800">
            {format(weekStart, "d 'de' MMMM", { locale: ptBR })} — {format(weekEnd, "d 'de' MMMM", { locale: ptBR })}
          </h3>
          <p className="text-xs text-surface-500 mt-0.5">
            {format(weekStart, 'yyyy')}
          </p>
        </div>

        <button
          onClick={() => setCurrentDate(addWeeks(currentDate, 1))}
          className="p-2 rounded-lg hover:bg-surface-200 text-surface-600 transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Calendar grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          {/* Day headers */}
          <div className="grid grid-cols-[70px_repeat(7,1fr)] border-b border-surface-200">
            <div className="p-2" /> {/* Empty corner */}
            {weekDays.map((day) => (
              <div
                key={day.toISOString()}
                className={`p-2 text-center border-l border-surface-200
                          ${isToday(day) ? 'bg-allos-50' : ''}`}
              >
                <p className="text-xs font-medium text-surface-500 uppercase">
                  {format(day, 'EEE', { locale: ptBR })}
                </p>
                <p className={`text-lg font-semibold mt-0.5
                            ${isToday(day) ? 'text-allos-600' : 'text-surface-800'}`}>
                  {format(day, 'd')}
                </p>
              </div>
            ))}
          </div>

          {/* Time slots */}
          <div className="max-h-[500px] overflow-y-auto">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="grid grid-cols-[70px_repeat(7,1fr)] border-b border-surface-100"
              >
                {/* Hour label */}
                <div className="p-2 flex items-center justify-end pr-3">
                  <span className="text-xs font-medium text-surface-400">
                    {`${String(hour).padStart(2, '0')}:00`}
                  </span>
                </div>

                {/* Day cells */}
                {weekDays.map((day) => {
                  const { status, slot } = getSlotStatus(day, hour)

                  return (
                    <div
                      key={`${day.toISOString()}_${hour}`}
                      className="border-l border-surface-100 p-1 min-h-[52px]"
                    >
                      {status === 'available' && (
                        <button
                          onClick={() => onSlotClick?.(day, hour, slot)}
                          className="slot-available w-full text-left text-xs h-full"
                        >
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span className="font-medium">{`${String(hour).padStart(2, '0')}:00`}</span>
                          </div>
                          {mode === 'booking' && slot?.count >= 2 && (
                            <div className="flex items-center gap-0.5 mt-0.5 text-allos-600">
                              <User className="w-3 h-3" />
                              <span>2 avaliadores</span>
                            </div>
                          )}
                        </button>
                      )}

                      {status === 'booked' && (
                        <div className="slot-booked text-xs h-full">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span className="font-medium">{`${String(hour).padStart(2, '0')}:00`}</span>
                          </div>
                          <span className="text-[10px]">Agendado</span>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 p-3 border-t border-surface-200 bg-surface-50 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-allos-100 border-2 border-allos-300" />
          <span className="text-surface-600">Disponível</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-surface-200 border-2 border-surface-300" />
          <span className="text-surface-600">Agendado</span>
        </div>
      </div>
    </div>
  )
}
