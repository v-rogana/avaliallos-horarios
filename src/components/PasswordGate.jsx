import { useState } from 'react'
import { Lock, Eye, EyeOff } from 'lucide-react'

export default function PasswordGate({ onAuthenticated, title, description }) {
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [shaking, setShaking] = useState(false)

  const CORRECT_PASSWORD = 'allos2025'

  function handleSubmit(e) {
    e.preventDefault()
    if (password === CORRECT_PASSWORD) {
      onAuthenticated()
    } else {
      setError('Senha incorreta')
      setShaking(true)
      setTimeout(() => setShaking(false), 500)
    }
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className={`card p-8 w-full max-w-md animate-fade-in ${shaking ? 'animate-shake' : ''}`}>
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 bg-allos-100 rounded-2xl flex items-center justify-center mb-4">
            <Lock className="w-7 h-7 text-allos-600" />
          </div>
          <h2 className="font-display text-2xl text-surface-900">{title}</h2>
          <p className="text-surface-500 text-sm mt-1 text-center">{description}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError('') }}
              placeholder="Digite a senha"
              className="input-field pr-12"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400
                        hover:text-surface-600 transition-colors"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          {error && (
            <p className="text-red-500 text-sm animate-fade-in">{error}</p>
          )}

          <button type="submit" className="btn-primary w-full">
            Entrar
          </button>
        </form>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-8px); }
          40%, 80% { transform: translateX(8px); }
        }
        .animate-shake { animation: shake 0.4s ease-out; }
      `}</style>
    </div>
  )
}
