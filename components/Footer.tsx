import Link from './Link'
import siteMetadata from '@/data/siteMetadata'
import SocialIcon from '@/components/social-icons'

export default function Footer() {
  return (
    <footer className="site-footer pb-14 sm:pb-0 print:hidden">
      <div className="mb-8 mt-16 flex flex-col items-center">
        <nav
          aria-label="Footer navigation"
          className="mb-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-medium text-gray-600 dark:text-gray-400"
        >
          <Link href="/blog" className="hover:text-primary-500 dark:hover:text-primary-400">
            Blog
          </Link>
          <Link href="/interactives" className="hover:text-primary-500 dark:hover:text-primary-400">
            Interactives
          </Link>
          <Link href="/tags" className="hover:text-primary-500 dark:hover:text-primary-400">
            Tags
          </Link>
          <Link href="/about" className="hover:text-primary-500 dark:hover:text-primary-400">
            About
          </Link>
        </nav>
        <div className="mb-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-2">
          <SocialIcon kind="mail" href={`mailto:${siteMetadata.email}`} size={6} />
          <SocialIcon kind="github" href={siteMetadata.github} size={6} />
          <SocialIcon kind="linkedin" href={siteMetadata.linkedin} size={6} />
          <Link
            href="/feed.xml"
            className="inline-flex min-h-[44px] items-center rounded px-2.5 py-1 text-sm font-medium text-gray-700 hover:text-primary-500 dark:text-gray-200 dark:hover:text-primary-400 sm:min-h-0 sm:px-2"
          >
            RSS
          </Link>
        </div>
        <div className="mb-2 flex flex-wrap justify-center gap-x-2 text-sm text-gray-600 dark:text-gray-400">
          <div>{siteMetadata.author}</div>
          <div>{` • `}</div>
          <div>{`© ${new Date().getFullYear()}`}</div>
          <div>{` • `}</div>
          <Link href="/">{siteMetadata.title}</Link>
        </div>
      </div>
    </footer>
  )
}
