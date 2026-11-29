import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Headset, Plus, Search, Send, MessageCircle, CircleUserRound, Paperclip, CheckCircle2, X } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { Client, Ticket } from '../types';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

export default function SupportPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [reply, setReply] = useState('');
  const [clients, setClients] = useState<Client[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [newTicket, setNewTicket] = useState({ clientId: '', subject: '', description: '', priority: 'MEDIUM' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const canWrite = user?.role !== 'VIEWER';

  const loadTickets = async (keepId?: string) => {
    const response = await api.get('/tickets', { params: { ...(filter ? { status: filter } : {}), ...(search ? { search } : {}) } });
    const rows: Ticket[] = response.data.data;
    setTickets(rows);
    const id = keepId || selected?.id;
    const next = rows.find((item) => item.id === id) || rows[0] || null;
    if (next) await loadDetail(next.id); else setSelected(null);
  };
  const loadDetail = async (id: string) => {
    const response = await api.get(`/tickets/${id}`);
    setSelected(response.data.data);
  };
  useEffect(() => { void loadTickets().catch((e) => setError(getErrorMessage(e))); }, [filter, search]);
  useEffect(() => { api.get('/clients', { params: { limit: 100, status: 'ACTIVE' } }).then((r) => setClients(r.data.data.items)).catch(() => undefined); }, []);

  const sendReply = async (event: FormEvent) => {
    event.preventDefault(); if (!selected || !reply.trim()) return;
    setBusy(true); setError('');
    try { await api.post(`/tickets/${selected.id}/messages`, { body: reply }); setReply(''); await loadTickets(selected.id); setNotice('Respuesta enviada correctamente.'); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setBusy(false); }
  };
  const createTicket = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError('');
    try { const response = await api.post('/tickets', newTicket); setModalOpen(false); setNewTicket({ clientId: '', subject: '', description: '', priority: 'MEDIUM' }); await loadTickets(response.data.data.id); setNotice('Ticket creado correctamente.'); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setBusy(false); }
  };
  const setStatus = async (status: string) => {
    if (!selected) return;
    try { await api.patch(`/tickets/${selected.id}/status`, { status }); await loadTickets(selected.id); }
    catch (e) { setError(getErrorMessage(e)); }
  };

  return <div className="page-content"><div className="page-heading"><div><h1>Soporte</h1><p>Mantén las conversaciones conectadas con cada cliente.</p></div>{canWrite && <button className="button button-primary" onClick={() => setModalOpen(true)}><Plus size={16} /> Crear ticket</button>}</div>
    {notice && <div className="alert alert-success"><span>{notice}</span><button onClick={() => setNotice('')}><X size={15} /></button></div>}{error && <div className="alert alert-error"><span>{error}</span><button onClick={() => setError('')}><X size={15} /></button></div>}
    <div className="support-stats"><div className="mini-stat"><span>Abiertos</span><strong>{tickets.filter((t) => t.status === 'OPEN').length}</strong><small>Requieren atención</small></div><div className="mini-stat"><span>En progreso</span><strong>{tickets.filter((t) => t.status === 'IN_PROGRESS').length}</strong><small>En atención</small></div><div className="mini-stat"><span>Tickets visibles</span><strong>{tickets.length}</strong><small>Según filtros actuales</small></div></div>
    <div className="support-layout"><section className="panel ticket-queue"><div className="queue-heading"><div><h2>Bandeja del equipo</h2><p>Solicitudes recientes de clientes</p></div><span className="count-pill">{tickets.length}</span></div><div className="queue-filters"><div className="filter-search"><Search size={15} /><input placeholder="Buscar ticket o cliente..." value={search} onChange={(e) => setSearch(e.target.value)} /></div><select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="">Todos</option><option value="OPEN">Abiertos</option><option value="IN_PROGRESS">En progreso</option><option value="CLOSED">Cerrados</option></select></div><div className="ticket-queue-list">{tickets.map((ticket) => <button className={`queue-ticket ${selected?.id === ticket.id ? 'selected' : ''}`} key={ticket.id} onClick={() => void loadDetail(ticket.id)}><div className="queue-ticket-top"><span>{ticket.code}</span><StatusBadge status={ticket.status} /></div><strong>{ticket.subject}</strong><span className="queue-client">{ticket.client.name}</span><div className="queue-ticket-bottom"><span>{new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short' }).format(new Date(ticket.updatedAt))}</span><span><MessageCircle size={12} /> {ticket._count?.messages || 0}</span></div></button>)}{!tickets.length && <div className="empty-small">No hay tickets para los filtros seleccionados.</div>}</div></section>
      <section className="panel conversation-panel">{selected ? <><div className="conversation-header"><div><div className="ticket-code-line"><span>{selected.code}</span><StatusBadge status={selected.status} /></div><h2>{selected.subject}</h2><p><CircleUserRound size={14} /> {selected.client.name} · {selected.client.email}</p></div>{canWrite && <select className="status-select" value={selected.status} onChange={(e) => void setStatus(e.target.value)} aria-label="Estado del ticket"><option value="OPEN">Abierto</option><option value="IN_PROGRESS">En progreso</option><option value="CLOSED">Cerrado</option></select>}</div><div className="conversation-body"><div className="conversation-date">CONVERSACIÓN DEL TICKET</div>{selected.messages?.map((message) => <div className={`message-row ${message.sender.id === user?.id ? 'message-own' : ''}`} key={message.id}><div className="message-avatar">{message.sender.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</div><div className="message-content"><div className="message-meta"><strong>{message.sender.name}</strong><span>{new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(message.createdAt))}</span></div><div className="message-bubble">{message.body}</div></div></div>)}{!selected.messages?.length && <div className="empty-small">Aún no hay mensajes en este ticket.</div>}</div>{canWrite && selected.status !== 'CLOSED' ? <form className="reply-box" onSubmit={sendReply}><textarea rows={3} placeholder="Escribe una respuesta para el cliente..." value={reply} onChange={(e) => setReply(e.target.value)} required /><div className="reply-actions"><span><Paperclip size={15} /> Respuesta registrada en el historial</span><button className="button button-primary" disabled={busy || !reply.trim()}>{busy ? 'Enviando...' : <>Enviar respuesta <Send size={14} /></>}</button></div></form> : <div className="closed-notice"><CheckCircle2 size={17} /> Este ticket está cerrado o tu rol solo permite lectura.</div>}</> : <div className="conversation-empty"><Headset size={34} /><h3>Selecciona una conversación</h3><p>Elige un ticket de la bandeja para consultar sus detalles.</p></div>}</section></div>
    {modalOpen && <Modal title="Crear ticket" subtitle="Registra una nueva solicitud de soporte." onClose={() => setModalOpen(false)}><form className="form-stack" onSubmit={createTicket}><label className="form-field"><span>Cliente *</span><select required value={newTicket.clientId} onChange={(e) => setNewTicket({ ...newTicket, clientId: e.target.value })}><option value="">Selecciona un cliente</option>{clients.map((client) => <option value={client.id} key={client.id}>{client.name}</option>)}</select></label><label className="form-field"><span>Asunto *</span><input required value={newTicket.subject} onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })} placeholder="Describe brevemente la solicitud" /></label><label className="form-field"><span>Descripción</span><textarea rows={4} value={newTicket.description} onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })} placeholder="Detalles de la solicitud..." /></label><label className="form-field"><span>Prioridad</span><select value={newTicket.priority} onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}><option value="LOW">Baja</option><option value="MEDIUM">Media</option><option value="HIGH">Alta</option></select></label><div className="modal-actions"><button type="button" className="button button-ghost" onClick={() => setModalOpen(false)}>Cancelar</button><button className="button button-primary" disabled={busy}>{busy ? 'Creando...' : 'Crear ticket'}</button></div></form></Modal>}
  </div>;
}
