'use client'

import { usePathname } from 'next/navigation'
import headerNavLinks from '@/data/headerNavLinks'
import Link from './Link'

const isCurrentPath = (pathname: string, href: string) => {
  if (href === '/') return pathname === '/'
  if (href === '/about') return pathname === '/about'
  return pathname === href || pathname.startsWith(`${href}/`)
}

const HeaderNavLinks = () => {
  const pathname = usePathname()

  return (
    <>
      {headerNavLinks
        .filter((link) => link.href !== '/')
        .map((link) => {
          const isCurrent = isCurrentPath(pathname, link.href)
          return (
            <Link
              key={link.title}
              href={link.href}
              aria-current={isCurrent ? 'page' : undefined}
              className={`hidden font-medium transition-colors sm:block ${
                isCurrent
                  ? 'text-primary-500 dark:text-primary-400'
                  : 'text-gray-900 hover:text-primary-500 dark:text-gray-100 dark:hover:text-primary-400'
              }`}
            >
              {link.title}
            </Link>
          )
        })}
    </>
  )
}

export default HeaderNavLinks
