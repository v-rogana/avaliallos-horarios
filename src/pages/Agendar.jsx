import { useState, useEffect, useCallback } from 'react'
import { Calendar, Loader2, AlertCircle, RefreshCw } from 'lucide-react'
import {
  startOfWeek,
  endOfWeek,
  format,
} from 'date-fns'
import WeeklyCalendar from '../components/WeeklyCalendar'
import BookingForm from '../components/BookingForm'
import { supabase } from '../lib/supabase'

export default function Agendar() {
  const [slots, setSlots] = useState([])
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null) // { day, hour, slot }

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      // Fetch available slots
      const { data: slotsData, error: slotsError } = await supabase
        .from('slots_disponiveis')
        .select('*')

      if (slotsError) throw slotsError

      // Fetch existing bookings
      const { data: bookingsData, error: bookingsError } = await supabase
        .from('agendamentos')
        .select('*')
        .neq('status', 'cancelado')

      if (bookingsError) throw bookingsError

      setSlots(slotsData || [])
      setBookings(bookingsData || [])
    } catch (err) {
      console.error('Error fetching data:', err)
      setError('Não foi possível carregar os horários. Verifique sua conexão.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  function handleSlotClick(day, hour, slot) {
    setSelectedSlot({ day, hour, slot })
  }

  function handleBookingSuccess() {
    setSelectedSlot(null)
    fetchData() // Refresh data
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <Loader2 className="w-8 h-8 animate-spin text-allos-500 mb-3" />
        <p className="text-surface-500">Carregando horários disponíveis...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <AlertCircle className="w-8 h-8 text-red-400 mb-3" />
        <p className="text-surface-600 mb-4">{error}</p>
        <button onClick={fetchData} className="btn-primary flex items-center gap-2">
          <RefreshCw className="w-4 h-4" />
          Tentar novamente
        </button>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl text-surface-900">
          Agendar Avaliação
        </h1>
        <p className="text-surface-500 mt-1">
          Escolha um horário disponível para realizar sua avaliação de aptidão clínica.
        </p>
      </div>

      {/* Info banner */}
      <div className="mb-4 p-3 rounded-lg bg-allos-50 border border-allos-200 text-sm text-allos-800
                     flex items-start gap-2">
        <Calendar className="w-4 h-4 mt-0.5 shrink-0" />
        <div>
          <strong>Como agendar:</strong> clique em um horário verde para selecionar. 
          Você preencherá um breve formulário e receberá confirmação por WhatsApp.
          Cada avaliação tem duração de <strong>1 hora</strong>.
        </div>
      </div>

      {/* Available slots count */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-surface-500">
          {slots.filter(s => !s.ja_agendado).length} horário(s) disponível(is)
        </p>
        <button
          onClick={fetchData}
          className="text-sm text-surface-500 hover:text-allos-600 flex items-center gap-1
                   transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Atualizar
        </button>
      </div>

      {/* Calendar */}
      <WeeklyCalendar
        slots={slots}
        bookings={bookings}
        onSlotClick={handleSlotClick}
        mode="booking"
      />

      {/* Booking modal */}
      {selectedSlot && (
        <BookingForm
          day={selectedSlot.day}
          hour={selectedSlot.hour}
          onClose={() => setSelectedSlot(null)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  )
}
