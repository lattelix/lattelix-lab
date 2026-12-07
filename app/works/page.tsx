import Link from 'next/link'

import { RoutePage } from '@/components/site/route-page'
import { LANDSCAPE_URL } from '@/content/home-styles'
import { projects, site } from '@/content/site'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  description: `Selected work and engineering projects by ${site.name}.`,
  path: '/works',
  title: 'Works',
})

export default function WorksPage() {
  return (
    <RoutePage
      description="Case-study ready project surfaces. Real details can be expanded here as the portfolio matures."
      eyebrow="Portfolio"
      title="Works"
    >
      <section className="route-section route-grid">
        {projects.map((project) => (
          <Link className="work-card route-card" href={project.href} key={project.slug}>
            <span>{project.status}</span>
            <h2>{project.name}</h2>
            <p>{project.description}</p>
            <strong>{project.result}</strong>
            <div>
              {project.stack.map((item) => (
                <small key={item}>{item}</small>
              ))}
            </div>
          </Link>
        ))}
        <Link className="work-card route-card" href={LANDSCAPE_URL}>
          <span>Website · Version 1</span>
          <h2>Living Landscape</h2>
          <p>The first Lattelix Lab homepage, with an interactive landscape, live GitHub activity and navigation to work, tools and experiments.</p>
          <strong>Open the original homepage →</strong>
        </Link>
      </section>
    </RoutePage>
  )
}
