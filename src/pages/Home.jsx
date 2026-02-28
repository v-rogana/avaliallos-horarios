import { Link } from 'react-router-dom'
import { Calendar, Shield, ClipboardCheck, ArrowRight, Users, Clock, FileText } from 'lucide-react'

export default function Home() {
  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <div className="text-center mb-12 pt-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-allos-100 text-allos-700 text-sm font-medium mb-4">
          <ClipboardCheck className="w-4 h-4" />
          Avaliação de Aptidão Clínica
        </div>
        <h1 className="font-display text-4xl sm:text-5xl text-surface-900 mb-3">
          AvaliAllos
        </h1>
        <p className="text-surface-600 max-w-xl mx-auto text-lg">
          Sistema de agendamento para avaliação de competência clínica por roleplay.
          Agende sua avaliação de forma rápida e simples.
        </p>
      </div>

      {/* Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-4xl mx-auto">
        {/* Agendar */}
        <Link
          to="/agendar"
          className="card p-6 group hover:shadow-lg hover:border-allos-300 transition-all duration-300"
        >
          <div className="w-12 h-12 bg-allos-100 rounded-xl flex items-center justify-center mb-4
                        group-hover:bg-allos-200 transition-colors">
            <Calendar className="w-6 h-6 text-allos-600" />
          </div>
          <h3 className="font-display text-xl text-surface-900 mb-2">Agendar Avaliação</h3>
          <p className="text-sm text-surface-500 mb-4">
            Veja os horários disponíveis e agende sua avaliação de aptidão clínica.
          </p>
          <span className="inline-flex items-center gap-1 text-allos-600 text-sm font-medium
                        group-hover:gap-2 transition-all">
            Agendar agora <ArrowRight className="w-4 h-4" />
          </span>
        </Link>

        {/* Avaliador */}
        <Link
          to="/avaliador"
          className="card p-6 group hover:shadow-lg hover:border-allos-300 transition-all duration-300"
        >
          <div className="w-12 h-12 bg-surface-100 rounded-xl flex items-center justify-center mb-4
                        group-hover:bg-surface-200 transition-colors">
            <Shield className="w-6 h-6 text-surface-600" />
          </div>
          <h3 className="font-display text-xl text-surface-900 mb-2">Área do Avaliador</h3>
          <p className="text-sm text-surface-500 mb-4">
            Gerencie seus horários de disponibilidade para realizar avaliações.
          </p>
          <span className="inline-flex items-center gap-1 text-surface-600 text-sm font-medium
                        group-hover:gap-2 transition-all">
            Acessar <ArrowRight className="w-4 h-4" />
          </span>
        </Link>

        {/* Admin */}
        <Link
          to="/admin"
          className="card p-6 group hover:shadow-lg hover:border-allos-300 transition-all duration-300
                    sm:col-span-2 lg:col-span-1"
        >
          <div className="w-12 h-12 bg-surface-100 rounded-xl flex items-center justify-center mb-4
                        group-hover:bg-surface-200 transition-colors">
            <FileText className="w-6 h-6 text-surface-600" />
          </div>
          <h3 className="font-display text-xl text-surface-900 mb-2">Painel Admin</h3>
          <p className="text-sm text-surface-500 mb-4">
            Visualize todos os agendamentos e exporte relatórios.
          </p>
          <span className="inline-flex items-center gap-1 text-surface-600 text-sm font-medium
                        group-hover:gap-2 transition-all">
            Acessar <ArrowRight className="w-4 h-4" />
          </span>
        </Link>
      </div>

      {/* Info */}
      <div className="mt-12 max-w-4xl mx-auto">
        <div className="card p-6">
          <h3 className="font-display text-lg text-surface-900 mb-4">Como funciona?</h3>
          <div className="grid sm:grid-cols-3 gap-6">
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-allos-100 rounded-lg flex items-center justify-center shrink-0">
                <span className="text-allos-700 font-semibold text-sm">1</span>
              </div>
              <div>
                <p className="font-medium text-surface-800 text-sm">Avaliadores disponibilizam horários</p>
                <p className="text-xs text-surface-500 mt-0.5">
                  Os avaliadores acessam a área restrita e marcam seus horários livres no calendário.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-allos-100 rounded-lg flex items-center justify-center shrink-0">
                <span className="text-allos-700 font-semibold text-sm">2</span>
              </div>
              <div>
                <p className="font-medium text-surface-800 text-sm">Avaliados agendam a sessão</p>
                <p className="text-xs text-surface-500 mt-0.5">
                  Escolha um horário disponível e preencha o formulário com seus dados.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-allos-100 rounded-lg flex items-center justify-center shrink-0">
                <span className="text-allos-700 font-semibold text-sm">3</span>
              </div>
              <div>
                <p className="font-medium text-surface-800 text-sm">Confirmação via WhatsApp</p>
                <p className="text-xs text-surface-500 mt-0.5">
                  A equipe entrará em contato para confirmar sua avaliação.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
