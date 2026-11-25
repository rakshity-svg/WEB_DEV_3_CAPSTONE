import { apiClient } from './client';

export const bookingsApi = {
  createBooking: (payload) =>
    apiClient('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getMyBookings: () =>
    apiClient('/bookings/my', {
      method: 'GET'
    }),

  getAllBookings: () =>
    apiClient('/bookings', {
      method: 'GET'
    }),

  getBookingById: (id) =>
    apiClient(`/bookings/${id}`, {
      method: 'GET'
    }),

  cancelBooking: (id) =>
    apiClient(`/bookings/${id}/cancel`, {
      method: 'PATCH'
    })
};
