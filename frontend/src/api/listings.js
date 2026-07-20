import { api } from './client'

export const listingsApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return
      if (Array.isArray(value)) value.forEach((v) => qs.append(key, v))
      else qs.set(key, value)
    })
    const suffix = qs.toString() ? `?${qs.toString()}` : ''
    return api.get(`/listings/${suffix}`)
  },
  retrieve: (id) => api.get(`/listings/${id}/`),
  create: (data) => api.post('/listings/', data),
  update: (id, data) => api.patch(`/listings/${id}/`, data),
  availability: (id) => api.get(`/listings/${id}/availability/`),
  uploadPhoto: (id, file, isCover = false) => {
    const form = new FormData()
    form.append('image', file)
    form.append('is_cover', isCover)
    return api.post(`/listings/${id}/photos/`, form, { isForm: true })
  },
  amenities: () => api.get('/amenities/'),
  hostListings: () => api.get('/host/listings/'),
}
