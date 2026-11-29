import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, SlidersHorizontal, MoreHorizontal, Eye, Pencil, Power, ChevronLeft, ChevronRight, UsersRound, X } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { Client } from '../types';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

const initialForm = { name: '', email: '', phone: '', address: '', notes: '' };
const dateText = (value: string) => new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value));

export default function ClientsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [dateRange, setDateRange] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const canWrite = user?.role !== 'VIEWER';
  const canDeactivate = user?.role === 'ADMIN';

  const loadClients = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const dateFrom = dateRange ? new Date(Date.now() - Number(dateRange) * 24 * 60 * 60 * 1000).toISOString() : undefined;
      const response = await api.get('/clients', { params: { page, limit: 10, search, ...(status ? { status } : {}), ...(dateFrom ? { dateFrom } : {}) } });
      setClients(response.data.data.items); setPages(response.data.data.pagination.pages || 1); setTotal(response.data.data.pagination.total);
    } catch (err) { setError(getErrorMessage(err, 'No fue posible cargar los clientes.')); }
    finally { setLoading(false); }
  }, [page, search, status, dateRange]);
  useEffect(() => { void loadClients(); }, [loadClients]);

  const openCreate = () => { setEditing(null); setForm(initialForm); setModalOpen(true); };
  const openEdit = (client: Client) => { setEditing(client); setForm({ name: client.name, email: client.email, phone: client.phone || '', address: client.address || '', notes: client.notes || '' }); setModalOpen(true); };
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setSaving(true); setError('');
    try {
      if (editing) await api.put(`/clients/${editing.id}`, form); else await api.post('/clients', form);
      setModalOpen(false); setNotice(editing ? 'Cliente actualizado correctamente.' : 'Cliente creado correctamente.');
      await loadClients();
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setSaving(false); }
  };
  const toggleStatus = async (client: Client) => {
    if (!canDeactivate) return;
    const action = client.status === 'ACTIVE' ? 'desactivar' : 'reactivar';
    if (!window.confirm(`¿Deseas ${action} a ${client.name}?`)) return;
    try { await api.patch(`/clients/${client.id}/status`); setNotice(`Cliente ${action === 'desactivar' ? 'desactivado' : 'reactivado'} correctamente.`); await loadClients(); }
    catch (err) { setError(getErrorMessage(err)); }
  };

  return <div className="page-content"><div className="page-heading"><div><h1>Clientes</h1><p>Gestiona la información y el estado de tus relaciones comerciales.</p></div>{canWrite && <button className="button button-primary" onClick={openCreate}><Plus size={16} /> Crear cliente</button>}</div>
    {notice && <div className="alert alert-success"><span>{notice}</span><button onClick={() => setNotice('')}><X size={15} /></button></div>}
    {error && <div className="alert alert-error"><span>{error}</span><button onClick={() => setError('')}><X size={15} /></button></div>}
    <section className="panel table-panel"><div className="table-toolbar"><div className="toolbar-title"><h2>Todos los clientes <span className="count-pill">{total.toLocaleString('es-CO')}</span></h2><p>Consulta y administra los registros del sistema.</p></div><div className="table-filters"><div className="filter-search"><Search size={16} /><input placeholder="Buscar cliente..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></div><select value={dateRange} onChange={(e) => { setDateRange(e.target.value); setPage(1); }} aria-label="Filtrar por fecha de registro"><option value="">Cualquier fecha</option><option value="7">Últimos 7 días</option><option value="30">Últimos 30 días</option><option value="90">Últimos 90 días</option></select><select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filtrar por estado"><option value="">Todos los estados</option><option value="ACTIVE">Activos</option><option value="INACTIVE">Inactivos</option></select><button className="button button-outline filter-button" onClick={() => { setSearch(''); setStatus(''); setDateRange(''); setPage(1); }}><SlidersHorizontal size={15} /> Limpiar</button></div></div>
      <div className="table-scroll"><table className="data-table"><thead><tr><th>Cliente</th><th>Correo electrónico</th><th>Fecha de registro</th><th>Estado</th><th className="align-right">Acciones</th></tr></thead><tbody>
        {loading ? <tr><td colSpan={5}><div className="table-loading">Cargando clientes...</div></td></tr> : clients.length === 0 ? <tr><td colSpan={5}><div className="table-empty"><UsersRound size={26} /><strong>No hay clientes para mostrar</strong><span>Prueba con otros filtros o registra un nuevo cliente.</span></div></td></tr> : clients.map((client) => <tr key={client.id}><td><div className="client-cell"><span className="client-avatar">{client.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}</span><div><strong>{client.name}</strong><small>ID · {client.id.slice(0, 8).toUpperCase()}</small></div></div></td><td className="email-cell">{client.email}</td><td>{dateText(client.createdAt)}</td><td><StatusBadge status={client.status} /></td><td><div className="row-actions"><button className="action-button" title="Ver cliente" onClick={() => navigate(`/clients/${client.id}`)}><Eye size={16} /></button>{canWrite && <button className="action-button" title="Editar cliente" onClick={() => openEdit(client)}><Pencil size={15} /></button>}{canDeactivate && <button className="action-button danger-action" title={client.status === 'ACTIVE' ? 'Desactivar' : 'Reactivar'} onClick={() => void toggleStatus(client)}><Power size={15} /></button>}<button className="action-button" title="Más acciones" onClick={() => navigate(`/clients/${client.id}`)}><MoreHorizontal size={16} /></button></div></td></tr>)}
      </tbody></table></div><div className="table-footer"><span>Mostrando {clients.length ? (page - 1) * 10 + 1 : 0}–{Math.min(page * 10, total)} de {total} clientes</span><div className="pagination"><button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Página anterior"><ChevronLeft size={16} /></button><span>Página <strong>{page}</strong> de {pages}</span><button disabled={page >= pages} onClick={() => setPage((p) => p + 1)} aria-label="Página siguiente"><ChevronRight size={16} /></button></div></div></section>
    {modalOpen && <Modal title={editing ? 'Editar cliente' : 'Crear cliente'} subtitle="Completa los datos para mantener la información actualizada." onClose={() => setModalOpen(false)} size="large"><form onSubmit={submit} className="form-stack"><div className="form-grid"><label className="form-field"><span>Nombre completo *</span><input required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ej. Lucía Fernández" /></label><label className="form-field"><span>Correo electrónico *</span><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="nombre@empresa.com" /></label><label className="form-field"><span>Teléfono</span><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+57 300 000 0000" /></label><label className="form-field"><span>Dirección</span><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Ciudad, dirección" /></label><label className="form-field form-field-full"><span>Notas adicionales</span><textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Información relevante del cliente..." /></label></div><div className="modal-actions"><button type="button" className="button button-ghost" onClick={() => setModalOpen(false)}>Cancelar</button><button className="button button-primary" disabled={saving}>{saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Guardar cliente'}</button></div></form></Modal>}
  </div>;
}
