import { apiClient } from './client';

export const showsApi = {
  getShows: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.category) searchParams.append('category', params.category);
    if (params.city) searchParams.append('city', params.city);
    if (params.search) searchParams.append('search', params.search);
    if (params.date) searchParams.append('date', params.date);

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/shows?${queryString}` : '/shows';

    return apiClient(endpoint, { method: 'GET' });
  },

  getShowById: (id) =>
    apiClient(`/shows/${id}`, {
      method: 'GET'
    }),

  createShow: (payload) =>
    apiClient('/shows', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  updateShow: (id, payload) =>
    apiClient(`/shows/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),

  deleteShow: (id) =>
    apiClient(`/shows/${id}`, {
      method: 'DELETE'
    })
};
