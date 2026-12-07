import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowRight, ArrowUpRight, Gamepad2, NotebookText, Wrench } from 'lucide-react'

import { LandscapeHome } from '@/components/site/landscape-home'
import { HOME_STYLE_COOKIE, LANDSCAPE_STYLE } from '@/content/home-styles'
import { projects, site, socials } from '@/content/site'
import './home.css'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  title: { absolute: site.title },
}

const labLinks = [
  { href: '/tools', label: 'Tools', description: 'QR codes, images, files and developer utilities.', icon: Wrench },
  { href: '/posts', label: 'Writing', description: 'Notes on interfaces and personal infrastructure.', icon: NotebookText },
  { href: '/games', label: 'Games', description: 'Play small experiments built for the browser.', icon: Gamepad2 },
]

const selectedWork = projects.filter(({ slug }) => slug !== 'personal-hub')

export default async function Page() {
  const preference = (await cookies()).get(HOME_STYLE_COOKIE)?.value

  if (preference === LANDSCAPE_STYLE) {
    return <LandscapeHome />
  }

  return (
    <main className="lab-home">
      <section className="lab-hero" aria-labelledby="lab-title">
        <div className="lab-hero__art">
          <Image
            alt=""
            fill
            preload
            sizes="(max-width: 720px) 100vw, (max-width: 1260px) 54vw, 680px"
            src="/images/lab-glass-ridges.webp"
          />
        </div>
        <div className="lab-hero__copy">
          <p className="lab-kicker">{site.ownerName} · Software engineer</p>
          <h1 id="lab-title">I build things<br />for the web.</h1>
          <p className="lab-hero__lead">
            Product interfaces, data tools and experiments. Designed and built end to end.
          </p>
          <div className="lab-actions">
            <Link className="lab-button lab-button--primary" href="#selected-work">
              Explore my work <ArrowDown aria-hidden="true" size={17} />
            </Link>
            <Link className="lab-button lab-button--quiet" href="/cv">
              View résumé <ArrowUpRight aria-hidden="true" size={17} />
            </Link>
          </div>
        </div>
      </section>

      <section className="lab-section" id="selected-work" aria-labelledby="work-title">
        <div className="lab-section__heading">
          <h2 id="work-title">Selected work</h2>
          <Link className="lab-text-link" href="/works">All projects <ArrowRight aria-hidden="true" size={17} /></Link>
        </div>
        <div className="lab-work-grid">
          {selectedWork.map((project) => (
            <article className="lab-case" key={project.slug}>
              <Link className="lab-case__link" href={project.href}>
                <span className="lab-case__type">{project.type}</span>
                <span className="lab-case__arrow"><ArrowUpRight aria-hidden="true" size={21} /></span>
                <h3>{project.name}</h3>
                <p>{project.description}</p>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="lab-section" aria-labelledby="explore-title">
        <div className="lab-section__heading"><h2 id="explore-title">Around the lab</h2></div>
        <div className="lab-directory">
          {labLinks.map(({ href, label, description, icon: Icon }) => (
            <Link className="lab-directory__link" href={href} key={href}>
              <Icon aria-hidden="true" size={23} strokeWidth={1.6} />
              <span><strong>{label}</strong><span>{description}</span></span>
              <ArrowRight aria-hidden="true" size={18} />
            </Link>
          ))}
        </div>
      </section>

      <footer className="lab-contact">
        <div>
          <h2>Get in touch</h2>
          <a className="lab-text-link" href={`mailto:${site.email}`}>{site.email}</a>
        </div>
        <div className="lab-contact__links">
          {socials.map(({ href, label }) => (
            <a className="lab-text-link" href={href} key={href}>{label} <ArrowUpRight aria-hidden="true" size={15} /></a>
          ))}
          <Link className="lab-text-link" href="/designs">Design Lab <ArrowRight aria-hidden="true" size={15} /></Link>
        </div>
      </footer>
    </main>
  )
}
