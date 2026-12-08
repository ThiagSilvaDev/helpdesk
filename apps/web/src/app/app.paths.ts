const LOGIN_SEGMENT = 'login';
const ADMIN_SEGMENT = 'admin';
const CLIENTS_SEGMENT = 'clients';
const DASHBOARD_SEGMENT = 'dashboard';
const TECHNICIANS_SEGMENT = 'technicians';
const TICKETS_SEGMENT = 'tickets';

export const appRoutePaths = {
  admin: ADMIN_SEGMENT,
  clients: CLIENTS_SEGMENT,
  dashboard: DASHBOARD_SEGMENT,
  login: LOGIN_SEGMENT,
  technicians: TECHNICIANS_SEGMENT,
  tickets: TICKETS_SEGMENT,
} as const;

export const appPaths = {
  admin: `/${ADMIN_SEGMENT}`,
  clients: `/${CLIENTS_SEGMENT}`,
  root: '/',
  dashboard: `/${DASHBOARD_SEGMENT}`,
  login: `/${LOGIN_SEGMENT}`,
  technicians: `/${TECHNICIANS_SEGMENT}`,
  tickets: `/${TICKETS_SEGMENT}`,
} as const;
