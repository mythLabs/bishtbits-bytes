import siteMetadata from '@/data/siteMetadata'
import BrandLogo from './BrandLogo'
import Link from './Link'
import HeaderNavLinks from './HeaderNavLinks'
import MobileNav from './MobileNav'
import ThemeSwitch from './ThemeSwitch'
import SearchButton from './SearchButton'

const Header = () => {
  return (
    <header className="site-header sticky top-0 z-30 flex items-center justify-between py-3 sm:py-4 print:hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 border-b border-gray-200/80 bg-[#faf9f6]/[0.98] backdrop-blur dark:border-gray-800/80 dark:bg-[#141210]/[0.98]"
      />
      <div className="min-w-0">
        <Link href="/" aria-label={siteMetadata.headerTitle} className="group block">
          <div className="flex items-center">
            <div className="mr-2 flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 transition-colors duration-200 group-hover:border-primary-500/50 dark:border-gray-800 dark:group-hover:border-primary-400/50 sm:mr-3 sm:h-11 sm:w-11">
              <BrandLogo />
            </div>
            {typeof siteMetadata.headerTitle === 'string' ? (
              <div className="truncate font-display text-base font-semibold sm:text-2xl">
                {siteMetadata.headerTitle}
              </div>
            ) : (
              siteMetadata.headerTitle
            )}
          </div>
        </Link>
      </div>
      <div className="flex shrink-0 items-center space-x-0.5 leading-5 sm:space-x-6">
        <HeaderNavLinks />
        <SearchButton />
        <ThemeSwitch />
        <MobileNav />
      </div>
    </header>
  )
}

export default Header
