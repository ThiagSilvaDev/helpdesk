const LOGIN_SEGMENT = 'login';
const DASHBOARD_SEGMENT = 'dashboard';
const TECHNICIANS_SEGMENT = 'technicians';
const TICKETS_SEGMENT = 'tickets';

export const appRoutePaths = {
  dashboard: DASHBOARD_SEGMENT,
  login: LOGIN_SEGMENT,
  technicians: TECHNICIANS_SEGMENT,
  tickets: TICKETS_SEGMENT,
} as const;

export const appPaths = {
  root: '/',
  dashboard: `/${DASHBOARD_SEGMENT}`,
  login: `/${LOGIN_SEGMENT}`,
  technicians: `/${TECHNICIANS_SEGMENT}`,
  tickets: `/${TICKETS_SEGMENT}`,
} as const;
