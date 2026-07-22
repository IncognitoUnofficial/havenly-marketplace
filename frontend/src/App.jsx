import { Routes, Route } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { BrowsePage } from './pages/BrowsePage'
import { ListingDetailPage } from './pages/ListingDetailPage'
import { BookingPage } from './pages/BookingPage'
import { SavedPage } from './pages/SavedPage'
import { TripsPage } from './pages/TripsPage'
import { InboxPage } from './pages/InboxPage'
import { ProfilePage } from './pages/ProfilePage'
import { LoginPage } from './pages/LoginPage'
import { HostApplyPage } from './pages/HostApplyPage'
import { HostDashboardPage } from './pages/HostDashboardPage'
import { CreateListingPage } from './pages/CreateListingPage'
import { EditListingPage } from './pages/EditListingPage'
import { GuestLayout } from './components/layouts/GuestLayout'
import { HostLayout } from './components/layouts/HostLayout'
import { RequireAuth, RequireHost } from './auth/guards'

export default function App() {
  return (
    <Routes>
      {/* Guest shell: GlassNav + Footer. Per-route chrome tweaks (no nav on
          Home, no footer on Browse/Inbox/Apply, full-height Inbox) live in
          GuestLayout, keyed off the pathname. */}
      <Route element={<GuestLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/browse" element={<BrowsePage />} />
        <Route path="/listings/:id" element={<ListingDetailPage />} />
        <Route path="/book/:listingId" element={<RequireAuth><BookingPage /></RequireAuth>} />
        <Route path="/saved" element={<RequireAuth><SavedPage /></RequireAuth>} />
        <Route path="/trips" element={<RequireAuth><TripsPage /></RequireAuth>} />
        <Route path="/inbox" element={<RequireAuth><InboxPage /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
        <Route path="/host/apply" element={<RequireAuth><HostApplyPage /></RequireAuth>} />
      </Route>

      {/* Host shell: HostHeader, no footer */}
      <Route element={<HostLayout />}>
        <Route path="/host" element={<RequireHost><HostDashboardPage /></RequireHost>} />
        <Route path="/host/listings/new" element={<RequireHost><CreateListingPage /></RequireHost>} />
        <Route path="/host/listings/:id/edit" element={<RequireHost><EditListingPage /></RequireHost>} />
        <Route path="/host/inbox" element={<RequireHost><InboxPage /></RequireHost>} />
      </Route>

      <Route path="/login" element={<LoginPage />} />
    </Routes>
  )
}
