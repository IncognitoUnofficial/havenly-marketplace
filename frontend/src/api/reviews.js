import { api } from './client'

export const reviewsApi = {
  list: (listingId) => api.get(`/reviews/?listing=${listingId}`),
  create: (data) => api.post('/reviews/', data),
}
