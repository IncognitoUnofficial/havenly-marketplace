import { api } from './client'

export const conversationsApi = {
  list: () => api.get('/conversations/'),
  createForListing: (listingId) => api.post('/conversations/', { listing_id: listingId }),
  messages: (conversationId) => api.get(`/conversations/${conversationId}/messages/`),
  sendMessage: (conversationId, body) => api.post(`/conversations/${conversationId}/messages/`, { body }),
}
