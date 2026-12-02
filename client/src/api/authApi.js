import { apiClient } from './client';
import { getApiBaseUrl } from './config';

export const authApi = {
  register: (payload) =>
    apiClient('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  login: (payload) =>
    apiClient('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getMe: () =>
    apiClient('/auth/me', {
      method: 'GET'
    }),

  getGitHubAuthUrl: () => {
    return `${getApiBaseUrl()}/auth/github`;
  }
};
