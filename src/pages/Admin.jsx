import { useState, useEffect } from 'react'
import {
  Download, Loader2, RefreshCw, CheckCircle, XCircle, Clock,
  Search, Filter, ChevronDown, Calendar, Phone, User, Tag, AlertCircle
} from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import PasswordGate from '../components/PasswordGate'
import { supabase } from '../lib/supabase'

const STATUS_CONFIG = {
  pendente: { label: 'Pendente', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: Clock },
  aprovado: { label: 'Aprovado', color: 'bg-green-100 text-green-800 border-green-200', icon: CheckCircle },
  cancelado: { label: 'Cancelado', color: 'bg-red-100 text-red-800 border-red-200', icon: XCircle },
}

const CATEGORIA_LABELS = {
  primeira_tentativa: 'Processo seletivo (1ª tentativa)',
  segunda_tentativa: 'Processo seletivo (2ª+ tentativa)',
  reavaliacao: 'Reavaliação',
  testar_habilidades: 'Testar habilidades',
  omnia_acp: 'Formação Omnia ACP',
  outro: 'Outro',
}

export default function Admin() {
  const [authenticated, setAuthenticated] = useState(false)
  const [agendamentos, setAgendamentos] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('todos')
  const [searchQuery, setSearchQuery] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => {
    if (authenticated) fetchAgendamentos()
  }, [authenticated])

  async function fetchAgendamentos() {
    setLoading(true)
    const { data, error } = await supabase
      .from('agendamentos_detalhados')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching:', error)
      // Fallback: try without the view
      const { data: fallback } = await supabase
        .from('agendamentos')
        .select('*')
        .order('created_at', { ascending: false })
      setAgendamentos(fallback || [])
    } else {
      setAgendamentos(data || [])
    }
    setLoading(false)
  }

  async function updateStatus(id, newStatus) {
    setUpdatingId(id)
    const { error } = await supabase
      .from('agendamentos')
      .update({ status: newStatus })
      .eq('id', id)

    if (!error) {
      setAgendamentos((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
      )
    }
    setUpdatingId(null)
  }

  function getFilteredAgendamentos() {
    let filtered = agendamentos

    if (statusFilter !== 'todos') {
      filtered = filtered.filter((a) => a.status === statusFilter)
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (a) =>
          a.nome_completo.toLowerCase().includes(q) ||
          a.telefone.includes(q)
      )
    }

    return filtered
  }

  function exportToTxt() {
    const filtered = getFilteredAgendamentos()
    const lines = [
      '═══════════════════════════════════════',
      '       AvaliAllos - Agendamentos',
      `       Exportado em: ${format(new Date(), "dd/MM/yyyy 'às' HH:mm")}`,
      '═══════════════════════════════════════',
      '',
    ]

    if (filtered.length === 0) {
      lines.push('Nenhum agendamento encontrado.')
    } else {
      filtered.forEach((a, i) => {
        const dataFormatted = a.data
          ? format(parseISO(a.data), "EEEE, dd/MM/yyyy", { locale: ptBR })
          : 'N/A'
        const categoria = CATEGORIA_LABELS[a.categoria] || a.categoria
        const statusLabel = STATUS_CONFIG[a.status]?.label || a.status

        lines.push(`─── Agendamento ${i + 1} ───`)
        lines.push(`Nome: ${a.nome_completo}`)
        lines.push(`Telefone: ${a.telefone}`)
        lines.push(`Data: ${dataFormatted}`)
        lines.push(`Horário: ${a.horario_inicio?.substring(0, 5) || 'N/A'} - ${
          a.horario_inicio ? String(parseInt(a.horario_inicio) + 1).padStart(2, '0') + ':00' : 'N/A'
        }`)
        lines.push(`Prática Clínica: ${a.participou_grupo_pratica ? 'Sim' : 'Não'}`)
        lines.push(`Categoria: ${categoria}${a.categoria_outro ? ` (${a.categoria_outro})` : ''}`)
        lines.push(`Status: ${statusLabel}`)
        if (a.nomes_avaliadores) {
          lines.push(`Avaliadores: ${a.nomes_avaliadores.join(', ')}`)
        }
        lines.push(`Agendado em: ${format(parseISO(a.created_at), "dd/MM/yyyy 'às' HH:mm")}`)
        lines.push('')
      })

      lines.push('═══════════════════════════════════════')
      lines.push(`Total: ${filtered.length} agendamento(s)`)
      lines.push(`Pendentes: ${filtered.filter((a) => a.status === 'pendente').length}`)
      lines.push(`Aprovados: ${filtered.filter((a) => a.status === 'aprovado').length}`)
      lines.push(`Cancelados: ${filtered.filter((a) => a.status === 'cancelado').length}`)
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `avaliallos-agendamentos-${format(new Date(), 'yyyy-MM-dd')}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!authenticated) {
    return (
      <PasswordGate
        title="Painel Administrativo"
        description="Acesso restrito à administração da Allos"
        onAuthenticated={() => setAuthenticated(true)}
      />
    )
  }

  const filtered = getFilteredAgendamentos()
  const stats = {
    total: agendamentos.length,
    pendentes: agendamentos.filter((a) => a.status === 'pendente').length,
    aprovados: agendamentos.filter((a) => a.status === 'aprovado').length,
    cancelados: agendamentos.filter((a) => a.status === 'cancelado').length,
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-surface-900">
            Painel Administrativo
          </h1>
          <p className="text-surface-500 mt-1">Gerencie todos os agendamentos</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchAgendamentos} className="btn-secondary flex items-center gap-2 text-sm">
            <RefreshCw className="w-4 h-4" />
            Atualizar
          </button>
          <button onClick={exportToTxt} className="btn-primary flex items-center gap-2 text-sm">
            <Download className="w-4 h-4" />
            Exportar TXT
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="card p-4">
          <p className="text-xs text-surface-500 uppercase font-medium">Total</p>
          <p className="text-2xl font-bold text-surface-900 mt-1">{stats.total}</p>
        </div>
        <div className="card p-4 border-l-4 border-l-amber-400">
          <p className="text-xs text-surface-500 uppercase font-medium">Pendentes</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{stats.pendentes}</p>
        </div>
        <div className="card p-4 border-l-4 border-l-green-400">
          <p className="text-xs text-surface-500 uppercase font-medium">Aprovados</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{stats.aprovados}</p>
        </div>
        <div className="card p-4 border-l-4 border-l-red-400">
          <p className="text-xs text-surface-500 uppercase font-medium">Cancelados</p>
          <p className="text-2xl font-bold text-red-500 mt-1">{stats.cancelados}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nome ou telefone..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-full sm:w-48"
        >
          <option value="todos">Todos os status</option>
          <option value="pendente">Pendentes</option>
          <option value="aprovado">Aprovados</option>
          <option value="cancelado">Cancelados</option>
        </select>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-allos-500" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <AlertCircle className="w-10 h-10 text-surface-300 mx-auto mb-3" />
          <p className="text-surface-500">Nenhum agendamento encontrado</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => {
            const statusConf = STATUS_CONFIG[a.status] || STATUS_CONFIG.pendente
            const StatusIcon = statusConf.icon
            const dataFormatted = a.data
              ? format(parseISO(a.data), "EEE, dd/MM", { locale: ptBR })
              : 'N/A'
            const timeFormatted = a.horario_inicio?.substring(0, 5) || '--:--'

            return (
              <div
                key={a.id}
                className="card p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-surface-900 truncate">{a.nome_completo}</h3>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${statusConf.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {statusConf.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-sm text-surface-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-surface-400" />
                        <span className="capitalize">{dataFormatted}</span> às {timeFormatted}
                      </span>
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-surface-400" />
                        {a.telefone}
                      </span>
                      <span className="flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5 text-surface-400" />
                        {CATEGORIA_LABELS[a.categoria] || a.categoria}
                        {a.categoria_outro && ` (${a.categoria_outro})`}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-surface-400">
                      <span>Prática Clínica: {a.participou_grupo_pratica ? 'Sim' : 'Não'}</span>
                      {a.nomes_avaliadores && (
                        <span>Avaliadores: {a.nomes_avaliadores.join(', ')}</span>
                      )}
                      <span>Agendado: {format(parseISO(a.created_at), "dd/MM 'às' HH:mm")}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 shrink-0">
                    {a.status !== 'aprovado' && (
                      <button
                        onClick={() => updateStatus(a.id, 'aprovado')}
                        disabled={updatingId === a.id}
                        className="px-3 py-1.5 rounded-lg bg-green-50 text-green-700 text-xs font-medium
                                 border border-green-200 hover:bg-green-100 transition-colors
                                 disabled:opacity-50 flex items-center gap-1"
                      >
                        {updatingId === a.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <CheckCircle className="w-3 h-3" />
                        )}
                        Aprovar
                      </button>
                    )}
                    {a.status !== 'cancelado' && (
                      <button
                        onClick={() => updateStatus(a.id, 'cancelado')}
                        disabled={updatingId === a.id}
                        className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-medium
                                 border border-red-200 hover:bg-red-100 transition-colors
                                 disabled:opacity-50 flex items-center gap-1"
                      >
                        {updatingId === a.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <XCircle className="w-3 h-3" />
                        )}
                        Cancelar
                      </button>
                    )}
                    {a.status === 'cancelado' && (
                      <button
                        onClick={() => updateStatus(a.id, 'pendente')}
                        disabled={updatingId === a.id}
                        className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 text-xs font-medium
                                 border border-amber-200 hover:bg-amber-100 transition-colors
                                 disabled:opacity-50 flex items-center gap-1"
                      >
                        {updatingId === a.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        Reabrir
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
