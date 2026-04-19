export type DashboardSectionId = 'dashboard' | 'admin' | 'clients' | 'technicians' | 'tickets';

export type DashboardMetricCard = {
  description: string;
  id: DashboardSectionId;
  title: string;
  value: number;
};

export type DashboardNavItem = {
  fragment?: string;
  icon: 'lucideShield' | 'lucideTicket' | 'lucideUsers' | 'lucideWrench';
  id: DashboardSectionId;
  path?: string;
  title: string;
};

export type DashboardCurrentUser = {
  email: string;
  name: string;
  roleLabel: string;
};

export type DashboardTicketRow = {
  clientName: string;
  createdAt: string;
  id: number;
  priority: string;
  technicianName: string;
  title: string;
};

export type DashboardUserRow = {
  email: string;
  id: number;
  name: string;
  roleLabel: string;
  statusLabel: string;
};
