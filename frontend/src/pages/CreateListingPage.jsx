import { Fragment, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HostHeader } from '../components/HostHeader'
import { Icon } from '../components/Icon'
import { StayCard } from '../components/StayCard'
import { TextArea } from '../components/TextArea'
import { Button, Input, Select, Checkbox, Radio, Switch, Badge } from '../design-system'
import { useIsMobile } from '../hooks/useIsMobile'
import { listingsApi } from '../api/listings'

const STEPS = ['Place basics', 'Photos', 'Pricing & availability', 'Review & publish']
const PLACE_TYPES = [
  ['entire', 'An entire place', 'Guests have the whole home to themselves.'],
  ['private', 'A private room', 'Guests get their own room in a shared home.'],
  ['shared', 'A shared room', 'Guests share a room or open space with others.'],
]

function StepRail({ step, mobile }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: mobile ? 26 : 36 }}>
      {STEPS.map((s, i) => (
        <Fragment key={s}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <span style={{ width: 30, height: 30, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 'var(--text-body-s)', background: i < step ? 'var(--forest-600)' : i === step ? 'var(--ochre-500)' : 'var(--surface-sunken)', color: i < step ? 'var(--fog-100)' : i === step ? 'var(--ink-900)' : 'var(--text-muted)', flexShrink: 0 }}>
              {i < step ? <Icon name="check" size={15} stroke={2.5} color="currentColor" /> : i + 1}
            </span>
            {!mobile && <span style={{ fontSize: 'var(--text-caption)', fontWeight: 600, color: i === step ? 'var(--text-primary)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>{s}</span>}
          </div>
          {i < STEPS.length - 1 && <span style={{ flex: 1, height: 2, background: i < step ? 'var(--forest-600)' : 'var(--border-subtle)', margin: mobile ? '0 8px' : '-20px 12px 0' }} />}
        </Fragment>
      ))}
    </div>
  )
}

function PhotoSlot({ label, cover, onPick }) {
  return (
    <label style={{ aspectRatio: '4 / 3', borderRadius: 'var(--radius-m)', border: '1.5px dashed var(--border-default)', background: 'var(--surface-sunken)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer', position: 'relative', padding: 10, textAlign: 'center' }}>
      {cover && <span style={{ position: 'absolute', top: 8, left: 8 }}><Badge tone="accent">Cover</Badge></span>}
      <Icon name="camera" size={22} color="var(--text-muted)" />
      <span style={{ fontSize: 'var(--text-caption)', color: 'var(--text-muted)', lineHeight: 1.4 }}>{label}</span>
      <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => e.target.files[0] && onPick(e.target.files[0])} />
    </label>
  )
}

export function CreateListingPage() {
  const mobile = useIsMobile()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [amenities, setAmenities] = useState([])
  const [published, setPublished] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    title: '', description: '', property_type: 'entire', address: '', city: '', region: '', country: 'United States',
    guests: 2, bedrooms: 1, bathrooms: 1,
    supports_short: true, supports_long: false,
    nightly_price: '', monthly_price: '', cleaning_fee: '', monthly_discount_pct: 0,
    min_nights: 2, min_months: 1, instant_book: true,
    amenity_ids: [],
  })
  const [photoFiles, setPhotoFiles] = useState([]) // { file, isCover }

  useEffect(() => { listingsApi.amenities().then((data) => setAmenities(data.results ?? data)) }, [])

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))
  const toggleAmenity = (id) => setForm((f) => ({
    ...f,
    amenity_ids: f.amenity_ids.includes(id) ? f.amenity_ids.filter((a) => a !== id) : [...f.amenity_ids, id],
  }))
  const addPhoto = (file) => setPhotoFiles((prev) => [...prev, { file, isCover: prev.length === 0 }])

  const priceError = !form.supports_short && !form.supports_long
    ? 'Pick short stays, long stays, or both.'
    : form.supports_short && !form.nightly_price
    ? 'Set a nightly price, or turn off short stays.'
    : form.supports_long && !form.monthly_price
    ? 'Set a monthly price, or turn off long stays.'
    : null

  const publish = async () => {
    if (priceError) { setError(priceError); return }
    setSubmitting(true)
    setError('')
    try {
      const payload = { ...form, status: 'live' }
      if (!form.supports_short) delete payload.nightly_price
      if (!form.supports_long) delete payload.monthly_price
      if (payload.cleaning_fee === '') payload.cleaning_fee = 0
      const created = await listingsApi.create(payload)
      for (const p of photoFiles) {
        await listingsApi.uploadPhoto(created.id, p.file, p.isCover)
      }
      setPublished(true)
    } catch (e) {
      setError(e.data?.non_field_errors?.[0] || e.message || 'Something went wrong publishing this listing.')
    } finally {
      setSubmitting(false)
    }
  }

  const body = () => {
    if (published) {
      return (
        <div style={{ textAlign: 'center', padding: mobile ? '40px 0' : '56px 0' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--forest-100)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
            <Icon name="check" size={34} stroke={2.2} color="var(--forest-600)" />
          </div>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-display-s)', color: 'var(--text-primary)' }}>Your listing is live.</h2>
          <p style={{ margin: '12px auto 26px', maxWidth: 380, color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)', lineHeight: 'var(--leading-body)' }}>
            {form.title} is now visible in search. We'll email you the moment someone books or asks a question.
          </p>
          <Button variant="primary" size="md" onClick={() => navigate('/host')}>Back to dashboard</Button>
        </div>
      )
    }

    if (step === 0) return (
      <div>
        <h2 style={{ margin: '0 0 6px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-xl)', color: 'var(--text-primary)' }}>Place basics</h2>
        <p style={{ margin: '0 0 22px', color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)' }}>Tell guests what kind of place this is.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 22 }}>
          {PLACE_TYPES.map(([k, t, s]) => (
            <div key={k} onClick={() => set({ property_type: k })} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '14px 16px', borderRadius: 'var(--radius-m)', border: `1.5px solid ${form.property_type === k ? 'var(--forest-600)' : 'var(--border-subtle)'}`, background: form.property_type === k ? 'var(--surface-sunken)' : 'var(--surface-raised)', cursor: 'pointer' }}>
              <Radio checked={form.property_type === k} onChange={() => set({ property_type: k })} />
              <div style={{ marginTop: -2 }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-body-m)' }}>{t}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', marginTop: 2 }}>{s}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label="Listing title" placeholder="Cedar Street garden suite" value={form.title} onChange={(e) => set({ title: e.target.value })} helpText="Short and honest beats clever." />
          <TextArea label="Description" rows={4} value={form.description} onChange={(e) => set({ description: e.target.value })} placeholder="A bright corner loft above the river path — tall windows, a real kitchen, a porch that catches the evening sun." />
          <Input label="Address" placeholder="Street address — only shared after booking" value={form.address} onChange={(e) => set({ address: e.target.value })} />
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', gap: 12 }}>
            <Input label="City" value={form.city} onChange={(e) => set({ city: e.target.value })} />
            <Input label="Region / State" value={form.region} onChange={(e) => set({ region: e.target.value })} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr 1fr', gap: 12 }}>
            <Select label="Guests" value={String(form.guests)} onChange={(e) => set({ guests: Number(e.target.value) })} options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: `${n} guest${n > 1 ? 's' : ''}` }))} />
            <Select label="Bedrooms" value={String(form.bedrooms)} onChange={(e) => set({ bedrooms: Number(e.target.value) })} options={[0, 1, 2, 3, 4].map((n) => ({ value: String(n), label: n === 0 ? 'Studio' : `${n} bedroom${n > 1 ? 's' : ''}` }))} />
            <Select label="Bathrooms" value={String(form.bathrooms)} onChange={(e) => set({ bathrooms: Number(e.target.value) })} options={[1, 1.5, 2, 2.5, 3].map((n) => ({ value: String(n), label: `${n} bath${n > 1 ? 's' : ''}` }))} />
          </div>
        </div>
      </div>
    )

    if (step === 1) return (
      <div>
        <h2 style={{ margin: '0 0 6px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-xl)', color: 'var(--text-primary)' }}>Add photos</h2>
        <p style={{ margin: '0 0 22px', color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)' }}>Warm, natural light does the selling. Aim for at least a few.</p>
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr 1fr' : '1fr 1fr 1fr', gap: 14 }}>
          {photoFiles.map((p, i) => (
            <div key={i} style={{ position: 'relative', aspectRatio: '4 / 3', borderRadius: 'var(--radius-m)', overflow: 'hidden' }}>
              <img src={URL.createObjectURL(p.file)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              {p.isCover && <span style={{ position: 'absolute', top: 8, left: 8 }}><Badge tone="accent">Cover</Badge></span>}
            </div>
          ))}
          <PhotoSlot label={photoFiles.length === 0 ? 'Drag your best shot here — this is what guests see first' : 'Add another photo'} cover={false} onPick={addPhoto} />
        </div>
      </div>
    )

    if (step === 2) return (
      <div>
        <h2 style={{ margin: '0 0 6px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-xl)', color: 'var(--text-primary)' }}>Pricing and availability</h2>
        <p style={{ margin: '0 0 22px', color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)' }}>You can welcome quick trips, long stays, or both.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
          <Checkbox label="Short stays — priced by the night" checked={form.supports_short} onChange={() => set({ supports_short: !form.supports_short })} />
          <Checkbox label="Long stays — a month or more, priced monthly" checked={form.supports_long} onChange={() => set({ supports_long: !form.supports_long })} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', gap: 14, marginBottom: 24 }}>
          {form.supports_short && <Input label="Nightly price" placeholder="120" value={form.nightly_price} onChange={(e) => set({ nightly_price: e.target.value })} />}
          {form.supports_long && <Input label="Monthly price" placeholder="2400" value={form.monthly_price} onChange={(e) => set({ monthly_price: e.target.value })} />}
          {form.supports_short && <Input label="Cleaning fee" placeholder="60" value={form.cleaning_fee} onChange={(e) => set({ cleaning_fee: e.target.value })} />}
          {form.supports_long && <Select label="Minimum long stay" value={String(form.min_months)} onChange={(e) => set({ min_months: Number(e.target.value) })} options={[1, 3, 6].map((n) => ({ value: String(n), label: `${n} month${n > 1 ? 's' : ''}` }))} />}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-body-m)' }}>Instant book</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', marginTop: 2 }}>Guests can book without waiting for your approval.</div>
          </div>
          <Switch checked={form.instant_book} onChange={() => set({ instant_book: !form.instant_book })} />
        </div>
        <div style={{ fontSize: 'var(--text-body-s)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 14 }}>Amenities</div>
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', gap: 14 }}>
          {amenities.map((a) => <Checkbox key={a.id} label={a.name} checked={form.amenity_ids.includes(a.id)} onChange={() => toggleAmenity(a.id)} />)}
        </div>
      </div>
    )

    return (
      <div>
        <h2 style={{ margin: '0 0 6px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-xl)', color: 'var(--text-primary)' }}>Review and publish</h2>
        <p style={{ margin: '0 0 22px', color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)' }}>Here's how it'll appear in search. You can change anything later.</p>
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '300px 1fr', gap: 26, alignItems: 'start' }}>
          <StayCard l={{ id: 0, title: form.title || 'Untitled listing', city: form.city, region: form.region, nightly_price: form.nightly_price, monthly_price: form.monthly_price, instant_book: form.instant_book, supports_long: form.supports_long }} stayMode="short" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 13, fontSize: 'var(--text-body-m)', color: 'var(--text-primary)' }}>
            {[
              ['Type', PLACE_TYPES.find(([k]) => k === form.property_type)?.[1]],
              ['Stays', [form.supports_short && 'Nights', form.supports_long && 'A month or more'].filter(Boolean).join(' · ') || 'None selected'],
              ['Pricing', `${form.supports_short ? `$${form.nightly_price || 0}/night` : ''}${form.supports_short && form.supports_long ? ' · ' : ''}${form.supports_long ? `$${form.monthly_price || 0}/month` : ''}`],
              ['Booking', form.instant_book ? 'Instant book on' : 'You approve each request'],
              ['Photos', `${photoFiles.length} added`],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', gap: 12, paddingBottom: 12, borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ width: 90, flexShrink: 0, color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', fontWeight: 600 }}>{k}</span>
                <span style={{ fontSize: 'var(--text-body-s)' }}>{v}</span>
              </div>
            ))}
            <p style={{ margin: '4px 0 0', fontSize: 'var(--text-caption)', color: 'var(--text-muted)', lineHeight: 1.5 }}>Publishing puts your place in search right away. Your address stays private until a stay is booked.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100%', background: 'var(--surface-page)' }}>
      <HostHeader mobile={mobile} active="Listings" />
      <div style={{ maxWidth: 720, margin: '0 auto', padding: mobile ? '26px 20px 120px' : '44px 24px 130px' }}>
        {!published && <StepRail step={step} mobile={mobile} />}
        {body()}
      </div>
      {!published && (
        <div style={{ position: 'sticky', bottom: 0, background: 'var(--glass-bg)', WebkitBackdropFilter: 'var(--glass-blur)', backdropFilter: 'var(--glass-blur)', borderTop: 'var(--glass-border)', boxShadow: 'var(--glass-shadow)' }}>
          {error && step === STEPS.length - 1 && (
            <div style={{ maxWidth: 720, margin: '0 auto', padding: '10px 24px 0', color: 'var(--feedback-error)', fontSize: 'var(--text-body-s)' }}>{error}</div>
          )}
          <div style={{ maxWidth: 720, margin: '0 auto', padding: mobile ? '12px 20px' : '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <Button variant="ghost" size="md" onClick={() => (step === 0 ? navigate('/host') : setStep(step - 1))}>{step === 0 ? 'Cancel' : 'Back'}</Button>
            <span style={{ fontSize: 'var(--text-caption)', fontWeight: 600, color: 'var(--text-muted)' }}>Step {step + 1} of {STEPS.length}</span>
            {step < STEPS.length - 1
              ? <Button variant="primary" size="md" onClick={() => setStep(step + 1)}>Next</Button>
              : <Button variant="accent" size="md" disabled={submitting} onClick={publish}>{submitting ? 'Publishing…' : 'Publish listing'}</Button>}
          </div>
        </div>
      )}
    </div>
  )
}
