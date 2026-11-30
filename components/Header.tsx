import siteMetadata from '@/data/siteMetadata'
import Image from './Image'
import Link from './Link'
import HeaderNavLinks from './HeaderNavLinks'
import MobileNav from './MobileNav'
import ThemeSwitch from './ThemeSwitch'
import SearchButton from './SearchButton'

const Header = () => {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between py-3 sm:py-4 print:hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 border-b border-gray-200/70 bg-[#faf9f6]/90 backdrop-blur dark:border-gray-800/70 dark:bg-[#0d1117]/90"
      />
      <div>
        <Link href="/" aria-label={siteMetadata.headerTitle}>
          <div className="flex items-center justify-between">
            <div className="mr-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100/80 p-0.5 ring-1 ring-gray-200/80 dark:bg-gray-100 dark:ring-gray-700/60 sm:h-12 sm:w-12">
              <Image
                src={siteMetadata.siteLogo}
                alt={`${siteMetadata.headerTitle} logo`}
                width={48}
                height={48}
                priority
                className="h-full w-full object-contain"
              />
            </div>
            {typeof siteMetadata.headerTitle === 'string' ? (
              <div className="font-display text-lg font-semibold sm:text-2xl">
                {siteMetadata.headerTitle}
              </div>
            ) : (
              siteMetadata.headerTitle
            )}
          </div>
        </Link>
      </div>
      <div className="flex items-center space-x-4 leading-5 sm:space-x-6">
        <HeaderNavLinks />
        <SearchButton />
        <ThemeSwitch />
        <MobileNav />
      </div>
    </header>
  )
}

export default Header
