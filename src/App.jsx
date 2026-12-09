import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx'

import Login           from './pages/Login.jsx'
import Register        from './pages/Register.jsx'
import Unauthorized    from './pages/Unauthorized.jsx'
import AuthCallback    from './components/AuthCallback.jsx'
import ProtectedRoute  from './components/ProtectedRoute.jsx'
import OnboardingGuard from './components/OnboardingGuard.jsx'

import TomadorLayout    from './pages/tomador/TomadorLayout.jsx'
import TomadorDashboard from './pages/tomador/TomadorDashboard.jsx'
import CadastroPerfil   from './pages/tomador/CadastroPerfil.jsx'
import Documentos       from './pages/tomador/Documentos.jsx'
import Contatos         from './pages/tomador/Contatos.jsx'
import Privacidade      from './pages/tomador/Privacidade.jsx'
import Pagamento        from './pages/tomador/Pagamento.jsx'
import Solicitacao      from './pages/tomador/Solicitacao.jsx'
import MeusContratos    from './pages/tomador/MeusContratos.jsx'

import InvestidorLayout    from './pages/investidor/InvestidorLayout.jsx'
import InvestidorDashboard from './pages/investidor/InvestidorDashboard.jsx'
import InvestidorPerfil    from './pages/investidor/InvestidorPerfil.jsx'
import Calculadora         from './pages/investidor/Calculadora.jsx'
import Configuracoes       from './pages/investidor/Configuracoes.jsx'
import Solicitacoes        from './pages/investidor/Solicitacoes.jsx'
import CentralAnalise      from './pages/investidor/CentralAnalise.jsx'
import Clientes            from './pages/investidor/Clientes.jsx'
import Cobrancas           from './pages/investidor/Cobrancas.jsx'
import Agenda              from './pages/investidor/Agenda.jsx'

import AdminLayout    from './pages/admin/AdminLayout.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminFinanceiro from './pages/admin/AdminFinanceiro.jsx'
import AdminUsuarios   from './pages/admin/AdminUsuarios.jsx'
import AdminServicos   from './pages/admin/AdminServicos.jsx'
import AdminAutomacoes from './pages/admin/AdminAutomacoes.jsx'
import AdminLGPD       from './pages/admin/AdminLGPD.jsx'

function RootRedirect() {
  const { user, onboarding } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'admin')      return <Navigate to="/admin"      replace />
  if (user.role === 'investidor') return <Navigate to="/investidor" replace />
  if (user.role === 'tomador' && !onboarding?.ativo)
    return <Navigate to="/tomador/pagamento" replace />
  return <Navigate to="/tomador" replace />
}

function Router() {
  return (
    <Routes>
      <Route path="/login"         element={<Login />} />
      <Route path="/register"      element={<Register />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/unauthorized"  element={<Unauthorized />} />
      <Route path="/" element={<RootRedirect />} />

      {/* Tomador */}
      <Route path="/tomador" element={
        <ProtectedRoute roles={['tomador']}>
          <OnboardingGuard><TomadorLayout /></OnboardingGuard>
        </ProtectedRoute>
      }>
        <Route index              element={<TomadorDashboard />} />
        <Route path="cadastro"    element={<CadastroPerfil />} />
        <Route path="documentos"  element={<Documentos />} />
        <Route path="contatos"    element={<Contatos />} />
        <Route path="privacidade" element={<Privacidade />} />
        <Route path="pagamento"   element={<Pagamento />} />
        <Route path="solicitacao" element={<Solicitacao />} />
        <Route path="contratos"   element={<MeusContratos />} />
        <Route path="status"      element={<div className="page"><p>🚧 Status — Sprint 2</p></div>} />
      </Route>

      {/* Investidor */}
      <Route path="/investidor" element={
        <ProtectedRoute roles={['investidor']}><InvestidorLayout /></ProtectedRoute>
      }>
        <Route index element={<InvestidorDashboard />} />
        <Route path="perfil"         element={<InvestidorPerfil />} />
        <Route path="calculadora"    element={<Calculadora />} />
        <Route path="configuracoes"  element={<Configuracoes />} />
        <Route path="solicitacoes"   element={<Solicitacoes />} />
        <Route path="central"        element={<CentralAnalise />} />
        <Route path="cobrancas"    element={<Cobrancas />} />
        <Route path="agenda"       element={<Agenda />} />
        <Route path="clientes"     element={<Clientes />} />
      </Route>

      {/* Admin */}
      <Route path="/admin" element={
        <ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="usuarios"   element={<AdminUsuarios />} />
        <Route path="financeiro" element={<AdminFinanceiro />} />
        <Route path="servicos"   element={<AdminServicos />} />
        <Route path="automacoes" element={<AdminAutomacoes />} />
        <Route path="relatorios" element={<div className="page"><p>Relatorios em breve</p></div>} />
        <Route path="lgpd"       element={<AdminLGPD />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return <AuthProvider><Router /></AuthProvider>
}
