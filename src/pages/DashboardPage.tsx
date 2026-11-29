import { useEffect, useState } from 'react';
import { ArrowUpRight, Users, UserPlus, Headset, CircleCheck, ArrowRight, Activity, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import type { Ticket } from '../types';

interface DashboardData {
  stats: { totalClients: number; newClients: number; activeClients: number; inactiveClients: number; openTickets: number; inProgressTickets: number; activeRate: number };
  recentTickets: Ticket[];
  recentActivities: Array<{ id: string; description: string; action: string; createdAt: string; client: { name: string }; actor?: { name: string } | null }>;
  monthlyClients: Array<{ month: string; total: number }>;
}
const formatDate = (value: string) => new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short' }).format(new Date(value));

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/dashboard').then((r) => setData(r.data.data)).catch(() => setError('No fue posible cargar el resumen.')); }, []);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!data) return <div className="loading-block">Cargando resumen...</div>;
  const { stats } = data;
  const cards = [
    { label: 'Total de clientes', value: stats.totalClients.toLocaleString('es-CO'), change: 'Registros en el sistema', icon: Users, tone: 'blue' },
    { label: 'Clientes nuevos este mes', value: stats.newClients.toLocaleString('es-CO'), change: 'Altas del periodo actual', icon: UserPlus, tone: 'violet' },
    { label: 'Tickets abiertos', value: stats.openTickets.toLocaleString('es-CO'), change: `${stats.inProgressTickets} en progreso`, icon: Headset, tone: 'amber' },
    { label: 'Clientes activos', value: stats.activeClients.toLocaleString('es-CO'), change: `${stats.activeRate}% del total`, icon: CircleCheck, tone: 'green' },
  ];

  return <div className="page-content"><div className="page-heading"><div><span className="eyebrow">LUNES, {new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).toUpperCase()}</span><h1>Dashboard</h1><p>Hola, {user?.name.split(' ')[0]}. Aquí va el resumen de tu espacio de trabajo.</p></div><Link to="/clients" className="button button-primary"><Users size={16} /> Ver clientes</Link></div>
    <div className="stats-grid">{cards.map((card) => { const Icon = card.icon; return <article className="stat-card" key={card.label}><div className="stat-top"><span>{card.label}</span><span className={`stat-icon ${card.tone}`}><Icon size={18} /></span></div><strong className="stat-value">{card.value}</strong><small>{card.change}</small></article>; })}</div>
    <div className="dashboard-grid"><section className="panel chart-panel"><div className="panel-heading"><div><h2>Crecimiento de clientes</h2><p>Registros de los últimos meses</p></div><span className="legend-dot">Nuevos clientes</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data.monthlyClients} margin={{ top: 12, right: 8, bottom: 0, left: -18 }}><defs><linearGradient id="clientGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2f6df6" stopOpacity={0.22} /><stop offset="95%" stopColor="#2f6df6" stopOpacity={0.01} /></linearGradient></defs><CartesianGrid stroke="#edf1f6" vertical={false} /><XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: '#8a96a8', fontSize: 11 }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: '#8a96a8', fontSize: 11 }} /><Tooltip contentStyle={{ border: '1px solid #e8edf4', borderRadius: 12, fontSize: 12 }} /><Area type="monotone" dataKey="total" stroke="#2f6df6" strokeWidth={2.5} fill="url(#clientGradient)" /></AreaChart></ResponsiveContainer></div></section>
      <section className="panel client-health"><div className="panel-heading"><div><h2>Estado de clientes</h2><p>Vista general del estado</p></div><Activity size={17} className="subtle-icon" /></div><div className="health-number">{stats.activeRate}<span>%</span></div><p className="health-caption">clientes activos</p><div className="progress-track"><span style={{ width: `${stats.activeRate}%` }} /></div><div className="health-legend"><span><i className="legend-green" /> Activos <b>{stats.activeClients}</b></span><span><i className="legend-gray" /> Inactivos <b>{stats.inactiveClients}</b></span></div><div className="health-note">La información se actualiza con los registros actuales.</div></section>
      <section className="panel tickets-panel"><div className="panel-heading"><div><h2>Tickets recientes</h2><p>Solicitudes de soporte más recientes</p></div><Link to="/support" className="link-arrow">Ver todos <ArrowRight size={14} /></Link></div><div className="recent-list">{data.recentTickets.length ? data.recentTickets.map((ticket) => <Link to="/support" className="recent-ticket" key={ticket.id}><div className="ticket-symbol"><Headset size={16} /></div><div className="recent-ticket-main"><strong>{ticket.subject}</strong><span>{ticket.code} · {ticket.client.name}</span></div><StatusBadge status={ticket.status} /></Link>) : <div className="empty-small">No hay tickets recientes.</div>}</div></section>
      <section className="panel activity-panel"><div className="panel-heading"><div><h2>Actividad reciente</h2><p>Últimos movimientos en clientes</p></div><span className="activity-pulse" /></div><div className="activity-list">{data.recentActivities.length ? data.recentActivities.map((item) => <div className="activity-item" key={item.id}><span className="activity-marker" /><div><strong>{item.description}</strong><span>{item.client.name} · {item.actor?.name || 'Sistema'}</span></div><time>{formatDate(item.createdAt)}</time></div>) : <div className="empty-small">Todavía no hay actividad registrada.</div>}</div></section>
    </div><div className="dashboard-footnote"><ShieldCheck size={15} /> Datos consultados desde el sistema EcomConnect <span><ArrowUpRight size={14} /> Actualizado en tiempo real al consultar</span></div></div>;
}
