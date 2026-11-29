import { X } from 'lucide-react';
import type { ReactNode } from 'react';

export default function Modal({ title, subtitle, onClose, children, size = 'medium' }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode; size?: 'medium' | 'large' }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className={`modal-card ${size === 'large' ? 'modal-large' : ''}`} role="dialog" aria-modal="true" aria-label={title}><div className="modal-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-button" onClick={onClose} aria-label="Cerrar"><X size={19} /></button></div>{children}</section></div>;
}
