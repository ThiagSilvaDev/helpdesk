const LOGIN_SEGMENT = 'login';

export const appRoutePaths = {
  login: LOGIN_SEGMENT,
} as const;

export const appPaths = {
  root: '/',
  login: `/${LOGIN_SEGMENT}`,
} as const;
