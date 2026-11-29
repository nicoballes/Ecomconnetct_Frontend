export default function StatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = { ACTIVE: 'Activo', INACTIVE: 'Inactivo', OPEN: 'Abierto', IN_PROGRESS: 'En progreso', CLOSED: 'Cerrado', CONNECTED: 'Conectado', DISCONNECTED: 'Desconectado', ERROR: 'Error', ADMIN: 'Administrador', AGENT: 'Agente', VIEWER: 'Viewer', HIGH: 'Alta', MEDIUM: 'Media', LOW: 'Baja' };
  const tone = ['ACTIVE', 'OPEN', 'CONNECTED'].includes(status) ? 'green' : ['IN_PROGRESS', 'MEDIUM'].includes(status) ? 'blue' : ['INACTIVE', 'CLOSED', 'DISCONNECTED', 'LOW'].includes(status) ? 'gray' : ['ERROR', 'HIGH'].includes(status) ? 'red' : 'purple';
  return <span className={`status-badge ${tone}`}><i />{labels[status] || status}</span>;
}
