import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { HostHeader } from '../components/HostHeader'
import { Icon } from '../components/Icon'
import { Photo } from '../components/Photo'
import { TextArea } from '../components/TextArea'
import { Button, Badge, Input, Select, Checkbox, Switch } from '../design-system'
import { useIsMobile } from '../hooks/useIsMobile'
import { listingsApi } from '../api/listings'

function Card({ title, children }) {
  return (
    <section style={{ background: 'var(--surface-raised)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-s)', padding: 22 }}>
      <h3 style={{ margin: '0 0 16px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-m)', color: 'var(--text-primary)' }}>{title}</h3>
      {children}
    </section>
  )
}

export function EditListingPage() {
  const { id } = useParams()
  const mobile = useIsMobile()
  const navigate = useNavigate()
  const [listing, setListing] = useState(null)
  const [amenities, setAmenities] = useState([])
  const [form, setForm] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    listingsApi.retrieve(id).then((l) => {
      setListing(l)
      setForm({
        title: l.title, description: l.description,
        nightly_price: l.nightly_price ?? '', monthly_price: l.monthly_price ?? '', cleaning_fee: l.cleaning_fee ?? '',
        monthly_discount_pct: l.monthly_discount_pct, min_nights: l.min_nights, min_months: l.min_months,
        supports_long: l.supports_long, instant_book: l.instant_book,
        amenity_ids: l.amenities.map((a) => a.id),
      })
    })
    listingsApi.amenities().then((data) => setAmenities(data.results ?? data))
  }, [id])

  if (!listing || !form) return null

  const touch = (patch) => { setForm((f) => ({ ...f, ...patch })); setDirty(true); setSaved(false) }
  const toggleAmenity = (aid) => touch({ amenity_ids: form.amenity_ids.includes(aid) ? form.amenity_ids.filter((a) => a !== aid) : [...form.amenity_ids, aid] })

  const save = async () => {
    setSaving(true)
    setError('')
    try {
      const updated = await listingsApi.update(id, form)
      setListing(updated)
      setDirty(false)
      setSaved(true)
    } catch (e) {
      setError(e.data?.non_field_errors?.[0] || e.message || 'Something went wrong saving these changes.')
    } finally {
      setSaving(false)
    }
  }

  const discard = () => {
    setForm({
      title: listing.title, description: listing.description,
      nightly_price: listing.nightly_price ?? '', monthly_price: listing.monthly_price ?? '', cleaning_fee: listing.cleaning_fee ?? '',
      monthly_discount_pct: listing.monthly_discount_pct, min_nights: listing.min_nights, min_months: listing.min_months,
      supports_long: listing.supports_long, instant_book: listing.instant_book,
      amenity_ids: listing.amenities.map((a) => a.id),
    })
    setDirty(false)
  }

  const addPhoto = async (file) => {
    const isCover = listing.photos.length === 0
    const created = await listingsApi.uploadPhoto(id, file, isCover)
    setListing((l) => ({ ...l, photos: [...l.photos, created] }))
  }

  return (
    <div style={{ minHeight: '100%', background: 'var(--surface-page)' }}>
      <HostHeader mobile={mobile} active="Listings" />
      <div style={{ maxWidth: 860, margin: '0 auto', padding: mobile ? '24px 20px 120px' : '38px 24px 130px' }}>
        <div onClick={() => navigate('/host')} style={{ cursor: 'pointer', color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', fontWeight: 600, marginBottom: 16, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Icon name="arrowLeft" size={16} color="var(--text-secondary)" /> All listings
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 30, flexWrap: 'wrap' }}>
          <div style={{ width: 88, height: 66, borderRadius: 'var(--radius-m)', overflow: 'hidden', flexShrink: 0 }}><Photo compact tone={listing.id % 6} label="" /></div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: mobile ? 'var(--text-heading-xl)' : 'var(--text-display-s)', color: 'var(--text-primary)' }}>{listing.title}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}><Badge tone={listing.status === 'live' ? 'brand' : 'neutral'}>{listing.status === 'live' ? 'Live' : 'Paused'}</Badge></div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate(`/listings/${listing.id}`)}>View as guest</Button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <Card title="Details">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label="Title" value={form.title} onChange={(e) => touch({ title: e.target.value })} />
              <TextArea label="Description" rows={4} value={form.description} onChange={(e) => touch({ description: e.target.value })} />
            </div>
          </Card>
          <Card title="Amenities">
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr 1fr', gap: 12 }}>
              {amenities.map((a) => <Checkbox key={a.id} label={a.name} checked={form.amenity_ids.includes(a.id)} onChange={() => toggleAmenity(a.id)} />)}
            </div>
          </Card>
          <Card title="Pricing">
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', gap: 14 }}>
              <Input label="Nightly price" value={form.nightly_price} onChange={(e) => touch({ nightly_price: e.target.value })} />
              <Input label="Cleaning fee" value={form.cleaning_fee} onChange={(e) => touch({ cleaning_fee: e.target.value })} />
              <Input label="Monthly price" value={form.monthly_price} onChange={(e) => touch({ monthly_price: e.target.value })} helpText="Shown to guests searching long stays." />
              <Select label="Monthly discount" value={String(form.monthly_discount_pct)} onChange={(e) => touch({ monthly_discount_pct: Number(e.target.value) })} options={[0, 8, 12, 20].map((n) => ({ value: String(n), label: n === 0 ? 'No discount' : `${n}% off nightly rate` }))} />
            </div>
          </Card>
          <Card title="Availability">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', gap: 14 }}>
                <Select label="Minimum stay (nights)" value={String(form.min_nights)} onChange={(e) => touch({ min_nights: Number(e.target.value) })} options={[1, 2, 7].map((n) => ({ value: String(n), label: `${n} night${n > 1 ? 's' : ''}` }))} />
                <Select label="Minimum stay (months)" value={String(form.min_months)} onChange={(e) => touch({ min_months: Number(e.target.value) })} options={[1, 3, 6].map((n) => ({ value: String(n), label: `${n} month${n > 1 ? 's' : ''}` }))} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-body-m)' }}>Accept long stays</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', marginTop: 2 }}>Show this place to guests looking for a month or more.</div>
                </div>
                <Switch checked={form.supports_long} onChange={() => touch({ supports_long: !form.supports_long })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-body-m)' }}>Instant book</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', marginTop: 2 }}>Guests book without waiting for you.</div>
                </div>
                <Switch checked={form.instant_book} onChange={() => touch({ instant_book: !form.instant_book })} />
              </div>
            </div>
          </Card>
          <Card title="Photos">
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr 1fr' : '1fr 1fr 1fr 1fr', gap: 12 }}>
              {listing.photos.map((p) => (
                <div key={p.id} style={{ position: 'relative', aspectRatio: '4 / 3', borderRadius: 'var(--radius-m)', overflow: 'hidden' }}>
                  <img src={p.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  {p.is_cover && <span style={{ position: 'absolute', top: 8, left: 8 }}><Badge tone="accent">Cover</Badge></span>}
                </div>
              ))}
              <label style={{ aspectRatio: '4 / 3', borderRadius: 'var(--radius-m)', border: '1.5px dashed var(--border-default)', background: 'var(--surface-sunken)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer' }}>
                <Icon name="camera" size={22} color="var(--text-muted)" />
                <span style={{ fontSize: 'var(--text-caption)', color: 'var(--text-muted)' }}>Add photo</span>
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => e.target.files[0] && addPhoto(e.target.files[0])} />
              </label>
            </div>
          </Card>
        </div>
      </div>
      <div style={{ position: 'sticky', bottom: 0, background: 'var(--glass-bg)', WebkitBackdropFilter: 'var(--glass-blur)', backdropFilter: 'var(--glass-blur)', borderTop: 'var(--glass-border)', boxShadow: 'var(--glass-shadow)' }}>
        {error && (
          <div style={{ maxWidth: 860, margin: '0 auto', padding: '10px 24px 0', color: 'var(--feedback-error)', fontSize: 'var(--text-body-s)' }}>{error}</div>
        )}
        <div style={{ maxWidth: 860, margin: '0 auto', padding: mobile ? '12px 20px' : '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 'var(--text-body-s)', fontWeight: 600, color: saved ? 'var(--feedback-success)' : dirty ? 'var(--text-primary)' : 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {saved && <Icon name="check" size={15} color="currentColor" />}{saved ? 'Saved. Guests see changes right away.' : dirty ? 'Unsaved changes' : 'All changes saved'}
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            {dirty && <Button variant="ghost" size="md" onClick={discard}>Discard</Button>}
            <Button variant="primary" size="md" disabled={saving} onClick={save}>{saving ? 'Saving…' : 'Save changes'}</Button>
          </div>
        </div>
      </div>
    </div>
  )
}
