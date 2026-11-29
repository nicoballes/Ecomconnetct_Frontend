export type UserRole = 'ADMIN' | 'AGENT' | 'VIEWER';
export type ClientStatus = 'ACTIVE' | 'INACTIVE';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'CLOSED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  createdAt?: string;
}
export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  notes?: string | null;
  status: ClientStatus;
  createdAt: string;
  updatedAt?: string;
  _count?: { tickets: number };
}
export interface Activity {
  id: string;
  action: string;
  description: string;
  createdAt: string;
  actor?: { name: string } | null;
}
export interface TicketMessage {
  id: string;
  body: string;
  createdAt: string;
  sender: { id: string; name: string; role?: UserRole };
}
export interface Ticket {
  id: string;
  code: string;
  subject: string;
  description?: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  updatedAt: string;
  client: { id: string; name: string; email?: string };
  assignee?: { id?: string; name: string } | null;
  messages?: TicketMessage[];
  _count?: { messages: number };
}
export interface Integration {
  id: string;
  name: string;
  endpoint?: string | null;
  status: 'CONNECTED' | 'DISCONNECTED' | 'ERROR';
}
