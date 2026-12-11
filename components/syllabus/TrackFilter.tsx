'use client'

import Chip from '../ui/Chip'

export interface FilterOption<T extends string> {
  value: T
  label: string
}

/**
 * A row of toggle chips that picks one value. Used for the track filter
 * (both / AI Engineer / FDE) and the level filter (all / core / advanced).
 */
export default function ChipFilter<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: FilterOption<T>[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex min-w-0 flex-wrap items-center gap-2">
      <span className="eyebrow mr-1">{label}</span>
      {options.map((o) => (
        <Chip key={o.value} pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.label}
        </Chip>
      ))}
    </div>
  )
}
