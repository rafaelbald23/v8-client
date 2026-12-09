import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { authApi } from '../../utils/api.js'

const NAV = [
  { to: '/admin',             label: 'Dashboard',   end: true },
  { to: '/admin/usuarios',    label: 'Usuarios'               },
  { to: '/admin/financeiro',  label: 'Financeiro'             },
  { to: '/admin/servicos',    label: 'Servicos'               },
  { to: '/admin/automacoes',  label: 'Automacoes'             },
  { to: '/admin/relatorios',  label: 'Relatorios'             },
  { to: '/admin/lgpd',        label: 'LGPD'                   },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await authApi.logout().catch(() => {})
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="layout">
      <aside className="sidebar sidebar--admin">
        <div className="sidebar__brand">
          <span className="sidebar__brand-logo">V8</span>
          <span className="sidebar__brand-text">Admin</span>
        </div>
        <nav className="sidebar__nav">
          {NAV.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end}
              className={({ isActive }) => `sidebar__link${isActive ? ' sidebar__link--active' : ''}`}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__footer">
          <div className="sidebar__user-info">
            <div className="sidebar__user-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
            <div>
              <div className="sidebar__user-name">{user?.name?.split(' ')[0]}</div>
              <div className="sidebar__user-role">Admin</div>
            </div>
          </div>
          <button className="sidebar__logout" onClick={handleLogout} title="Sair">x</button>
        </div>
      </aside>
      <main className="main-content"><Outlet /></main>
    </div>
  )
}
