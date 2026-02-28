import { Outlet, Link, useLocation } from 'react-router-dom'
import { ClipboardCheck, Calendar, Shield, Home } from 'lucide-react'

const navItems = [
  { path: '/', label: 'Início', icon: Home },
  { path: '/agendar', label: 'Agendar Avaliação', icon: Calendar },
  { path: '/avaliador', label: 'Área do Avaliador', icon: Shield },
  { path: '/admin', label: 'Painel Admin', icon: ClipboardCheck },
]

export default function Layout() {
  const location = useLocation()

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Header */}
      <header className="bg-white border-b border-surface-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 bg-allos-500 rounded-lg flex items-center justify-center
                            group-hover:bg-allos-600 transition-colors">
                <ClipboardCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-display text-xl text-allos-900">AvaliAllos</span>
              </div>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map(({ path, label, icon: Icon }) => {
                const isActive = location.pathname === path
                return (
                  <Link
                    key={path}
                    to={path}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium
                              transition-all duration-200
                              ${isActive
                                ? 'bg-allos-50 text-allos-700'
                                : 'text-surface-600 hover:bg-surface-100 hover:text-surface-900'
                              }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                )
              })}
            </nav>

            {/* Mobile nav */}
            <nav className="flex md:hidden items-center gap-0.5">
              {navItems.map(({ path, icon: Icon }) => {
                const isActive = location.pathname === path
                return (
                  <Link
                    key={path}
                    to={path}
                    className={`p-2.5 rounded-lg transition-all duration-200
                              ${isActive
                                ? 'bg-allos-50 text-allos-700'
                                : 'text-surface-500 hover:bg-surface-100'
                              }`}
                  >
                    <Icon className="w-5 h-5" />
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-surface-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <p className="text-sm text-surface-500 text-center">
            AvaliAllos — Associação Allos · Avaliação de Aptidão Clínica
          </p>
        </div>
      </footer>
    </div>
  )
}
