import siteMetadata from '@/data/siteMetadata'
import BrandLogo from './BrandLogo'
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
      <div className="min-w-0">
        <Link href="/" aria-label={siteMetadata.headerTitle} className="group block">
          <div className="flex items-center">
            <div className="mr-3 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-md shadow-primary-500/20 ring-1 ring-primary-500/40 transition-transform duration-200 group-hover:scale-105 dark:shadow-lg dark:shadow-primary-400/25 dark:ring-primary-300/60 sm:h-11 sm:w-11">
              <BrandLogo />
            </div>
            {typeof siteMetadata.headerTitle === 'string' ? (
              <div className="truncate font-display text-lg font-semibold sm:text-2xl">
                {siteMetadata.headerTitle}
              </div>
            ) : (
              siteMetadata.headerTitle
            )}
          </div>
        </Link>
      </div>
      <div className="flex shrink-0 items-center space-x-3 leading-5 sm:space-x-6">
        <HeaderNavLinks />
        <SearchButton />
        <ThemeSwitch />
        <MobileNav />
      </div>
    </header>
  )
}

export default Header
