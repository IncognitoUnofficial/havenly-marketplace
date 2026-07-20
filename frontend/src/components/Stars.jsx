import { Icon } from './Icon'

export function Stars({ value, size = 13 }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 'var(--text-body-s)', color: 'var(--text-primary)', fontWeight: 600 }}>
      <Icon name="star" size={size} fill="fill" color="var(--ochre-500)" />
      {value ?? 'New'}
    </span>
  )
}
