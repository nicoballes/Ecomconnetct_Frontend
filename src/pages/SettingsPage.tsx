import { useEffect, useState, type FormEvent } from 'react';
import { KeyRound, PlugZap, Plus, ShieldCheck, CheckCircle2, X } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import type { Integration } from '../types';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

export default function SettingsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [integration, setIntegration] = useState({ name: '', endpoint: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const load = async () => { const response = await api.get('/settings/integrations'); setIntegrations(response.data.data); };
  useEffect(() => { void load().catch((e) => setError(getErrorMessage(e))); }, []);
  const changePassword = async (event: FormEvent) => {
    event.preventDefault(); setError(''); setNotice('');
    if (password.newPassword !== password.confirmPassword) { setError('La confirmación no coincide con la nueva contraseña.'); return; }
    setBusy(true);
    try { await api.post('/auth/change-password', { currentPassword: password.currentPassword, newPassword: password.newPassword }); setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' }); setNotice('La contraseña se actualizó correctamente.'); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setBusy(false); }
  };
  const addIntegration = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError('');
    try { await api.post('/settings/integrations', { ...integration, status: 'DISCONNECTED' }); setModalOpen(false); setIntegration({ name: '', endpoint: '' }); await load(); setNotice('Integración registrada.'); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setBusy(false); }
  };
  const toggleIntegration = async (item: Integration) => {
    try { await api.patch(`/settings/integrations/${item.id}`, { name: item.name, endpoint: item.endpoint || '', status: item.status === 'CONNECTED' ? 'DISCONNECTED' : 'CONNECTED' }); await load(); }
    catch (e) { setError(getErrorMessage(e)); }
  };

  return <div className="page-content"><div className="page-heading"><div><h1>Configuración</h1><p>Administra la seguridad y las conexiones de tu espacio de trabajo.</p></div></div>
    {notice && <div className="alert alert-success"><span>{notice}</span><button onClick={() => setNotice('')}><X size={15} /></button></div>}{error && <div className="alert alert-error"><span>{error}</span><button onClick={() => setError('')}><X size={15} /></button></div>}
    <div className="settings-grid"><section className="panel settings-card"><div className="settings-section-heading"><span className="settings-icon"><KeyRound size={19} /></span><div><h2>Seguridad de la cuenta</h2><p>Cambia tu contraseña para mantener protegida tu cuenta.</p></div></div><form className="form-stack settings-form" onSubmit={changePassword}><label className="form-field"><span>Contraseña actual *</span><input type="password" required value={password.currentPassword} onChange={(e) => setPassword({ ...password, currentPassword: e.target.value })} /></label><label className="form-field"><span>Nueva contraseña *</span><input type="password" required minLength={8} value={password.newPassword} onChange={(e) => setPassword({ ...password, newPassword: e.target.value })} /><small>Utiliza al menos 8 caracteres.</small></label><label className="form-field"><span>Confirmar nueva contraseña *</span><input type="password" required minLength={8} value={password.confirmPassword} onChange={(e) => setPassword({ ...password, confirmPassword: e.target.value })} /></label><div className="form-bottom"><span><ShieldCheck size={15} /> Tu contraseña se almacena de forma segura.</span><button className="button button-primary" disabled={busy}>{busy ? 'Actualizando...' : 'Actualizar contraseña'}</button></div></form></section>
      <section className="panel settings-card integration-card"><div className="settings-section-heading"><span className="settings-icon"><PlugZap size={19} /></span><div><h2>Integraciones</h2><p>Conexiones con plataformas externas mediante API.</p></div><button className="button button-outline button-small" onClick={() => setModalOpen(true)}><Plus size={14} /> Agregar</button></div><div className="integration-list">{integrations.map((item) => <div className="integration-item" key={item.id}><div className="integration-logo"><PlugZap size={18} /></div><div className="integration-info"><strong>{item.name}</strong><span>{item.endpoint || 'Sin endpoint configurado'}</span><StatusBadge status={item.status} /></div><button className={`button ${item.status === 'CONNECTED' ? 'button-ghost' : 'button-outline'} button-small`} onClick={() => void toggleIntegration(item)}>{item.status === 'CONNECTED' ? 'Desconectar' : 'Conectar'}</button></div>)}{!integrations.length && <div className="empty-small">No hay integraciones configuradas.</div>}</div><div className="integration-note"><CheckCircle2 size={16} /> Las integraciones de demostración guardan su estado. La conexión real requiere las credenciales y servicios del proveedor.</div></section></div>
    {modalOpen && <Modal title="Agregar integración" subtitle="Registra una plataforma externa para administrarla desde EcomConnect." onClose={() => setModalOpen(false)}><form className="form-stack" onSubmit={addIntegration}><label className="form-field"><span>Nombre de la integración *</span><input required value={integration.name} onChange={(e) => setIntegration({ ...integration, name: e.target.value })} placeholder="Ej. CRM externo" /></label><label className="form-field"><span>Endpoint API</span><input type="url" value={integration.endpoint} onChange={(e) => setIntegration({ ...integration, endpoint: e.target.value })} placeholder="https://api.ejemplo.com" /></label><div className="modal-actions"><button type="button" className="button button-ghost" onClick={() => setModalOpen(false)}>Cancelar</button><button className="button button-primary" disabled={busy}>{busy ? 'Guardando...' : 'Guardar integración'}</button></div></form></Modal>}
  </div>;
}
