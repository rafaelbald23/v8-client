import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { authApi } from '../../utils/api.js'

const NAV = [
  { to: '/investidor',              label: 'Dashboard',      end: true },
  { to: '/investidor/central',      label: 'Central'                   },
  { to: '/investidor/solicitacoes', label: 'Solicitacoes'              },
  { to: '/investidor/cobrancas',    label: 'Cobrancas'                 },
  { to: '/investidor/agenda',       label: 'Agenda'                    },
  { to: '/investidor/clientes',     label: 'Clientes'                  },
  { to: '/investidor/calculadora',  label: 'Calculadora'               },
]

const NAV_BOTTOM = [
  { to: '/investidor/perfil',        label: 'Meu perfil'    },
  { to: '/investidor/configuracoes', label: 'Configuracoes' },
]

export default function InvestidorLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await authApi.logout().catch(() => {})
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="layout">
      <aside className="sidebar sidebar--investidor">
        <div className="sidebar__brand">
          <span className="sidebar__brand-logo">V8</span>
          <span className="sidebar__brand-text">Exclusive</span>
        </div>

        <nav className="sidebar__nav">
          <div className="sidebar__nav-group">
            {NAV.map(item => (
              <NavLink key={item.to} to={item.to} end={item.end}
                className={({ isActive }) => `sidebar__link${isActive ? ' sidebar__link--active' : ''}`}>
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="sidebar__nav-divider" />

          <div className="sidebar__nav-group">
            {NAV_BOTTOM.map(item => (
              <NavLink key={item.to} to={item.to}
                className={({ isActive }) => `sidebar__link${isActive ? ' sidebar__link--active' : ''}`}>
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__user-info">
            <div className="sidebar__user-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="sidebar__user-name">{user?.name?.split(' ')[0]}</div>
              <div className="sidebar__user-role">Investidor</div>
            </div>
          </div>
          <button className="sidebar__logout" onClick={handleLogout} title="Sair">x</button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
