import { useState } from 'react'
import { X, Calendar, Clock, Loader2, CheckCircle } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { supabase } from '../lib/supabase'

const CATEGORIAS = [
  { value: 'primeira_tentativa', label: 'Estou no processo seletivo para estágio clínico (primeira tentativa)' },
  { value: 'segunda_tentativa', label: 'Estou no processo seletivo para estágio clínico (segunda tentativa ou mais)' },
  { value: 'reavaliacao', label: 'Já atendo na Allos, e quero uma reavaliação' },
  { value: 'testar_habilidades', label: 'Apenas quero testar minhas habilidades clínicas' },
  { value: 'omnia_acp', label: 'Faço parte da formação Omnia ACP' },
  { value: 'outro', label: 'Outro' },
]

export default function BookingForm({ day, hour, onClose, onSuccess }) {
  const [form, setForm] = useState({
    nome_completo: '',
    telefone: '',
    participou_grupo_pratica: null,
    categoria: '',
    categoria_outro: '',
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const dateStr = format(day, 'yyyy-MM-dd')
  const timeStr = `${String(hour).padStart(2, '0')}:00`
  const displayDate = format(day, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })
  const displayTime = `${timeStr} - ${String(hour + 1).padStart(2, '0')}:00`

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setError('')
  }

  function formatPhone(value) {
    const digits = value.replace(/\D/g, '')
    if (digits.length <= 2) return digits
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
    if (digits.length <= 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`
  }

  async function handleSubmit(e) {
    e.preventDefault()

    // Validations
    if (!form.nome_completo.trim()) return setError('Informe seu nome completo')
    if (form.telefone.replace(/\D/g, '').length < 10) return setError('Informe um telefone válido')
    if (form.participou_grupo_pratica === null) return setError('Informe se participou de grupo de prática')
    if (!form.categoria) return setError('Selecione sua categoria')
    if (form.categoria === 'outro' && !form.categoria_outro.trim()) return setError('Especifique sua categoria')

    setLoading(true)
    setError('')

    try {
      // Check if slot is still available
      const { data: existing } = await supabase
        .from('agendamentos')
        .select('id')
        .eq('data', dateStr)
        .eq('horario_inicio', timeStr)
        .neq('status', 'cancelado')
        .single()

      if (existing) {
        setError('Este horário acabou de ser agendado por outra pessoa. Tente outro horário.')
        setLoading(false)
        return
      }
    } catch {
      // No existing booking = good, continue
    }

    try {
      const { error: insertError } = await supabase.from('agendamentos').insert({
        data: dateStr,
        horario_inicio: timeStr,
        nome_completo: form.nome_completo.trim(),
        telefone: form.telefone.trim(),
        participou_grupo_pratica: form.participou_grupo_pratica,
        categoria: form.categoria,
        categoria_outro: form.categoria === 'outro' ? form.categoria_outro.trim() : null,
        status: 'pendente',
      })

      if (insertError) throw insertError

      setSuccess(true)
      setTimeout(() => {
        onSuccess?.()
      }, 2500)
    } catch (err) {
      console.error(err)
      setError('Erro ao agendar. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="card p-8 max-w-md w-full text-center animate-slide-up">
          <div className="w-16 h-16 bg-allos-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-allos-600" />
          </div>
          <h3 className="font-display text-2xl text-surface-900 mb-2">Agendamento Realizado!</h3>
          <p className="text-surface-600">
            Sua avaliação foi agendada para <strong>{displayDate}</strong> às <strong>{displayTime}</strong>.
            Entraremos em contato pelo WhatsApp para confirmar.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-12 sm:pt-20 bg-black/50 backdrop-blur-sm overflow-y-auto">
      <div className="card w-full max-w-lg animate-slide-up mb-8">
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-surface-200">
          <div>
            <h3 className="font-display text-xl text-surface-900">Agendar Avaliação</h3>
            <p className="text-sm text-surface-500 mt-1">Preencha os dados abaixo para confirmar</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-100 text-surface-400
                      hover:text-surface-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected slot info */}
        <div className="mx-5 mt-4 p-3 rounded-lg bg-allos-50 border border-allos-200
                       flex items-center gap-3">
          <Calendar className="w-5 h-5 text-allos-600 shrink-0" />
          <div>
            <p className="text-sm font-medium text-allos-800 capitalize">{displayDate}</p>
            <p className="text-xs text-allos-600 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {displayTime} (1 hora)
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Nome */}
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1.5">
              1. Nome completo <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={form.nome_completo}
              onChange={(e) => updateField('nome_completo', e.target.value)}
              placeholder="Seu nome completo"
              className="input-field"
            />
          </div>

          {/* Telefone */}
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1.5">
              2. Telefone <span className="text-red-400">*</span>
            </label>
            <input
              type="tel"
              value={form.telefone}
              onChange={(e) => updateField('telefone', formatPhone(e.target.value))}
              placeholder="(31) 99999-9999"
              className="input-field"
              maxLength={16}
            />
          </div>

          {/* Grupo de Prática */}
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-2">
              3. Você já participou de algum grupo de Prática Clínica da Allos? <span className="text-red-400">*</span>
            </label>
            <div className="flex gap-3">
              {[true, false].map((val) => (
                <button
                  key={String(val)}
                  type="button"
                  onClick={() => updateField('participou_grupo_pratica', val)}
                  className={`flex-1 py-2.5 rounded-lg border-2 text-sm font-medium transition-all
                            ${form.participou_grupo_pratica === val
                              ? 'border-allos-500 bg-allos-50 text-allos-700'
                              : 'border-surface-300 bg-white text-surface-600 hover:border-surface-400'
                            }`}
                >
                  {val ? 'Sim' : 'Não'}
                </button>
              ))}
            </div>
          </div>

          {/* Categoria */}
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-2">
              4. Em que categoria você se encaixa? <span className="text-red-400">*</span>
            </label>
            <div className="space-y-2">
              {CATEGORIAS.map(({ value, label }) => (
                <label
                  key={value}
                  className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer
                            transition-all text-sm
                            ${form.categoria === value
                              ? 'border-allos-500 bg-allos-50'
                              : 'border-surface-200 bg-white hover:border-surface-300'
                            }`}
                >
                  <input
                    type="radio"
                    name="categoria"
                    value={value}
                    checked={form.categoria === value}
                    onChange={() => updateField('categoria', value)}
                    className="mt-0.5 accent-allos-500"
                  />
                  <span className={form.categoria === value ? 'text-allos-800' : 'text-surface-700'}>
                    {label}
                  </span>
                </label>
              ))}
            </div>

            {form.categoria === 'outro' && (
              <input
                type="text"
                value={form.categoria_outro}
                onChange={(e) => updateField('categoria_outro', e.target.value)}
                placeholder="Especifique..."
                className="input-field mt-2"
              />
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm animate-fade-in">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Agendando...
                </>
              ) : (
                'Confirmar Agendamento'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
