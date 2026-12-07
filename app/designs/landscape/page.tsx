import type { Metadata } from 'next'

import { LandscapeHome } from '@/components/site/landscape-home'

export const metadata: Metadata = {
  title: 'Living Landscape',
  alternates: { canonical: '/designs/landscape' },
  robots: { index: false, follow: true },
}

export default function Page() {
  return <LandscapeHome />
}
