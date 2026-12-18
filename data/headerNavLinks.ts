export interface HeaderNavLink {
  href: string
  title: string
}

const headerNavLinks: HeaderNavLink[] = [
  { href: '/', title: 'Home' },
  { href: '/blog', title: 'Blog' },
  { href: '/interactives', title: 'Interactives' },
  { href: '/about', title: 'About' },
]

export default headerNavLinks
