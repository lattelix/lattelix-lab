'use client'

import { ChevronDown, PanelsTopLeft } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useSyncExternalStore } from 'react'

import {
  GLASS_STYLE,
  HOME_STYLE_COOKIE,
  LANDSCAPE_STYLE,
  LANDSCAPE_URL,
  homeStyles,
} from '@/content/home-styles'

const subscribe = () => () => undefined

function readPreference() {
  return document.cookie.split('; ').includes(`${HOME_STYLE_COOKIE}=${LANDSCAPE_STYLE}`)
    ? LANDSCAPE_STYLE
    : GLASS_STYLE
}

export function StyleSelect() {
  const pathname = usePathname()
  const preference = useSyncExternalStore(subscribe, readPreference, () => null)
  const value = pathname === LANDSCAPE_URL ? LANDSCAPE_STYLE : preference

  return (
    <label className="style-select" title="Home style">
      <PanelsTopLeft aria-hidden="true" size={17} strokeWidth={1.8} />
      <span className="style-select__name">{homeStyles.find((style) => style.value === value)?.label ?? 'Style'}</span>
      <ChevronDown aria-hidden="true" className="style-select__chevron" size={13} />
      <select
        aria-label="Home style"
        disabled={value === null}
        onChange={(event) => {
          const value = event.currentTarget.value === LANDSCAPE_STYLE ? LANDSCAPE_STYLE : GLASS_STYLE
          const secure = window.location.protocol === 'https:' ? '; Secure' : ''
          document.cookie = `${HOME_STYLE_COOKIE}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`
          window.location.assign('/')
        }}
        value={value ?? ''}
      >
        <option disabled hidden value="">Home style</option>
        {homeStyles.map((style) => (
          <option key={style.value} value={style.value}>{style.label}</option>
        ))}
      </select>
    </label>
  )
}
