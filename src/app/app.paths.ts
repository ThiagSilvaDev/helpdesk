const LOGIN_SEGMENT = 'login';
const DASHBOARD_SEGMENT = 'dashboard';

export const appRoutePaths = {
  dashboard: DASHBOARD_SEGMENT,
  login: LOGIN_SEGMENT,
} as const;

export const appPaths = {
  root: '/',
  dashboard: `/${DASHBOARD_SEGMENT}`,
  login: `/${LOGIN_SEGMENT}`,
} as const;
