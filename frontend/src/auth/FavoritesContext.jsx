import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { favoritesApi } from '../api/favorites'
import { useAuth } from './AuthContext'

const FavoritesContext = createContext(null)

export function FavoritesProvider({ children }) {
  const { user } = useAuth()
  const [items, setItems] = useState([]) // full SavedListing entries: { id, listing, created_at }

  const refresh = useCallback(async () => {
    if (!user) {
      setItems([])
      return
    }
    const data = await favoritesApi.list()
    setItems(data.results)
  }, [user])

  useEffect(() => {
    refresh()
  }, [refresh])

  const savedIdFor = (listingId) => items.find((f) => f.listing.id === listingId)?.id
  const isSaved = (listingId) => Boolean(savedIdFor(listingId))

  const toggleSave = async (listingId) => {
    if (!user) return false
    const existingId = savedIdFor(listingId)
    if (existingId) {
      setItems((prev) => prev.filter((f) => f.id !== existingId))
      await favoritesApi.remove(existingId)
    } else {
      const created = await favoritesApi.create(listingId)
      setItems((prev) => [created, ...prev])
    }
    return true
  }

  return (
    <FavoritesContext.Provider value={{ items, isSaved, toggleSave, refresh }}>
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider')
  return ctx
}
