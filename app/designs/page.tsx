import Link from 'next/link'

import { RoutePage } from '@/components/site/route-page'
import { LANDSCAPE_URL } from '@/content/home-styles'
import { designVariants, site } from '@/content/site'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  description: `Alternative design directions for ${site.name}.`,
  noIndex: true,
  path: '/designs',
  title: 'Design Lab',
})

export default function DesignsPage() {
  return (
    <RoutePage
      description="A noindex lab for testing visual systems without replacing the live identity too early."
      eyebrow="Design lab"
      title="Alternative designs"
    >
      <section className="route-section route-grid">
        <Link className="route-card" href={LANDSCAPE_URL}>
          <h2>Living Landscape</h2>
          <p>Explore the original landscape with its interactive terrain and live project signals.</p>
        </Link>
        {designVariants.map((variant) => (
          <Link className="route-card" href={variant.href} key={variant.slug}>
            <span>{variant.tone}</span>
            <h2>{variant.title}</h2>
            <p>{variant.description}</p>
          </Link>
        ))}
      </section>
    </RoutePage>
  )
}
