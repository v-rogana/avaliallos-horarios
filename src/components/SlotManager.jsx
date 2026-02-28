import { useState, useEffect, useMemo } from 'react'
import { Plus, Trash2, ChevronLeft, ChevronRight, Clock, Loader2, AlertCircle } from 'lucide-react'
import {
  startOfWeek,
  endOfWeek,
  addWeeks,
  subWeeks,
  eachDayOfInterval,
  format,
  isToday,
  isBefore,
  startOfDay,
  parseISO,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { supabase } from '../lib/supabase'

const HOURS = Array.from({ length: 13 }, (_, i) => i + 7) // 7h to 19h

export default function SlotManager({ avaliadorId, avaliadorNome }) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [mySlots, setMySlots] = useState([])
  const [allSlots, setAllSlots] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null) // "dateStr_timeStr" of slot being modified

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 })
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd })
  const today = new Date()

  useEffect(() => {
    fetchSlots()
  }, [currentDate, avaliadorId])

  async function fetchSlots() {
    setLoading(true)
    const startStr = format(weekStart, 'yyyy-MM-dd')
    const endStr = format(weekEnd, 'yyyy-MM-dd')

    // Fetch my slots
    const { data: mine } = await supabase
      .from('disponibilidades')
      .select('*')
      .eq('avaliador_id', avaliadorId)
      .gte('data', startStr)
      .lte('data', endStr)

    // Fetch all slots for context (to see who else is available)
    const { data: all } = await supabase
      .from('slots_disponiveis')
      .select('*')
      .gte('data', startStr)
      .lte('data', endStr)

    setMySlots(mine || [])
    setAllSlots(all || [])
    setLoading(false)
  }

  const mySlotMap = useMemo(() => {
    const map = {}
    mySlots.forEach((s) => {
      const key = `${s.data}_${s.horario_inicio.substring(0, 5)}`
      map[key] = s
    })
    return map
  }, [mySlots])

  const allSlotMap = useMemo(() => {
    const map = {}
    allSlots.forEach((s) => {
      const key = `${s.data}_${s.horario_inicio.substring(0, 5)}`
      map[key] = s
    })
    return map
  }, [allSlots])

  async function toggleSlot(day, hour) {
    const dateStr = format(day, 'yyyy-MM-dd')
    const timeStr = `${String(hour).padStart(2, '0')}:00`
    const key = `${dateStr}_${timeStr}`

    setActionLoading(key)

    const existing = mySlotMap[key]

    if (existing) {
      // Remove slot
      await supabase.from('disponibilidades').delete().eq('id', existing.id)
    } else {
      // Add slot
      await supabase.from('disponibilidades').insert({
        avaliador_id: avaliadorId,
        data: dateStr,
        horario_inicio: timeStr,
      })
    }

    await fetchSlots()
    setActionLoading(null)
  }

  function getSlotInfo(day, hour) {
    const dateStr = format(day, 'yyyy-MM-dd')
    const timeStr = `${String(hour).padStart(2, '0')}:00`
    const key = `${dateStr}_${timeStr}`

    const isMine = !!mySlotMap[key]
    const allSlot = allSlotMap[key]
    const isPast = isBefore(day, startOfDay(today)) && !isToday(day)
    const isBooked = allSlot?.ja_agendado || false
    const otherCount = allSlot ? allSlot.total_avaliadores - (isMine ? 1 : 0) : 0
    const isLoading = actionLoading === key

    return { isMine, isPast, isBooked, otherCount, isLoading, totalAvaliadores: allSlot?.total_avaliadores || 0 }
  }

  return (
    <div className="card overflow-hidden">
      {/* Header */}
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
            Clique nos horários para disponibilizar ou remover
          </p>
        </div>

        <button
          onClick={() => setCurrentDate(addWeeks(currentDate, 1))}
          className="p-2 rounded-lg hover:bg-surface-200 text-surface-600 transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          {/* Day headers */}
          <div className="grid grid-cols-[70px_repeat(7,1fr)] border-b border-surface-200">
            <div className="p-2" />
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

          {/* Time rows */}
          {loading ? (
            <div className="flex items-center justify-center py-20 text-surface-400">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              Carregando disponibilidades...
            </div>
          ) : (
            <div className="max-h-[500px] overflow-y-auto">
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="grid grid-cols-[70px_repeat(7,1fr)] border-b border-surface-100"
                >
                  <div className="p-2 flex items-center justify-end pr-3">
                    <span className="text-xs font-medium text-surface-400">
                      {`${String(hour).padStart(2, '0')}:00`}
                    </span>
                  </div>

                  {weekDays.map((day) => {
                    const { isMine, isPast, isBooked, otherCount, isLoading, totalAvaliadores } = getSlotInfo(day, hour)

                    return (
                      <div
                        key={`${day.toISOString()}_${hour}`}
                        className="border-l border-surface-100 p-1 min-h-[52px]"
                      >
                        {isPast ? (
                          <div className="w-full h-full rounded-lg bg-surface-50" />
                        ) : isBooked ? (
                          <div className="slot-booked text-xs h-full relative">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span className="font-medium">{`${String(hour).padStart(2, '0')}:00`}</span>
                            </div>
                            <span className="text-[10px]">Agendado</span>
                            {isMine && (
                              <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-allos-400" />
                            )}
                          </div>
                        ) : (
                          <button
                            onClick={() => toggleSlot(day, hour)}
                            disabled={isLoading}
                            className={`w-full text-left text-xs h-full rounded-lg p-2.5
                                      transition-all duration-200 border-2
                                      ${isMine
                                        ? 'bg-allos-500 border-allos-600 text-white hover:bg-allos-600'
                                        : 'bg-white border-surface-200 text-surface-500 hover:border-allos-300 hover:bg-allos-50'
                                      }
                                      ${isLoading ? 'opacity-50' : ''}`}
                          >
                            {isLoading ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <>
                                <div className="flex items-center gap-1">
                                  {isMine ? (
                                    <Trash2 className="w-3 h-3" />
                                  ) : (
                                    <Plus className="w-3 h-3" />
                                  )}
                                  <span className="font-medium">{`${String(hour).padStart(2, '0')}:00`}</span>
                                </div>
                                {isMine && otherCount > 0 && (
                                  <span className="text-[10px] text-allos-100 mt-0.5 block">
                                    +{otherCount} avaliador(es)
                                  </span>
                                )}
                                {!isMine && otherCount > 0 && (
                                  <span className="text-[10px] text-surface-400 mt-0.5 block">
                                    {otherCount} avaliador(es)
                                  </span>
                                )}
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 p-3 border-t border-surface-200 bg-surface-50 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-allos-500 border-2 border-allos-600" />
          <span className="text-surface-600">Minha disponibilidade</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-white border-2 border-surface-200" />
          <span className="text-surface-600">Vazio (clique para adicionar)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-surface-200 border-2 border-surface-300" />
          <span className="text-surface-600">Agendado</span>
        </div>
      </div>
    </div>
  )
}
