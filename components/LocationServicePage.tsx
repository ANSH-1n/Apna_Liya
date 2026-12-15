import Link from 'next/link';
import Footer from '@/components/Footer';
import SeoBreadcrumbs from '@/components/SeoBreadcrumbs';
import { breadcrumbs } from '@/lib/schema';

export type LocationServiceContent = {
  city: string;
  region: string;
  intro: string;
  localContextTitle: string;
  localContext: string;
  planningPoints: string[];
  localServiceFocus: string;
  relatedAreas: string[];
};

const services = [
  {
    title: 'Social media marketing',
    copy: 'Content planning, social media management, creative production and channel support shaped around your audience and capacity.',
    href: '/services/digital-marketing',
  },
  {
    title: 'Website design and development',
    copy: 'Responsive business websites and landing pages with clear information, useful enquiry paths and a solid technical foundation.',
    href: '/services/web-development',
  },
  {
    title: 'Video editing and content creation',
    copy: 'Short-form video edits and campaign content made from your footage, product details and brand direction.',
    href: '/showcase/video-editing',
  },
  {
    title: 'Digital advertising',
    copy: 'Meta and Google campaign creative, audience and message planning, and landing page alignment. Ad spend is separate.',
    href: '/services/digital-marketing',
  },
  {
    title: 'SEO and Google Business Profile',
    copy: 'Search-friendly site structure, locally relevant content and Google Business Profile optimisation for eligible businesses.',
    href: '/services/digital-marketing',
  },
  {
    title: 'Mobile apps and custom software',
    copy: 'Product and operations tools planned to fit your users, workflows and the first useful release.',
    href: '/services/mobile-development',
    secondaryHref: '/services/custom-software-development',
    secondaryLabel: 'Explore custom software development',
  },
];

export default function LocationServicePage({ content }: { content: LocationServiceContent }) {
  const { city, region } = content;
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: 'Service Locations', path: '/services/locations' },
    { name: city, path: `/services/best-software-agency-${city.toLowerCase()}` },
  ];
  const schema = breadcrumbs(crumbs);

  return (
    <>
      <main className="min-h-screen overflow-hidden bg-[#05070d] text-white">
        <section className="relative isolate px-4 pb-16 pt-24 sm:px-6 lg:px-8 lg:pt-28">
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:56px_56px]" />
          <div className="absolute inset-x-0 top-0 -z-10 h-96 bg-[radial-gradient(ellipse_at_top,rgba(34,211,238,0.2),transparent_58%)]" />
          <div className="mx-auto max-w-6xl">
            <SeoBreadcrumbs items={crumbs} />
            <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_.85fr]">
              <div>
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">Digital growth and technology · {region}</p>
                <h1 className="text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">Digital growth services for businesses in {city}</h1>
                <p className="mt-6 max-w-3xl text-base leading-8 text-slate-300 sm:text-lg">{content.intro}</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link href="/contact" className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-100">Discuss a project in {city}</Link>
                  <Link href="/services/locations" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:border-cyan-300/60">View all service locations</Link>
                </div>
                <p className="mt-5 text-sm leading-6 text-slate-400">We have completed social media marketing and website development projects for clients in {city}. Our team works remotely; SniperCoders does not claim a local office in {city}.</p>
              </div>
              <aside className="rounded-3xl border border-cyan-300/20 bg-white/[0.04] p-6 sm:p-8">
                <p className="text-sm font-semibold text-cyan-200">A practical starting point</p>
                <p className="mt-3 text-lg leading-8 text-white">Connect the way people discover your business with the information and content they need before they contact you.</p>
                <ul className="mt-6 space-y-3 text-sm leading-6 text-slate-300">
                  {content.planningPoints.map((point) => <li key={point} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />{point}</li>)}
                </ul>
              </aside>
            </div>
          </div>
        </section>

        <section className="border-y border-white/10 bg-white/[0.025] px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[.8fr_1.2fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">Local context</p>
              <h2 className="mt-4 text-3xl font-semibold leading-tight">{content.localContextTitle}</h2>
            </div>
            <div>
              <p className="leading-8 text-slate-300">{content.localContext}</p>
              <p className="mt-5 leading-8 text-slate-300">{content.localServiceFocus}</p>
            </div>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">Ways we can help</p>
              <h2 className="mt-4 text-3xl font-semibold leading-tight sm:text-4xl">One team for your content, marketing and technology</h2>
              <p className="mt-4 leading-7 text-slate-300">Choose a focused service or combine work around a clear business goal. Scope, timelines and deliverables are agreed before a project begins.</p>
            </div>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <article key={service.title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                  <h3 className="text-lg font-semibold text-white">{service.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{service.copy}</p>
                  <Link href={service.href} className="mt-5 inline-flex text-sm font-semibold text-cyan-200 hover:text-white">Explore service <span aria-hidden="true" className="ml-2">→</span></Link>
                  {service.secondaryHref && service.secondaryLabel && <Link href={service.secondaryHref} className="mt-3 inline-flex text-sm font-semibold text-cyan-200 hover:text-white">{service.secondaryLabel}</Link>}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white/[0.025] px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2">
            <div>
              <h2 className="text-2xl font-semibold">How we work with {city} businesses</h2>
              <ol className="mt-6 space-y-5">
                <li><span className="font-semibold text-cyan-200">01 · Understand</span><p className="mt-1 leading-7 text-slate-300">We discuss your audience, current marketing, website and the next outcome you need.</p></li>
                <li><span className="font-semibold text-cyan-200">02 · Set the scope</span><p className="mt-1 leading-7 text-slate-300">We recommend a suitable mix of services, agree on deliverables and confirm the project plan.</p></li>
                <li><span className="font-semibold text-cyan-200">03 · Create and improve</span><p className="mt-1 leading-7 text-slate-300">We deliver the agreed work remotely, review it with you and plan next steps from feedback.</p></li>
              </ol>
            </div>
            <div>
              <h2 className="text-2xl font-semibold">Areas and nearby markets</h2>
              <p className="mt-4 leading-7 text-slate-300">We work remotely with businesses in {content.relatedAreas.join(', ')} and elsewhere across {region}. If your town is not listed, contact us to discuss the project.</p>
              <Link href="/contact" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full border border-cyan-300/40 px-5 py-2.5 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/10">Ask about your location</Link>
            </div>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl rounded-[2rem] border border-cyan-300/20 bg-[linear-gradient(135deg,rgba(14,165,233,0.2),rgba(15,23,42,0.96)_48%,rgba(236,72,153,0.12))] p-8 sm:p-12">
            <h2 className="max-w-3xl text-3xl font-semibold leading-tight sm:text-4xl">Planning your next digital project in {city}?</h2>
            <p className="mt-4 max-w-2xl leading-7 text-slate-200">Tell us what you are building, who it needs to reach and what is already in place. We will discuss a practical scope for your team.</p>
            <Link href="/contact" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-100">Start a conversation</Link>
          </div>
        </section>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <Footer />
    </>
  );
}
