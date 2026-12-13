import Link from 'next/link'

type RelatedServiceLink = {
  href: string
  label: string
}

export default function RelatedServiceLinks({
  heading = 'Explore related services',
  links,
}: {
  heading?: string
  links: RelatedServiceLink[]
}) {
  if (links.length === 0) return null

  return (
    <section aria-label={heading} className="border-y border-white/10 bg-white/[0.03] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold">{heading}</h2>
        <ul className="flex flex-wrap gap-x-5 gap-y-3 text-sm">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="font-medium text-cyan-200 underline decoration-cyan-200/30 underline-offset-4 hover:text-white">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
