import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Search, ShieldCheck, Pencil, UserRound, X, Power } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import type { User, UserRole } from '../types';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

const emptyForm = { name: '', email: '', role: 'AGENT' as UserRole, password: '' };
export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filtered, setFiltered] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const load = async () => { const response = await api.get('/users'); setUsers(response.data.data); };
  useEffect(() => { void load().catch((e) => setError(getErrorMessage(e))); }, []);
  useEffect(() => { setFiltered(users.filter((u) => `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(search.toLowerCase()))); }, [users, search]);
  const openCreate = () => { setEditing(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (item: User) => { setEditing(item); setForm({ name: item.name, email: item.email, role: item.role, password: '' }); setModalOpen(true); };
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      if (editing) await api.patch(`/users/${editing.id}`, { name: form.name, email: form.email, role: form.role });
      else await api.post('/users', form);
      setModalOpen(false); setNotice(editing ? 'Usuario actualizado.' : 'Usuario creado.'); await load();
    } catch (e) { setError(getErrorMessage(e)); }
    finally { setBusy(false); }
  };
  const toggle = async (item: User) => {
    if (!window.confirm(`¿Deseas ${item.active ? 'desactivar' : 'activar'} a ${item.name}?`)) return;
    try { await api.patch(`/users/${item.id}`, { active: !item.active }); await load(); setNotice('Estado actualizado.'); }
    catch (e) { setError(getErrorMessage(e)); }
  };

  return <div className="page-content"><div className="page-heading"><div><h1>Usuarios y seguridad</h1><p>Administra las personas que tienen acceso a EcomConnect.</p></div><button className="button button-primary" onClick={openCreate}><Plus size={16} /> Crear usuario</button></div>
    {notice && <div className="alert alert-success"><span>{notice}</span><button onClick={() => setNotice('')}><X size={15} /></button></div>}{error && <div className="alert alert-error"><span>{error}</span><button onClick={() => setError('')}><X size={15} /></button></div>}
    <div className="role-overview"><div className="role-summary-card"><span className="role-summary-icon admin"><ShieldCheck size={18} /></span><div><strong>Administrador</strong><span>Acceso completo al sistema</span></div><small>{users.filter((u) => u.role === 'ADMIN').length} usuarios</small></div><div className="role-summary-card"><span className="role-summary-icon agent"><UserRound size={18} /></span><div><strong>Agente</strong><span>Clientes y soporte</span></div><small>{users.filter((u) => u.role === 'AGENT').length} usuarios</small></div><div className="role-summary-card"><span className="role-summary-icon viewer"><Search size={18} /></span><div><strong>Viewer</strong><span>Solo lectura</span></div><small>{users.filter((u) => u.role === 'VIEWER').length} usuarios</small></div></div>
    <section className="panel table-panel"><div className="table-toolbar"><div className="toolbar-title"><h2>Equipo de trabajo <span className="count-pill">{users.length}</span></h2><p>Usuarios registrados y roles asignados.</p></div><div className="table-filters"><div className="filter-search"><Search size={16} /><input placeholder="Buscar usuario..." value={search} onChange={(e) => setSearch(e.target.value)} /></div></div></div><div className="table-scroll"><table className="data-table"><thead><tr><th>Usuario</th><th>Rol de acceso</th><th>Fecha de creación</th><th>Estado</th><th className="align-right">Acciones</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><div className="client-cell"><span className="client-avatar user-avatar-table">{item.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}</span><div><strong>{item.name}</strong><small>{item.email}</small></div></div></td><td><StatusBadge status={item.role} /></td><td>{item.createdAt ? new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium' }).format(new Date(item.createdAt)) : '—'}</td><td><StatusBadge status={item.active ? 'ACTIVE' : 'INACTIVE'} /></td><td><div className="row-actions"><button className="action-button" onClick={() => openEdit(item)} title="Editar usuario"><Pencil size={15} /></button><button className="action-button" onClick={() => void toggle(item)} title={item.active ? 'Desactivar' : 'Activar'}><Power size={15} /></button></div></td></tr>)}</tbody></table>{!filtered.length && <div className="table-empty"><UserRound size={25} /><strong>No se encontraron usuarios</strong></div>}</div></section>
    <section className="panel permission-panel"><div className="panel-heading"><div><h2>Matriz de permisos</h2><p>Resumen de las capacidades de cada rol.</p></div><ShieldCheck size={18} className="subtle-icon" /></div><div className="table-scroll"><table className="data-table permission-table"><thead><tr><th>Permiso</th><th>Administrador</th><th>Agente</th><th>Viewer</th></tr></thead><tbody>{[['Consultar clientes y tickets', true, true, true], ['Crear y editar clientes', true, true, false], ['Desactivar clientes', true, false, false], ['Responder tickets', true, true, false], ['Administrar usuarios', true, false, false], ['Configuración e integraciones', true, false, false]].map(([label, admin, agent, viewer]) => <tr key={String(label)}><td>{label}</td>{[admin, agent, viewer].map((value, i) => <td key={i}><span className={`permission-check ${value ? 'allowed' : 'denied'}`}>{value ? '✓' : '—'}</span></td>)}</tr>)}</tbody></table></div></section>
    {modalOpen && <Modal title={editing ? 'Editar usuario' : 'Crear usuario'} subtitle="Define los datos de acceso y el rol del usuario." onClose={() => setModalOpen(false)}><form className="form-stack" onSubmit={submit}><label className="form-field"><span>Nombre completo *</span><input required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label className="form-field"><span>Correo electrónico *</span><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>{!editing && <label className="form-field"><span>Contraseña temporal *</span><input type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><small>Mínimo 8 caracteres. El usuario podrá cambiarla después.</small></label>}<label className="form-field"><span>Rol de acceso *</span><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}><option value="ADMIN">Administrador</option><option value="AGENT">Agente</option><option value="VIEWER">Viewer</option></select></label><div className="role-info-box"><ShieldCheck size={17} /><span>{form.role === 'ADMIN' ? 'Acceso total a todos los módulos y configuraciones.' : form.role === 'AGENT' ? 'Puede gestionar clientes y atender tickets de soporte.' : 'Puede consultar información sin realizar cambios.'}</span></div><div className="modal-actions"><button type="button" className="button button-ghost" onClick={() => setModalOpen(false)}>Cancelar</button><button className="button button-primary" disabled={busy}>{busy ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear usuario'}</button></div></form></Modal>}
  </div>;
}
