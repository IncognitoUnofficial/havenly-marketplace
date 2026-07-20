import { api } from './client'

export const favoritesApi = {
  list: () => api.get('/favorites/'),
  create: (listingId) => api.post('/favorites/', { listing_id: listingId }),
  remove: (savedListingId) => api.delete(`/favorites/${savedListingId}/`),
}
