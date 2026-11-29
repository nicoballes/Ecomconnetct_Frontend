import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, Mail, MapPin, Phone, Pencil, Clock3, UserRound } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../lib/api';
import type { Client, Activity } from '../types';
import StatusBadge from '../components/StatusBadge';

interface ClientDetail extends Client { activities: Activity[]; _count: { tickets: number } }
export default function ClientDetailPage() {
  const { id } = useParams();
  const [client, setClient] = useState<ClientDetail | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get(`/clients/${id}`).then((r) => setClient(r.data.data)).catch((e) => setError(getErrorMessage(e))); }, [id]);
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!client) return <div className="loading-block">Cargando información del cliente...</div>;
  return <div className="page-content"><div className="back-row"><Link to="/clients" className="back-link"><ArrowLeft size={16} /> Volver a clientes</Link></div><div className="page-heading"><div><h1>{client.name}</h1><p>Cliente / {client.id.slice(0, 8).toUpperCase()} · Registrado el {new Intl.DateTimeFormat('es-CO', { dateStyle: 'long' }).format(new Date(client.createdAt))}</p></div><StatusBadge status={client.status} /></div>
    <div className="detail-tabs"><span className="tab-active">Información general</span><span>Historial</span><span>Soporte · {client._count.tickets}</span></div><div className="detail-grid"><section className="panel detail-profile"><div className="profile-heading"><div className="profile-avatar">{client.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}</div><div><h2>{client.name}</h2><StatusBadge status={client.status} /></div></div><div className="detail-divider" /><h3>Información de contacto</h3><div className="contact-line"><Mail size={16} /><span>{client.email}</span></div><div className="contact-line"><Phone size={16} /><span>{client.phone || 'Sin teléfono registrado'}</span></div><div className="contact-line"><MapPin size={16} /><span>{client.address || 'Sin dirección registrada'}</span></div><div className="contact-line"><CalendarDays size={16} /><span>Cliente desde {new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium' }).format(new Date(client.createdAt))}</span></div><div className="notes-box"><strong>Notas internas</strong><p>{client.notes || 'No hay notas adicionales para este cliente.'}</p></div></section><section className="panel detail-activity"><div className="panel-heading"><div><h2>Historial de actividad</h2><p>Registro de los cambios realizados.</p></div><Clock3 size={18} className="subtle-icon" /></div>{client.activities.length ? <div className="activity-list detail-activity-list">{client.activities.map((item) => <div className="activity-item" key={item.id}><span className="activity-marker" /><div><strong>{item.description}</strong><span><UserRound size={12} /> {item.actor?.name || 'Sistema'} · {new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(item.createdAt))}</span></div></div>)}</div> : <div className="empty-small">No hay actividad registrada.</div>}</section></div></div>;
}
