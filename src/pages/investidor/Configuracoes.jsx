import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { api } from '../../utils/api.js'

export default function Configuracoes() {
  const { user, logout } = useAuth()

  // Troca de senha
  const [senhaForm, setSenhaForm] = useState({ atual: '', nova: '', confirmar: '' })
  const [senhaMsg,  setSenhaMsg]  = useState('')
  const [senhaErr,  setSenhaErr]  = useState('')
  const [salvandoSenha, setSalvandoSenha] = useState(false)

  async function handleTrocarSenha(e) {
    e.preventDefault()
    setSenhaErr(''); setSenhaMsg('')

    if (senhaForm.nova.length < 8)
      return setSenhaErr('Nova senha deve ter ao menos 8 caracteres')
    if (senhaForm.nova !== senhaForm.confirmar)
      return setSenhaErr('As senhas n├úo coincidem')

    setSalvandoSenha(true)
    try {
      await api.patch('/api/auth/senha', {
        senha_atual: senhaForm.atual,
        nova_senha:  senhaForm.nova,
      })
      setSenhaMsg('Senha alterada com sucesso!')
      setSenhaForm({ atual: '', nova: '', confirmar: '' })
      setTimeout(() => setSenhaMsg(''), 3000)
    } catch (e) {
      setSenhaErr(e.message)
    } finally {
      setSalvandoSenha(false)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Configura├º├Áes</h1>
        <p className="page-subtitle">Gerencie sua conta</p>
      </div>

      {/* Informa├º├Áes da conta */}
      <div className="card">
        <h2 className="section-title">Informa├º├Áes da conta</h2>
        <div className="config-info-list">
          <div className="config-info-item">
            <span className="config-info-item__label">Email</span>
            <span className="config-info-item__value">{user?.email}</span>
          </div>
          <div className="config-info-item">
            <span className="config-info-item__label">Perfil</span>
            <span className="config-info-item__value">
              <span className="badge badge--info">Investidor</span>
            </span>
          </div>
          <div className="config-info-item">
            <span className="config-info-item__label">Status</span>
            <span className="config-info-item__value">
              <span className="badge badge--success">Ativo</span>
            </span>
          </div>
        </div>
      </div>

      {/* Trocar senha */}
      <div className="card" style={{ marginTop: 16 }}>
        <h2 className="section-title">Trocar senha</h2>
        <form onSubmit={handleTrocarSenha}>
          <div className="form-grid" style={{ maxWidth: 480 }}>
            <label className="form-label form-label--full">
              Senha atual
              <input type="password" className="form-input" required
                value={senhaForm.atual}
                onChange={e => setSenhaForm(f => ({ ...f, atual: e.target.value }))} />
            </label>
            <label className="form-label">
              Nova senha
              <input type="password" className="form-input" required
                placeholder="M├¡nimo 8 caracteres"
                value={senhaForm.nova}
                onChange={e => setSenhaForm(f => ({ ...f, nova: e.target.value }))} />
            </label>
            <label className="form-label">
              Confirmar nova senha
              <input type="password" className="form-input" required
                value={senhaForm.confirmar}
                onChange={e => setSenhaForm(f => ({ ...f, confirmar: e.target.value }))} />
            </label>
          </div>

          {senhaErr && <div className="form-error">{senhaErr}</div>}
          {senhaMsg && <div className="form-success">{senhaMsg}</div>}

          <div className="form-actions">
            <button type="submit" className="btn btn--primary" disabled={salvandoSenha}>
              {salvandoSenha ? 'Salvando...' : 'Alterar senha'}
            </button>
          </div>
        </form>
      </div>

      {/* Zona de perigo */}
      <div className="card card--danger" style={{ marginTop: 16 }}>
        <h2 className="section-title" style={{ color: 'var(--danger)' }}>Zona de perigo</h2>
        <p className="text-muted" style={{ marginBottom: 16, fontSize: 13 }}>
          Encerrar sess├úo em todos os dispositivos ou solicitar exclus├úo de conta.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn btn--secondary"
            onClick={() => {
              if (confirm('Encerrar sess├úo?')) { logout() }
            }}
          >
            Encerrar sess├úo
          </button>
          <button
            className="btn"
            style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.3)' }}
            onClick={() => alert('Para solicitar exclus├úo de conta, entre em contato: privacidade@v8exclusive.com.br')}
          >
            Solicitar exclus├úo de conta
          </button>
        </div>
      </div>
    </div>
  )
}
