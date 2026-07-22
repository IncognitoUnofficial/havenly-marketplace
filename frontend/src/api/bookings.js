import { api } from './client'

export const bookingsApi = {
  list: () => api.get('/bookings/'),
  retrieve: (id) => api.get(`/bookings/${id}/`),
  create: (data) => api.post('/bookings/', data),
  pay: (id, paymentStatus = 'paid') => api.post(`/bookings/${id}/pay/`, { payment_status: paymentStatus }),
  hostBookings: () => api.get('/host/bookings/'),
  hostStats: () => api.get('/host/stats/'),
  accept: (id) => api.post(`/host/bookings/${id}/accept/`),
  decline: (id) => api.post(`/host/bookings/${id}/decline/`),
}
