import { useState, useEffect } from 'react'
import { UserCircle, LogOut, Loader2 } from 'lucide-react'
import PasswordGate from '../components/PasswordGate'
import SlotManager from '../components/SlotManager'
import { supabase } from '../lib/supabase'

export default function Avaliador() {
  const [authenticated, setAuthenticated] = useState(false)
  const [avaliadorId, setAvaliadorId] = useState(null)
  const [avaliadorNome, setAvaliadorNome] = useState('')
  const [showNameForm, setShowNameForm] = useState(false)
  const [nameInput, setNameInput] = useState('')
  const [existingAvaliadores, setExistingAvaliadores] = useState([])
  const [loading, setLoading] = useState(false)

  // After password auth, check for existing avaliadores or show name form
  useEffect(() => {
    if (authenticated && !avaliadorId) {
      fetchAvaliadores()
    }
  }, [authenticated])

  async function fetchAvaliadores() {
    setLoading(true)
    const { data } = await supabase
      .from('avaliadores')
      .select('*')
      .order('nome')
    setExistingAvaliadores(data || [])
    setShowNameForm(true)
    setLoading(false)
  }

  async function selectAvaliador(avaliador) {
    setAvaliadorId(avaliador.id)
    setAvaliadorNome(avaliador.nome)
  }

  async function createAvaliador() {
    if (!nameInput.trim()) return

    setLoading(true)
    const { data, error } = await supabase
      .from('avaliadores')
      .insert({ nome: nameInput.trim() })
      .select()
      .single()

    if (data) {
      setAvaliadorId(data.id)
      setAvaliadorNome(data.nome)
    }
    setLoading(false)
  }

  function handleLogout() {
    setAuthenticated(false)
    setAvaliadorId(null)
    setAvaliadorNome('')
    setShowNameForm(false)
    setNameInput('')
  }

  // Step 1: Password
  if (!authenticated) {
    return (
      <PasswordGate
        title="Área do Avaliador"
        description="Acesso restrito aos avaliadores da Allos"
        onAuthenticated={() => setAuthenticated(true)}
      />
    )
  }

  // Step 2: Identify yourself
  if (!avaliadorId) {
    return (
      <div className="max-w-md mx-auto animate-fade-in">
        <div className="card p-6">
          <div className="flex flex-col items-center mb-6">
            <div className="w-14 h-14 bg-allos-100 rounded-2xl flex items-center justify-center mb-4">
              <UserCircle className="w-7 h-7 text-allos-600" />
            </div>
            <h2 className="font-display text-2xl text-surface-900">Identificação</h2>
            <p className="text-surface-500 text-sm mt-1">Selecione seu nome ou cadastre-se</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-allos-500" />
            </div>
          ) : (
            <>
              {/* Existing avaliadores */}
              {existingAvaliadores.length > 0 && (
                <div className="mb-6">
                  <p className="text-sm font-medium text-surface-700 mb-2">Avaliadores cadastrados:</p>
                  <div className="space-y-2">
                    {existingAvaliadores.map((av) => (
                      <button
                        key={av.id}
                        onClick={() => selectAvaliador(av)}
                        className="w-full text-left px-4 py-3 rounded-lg border-2 border-surface-200
                                 hover:border-allos-400 hover:bg-allos-50 transition-all
                                 text-surface-800 font-medium"
                      >
                        {av.nome}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* New avaliador */}
              <div>
                <p className="text-sm font-medium text-surface-700 mb-2">
                  {existingAvaliadores.length > 0 ? 'Ou cadastre um novo avaliador:' : 'Cadastre seu nome:'}
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && createAvaliador()}
                    placeholder="Seu nome completo"
                    className="input-field"
                    autoFocus={existingAvaliadores.length === 0}
                  />
                  <button
                    onClick={createAvaliador}
                    disabled={!nameInput.trim() || loading}
                    className="btn-primary shrink-0"
                  >
                    Cadastrar
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  // Step 3: Manage slots
  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-surface-900">
            Gerenciar Disponibilidade
          </h1>
          <p className="text-surface-500 mt-1">
            Logado como <strong className="text-allos-700">{avaliadorNome}</strong>
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="btn-secondary flex items-center gap-2 text-sm"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Sair</span>
        </button>
      </div>

      <div className="mb-4 p-3 rounded-lg bg-allos-50 border border-allos-200 text-sm text-allos-800">
        Clique em um horário vazio para disponibilizar ou em um horário seu para remover.
        Cada bloco tem duração de <strong>1 hora</strong>.
      </div>

      <SlotManager avaliadorId={avaliadorId} avaliadorNome={avaliadorNome} />
    </div>
  )
}
