import { Mail, Github, Facebook, Youtube, Linkedin, Twitter } from './icons'

const components = {
  mail: Mail,
  github: Github,
  facebook: Facebook,
  youtube: Youtube,
  linkedin: Linkedin,
  twitter: Twitter,
}

const SIZE_CLASSES: Record<number, string> = {
  5: 'h-5 w-5',
  6: 'h-6 w-6',
  8: 'h-8 w-8',
}

type SocialIconProps = {
  kind: keyof typeof components
  href: string | undefined
  size?: 5 | 6 | 8
}

const SocialIcon = ({ kind, href, size = 8 }: SocialIconProps) => {
  if (!href || (kind === 'mail' && !/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(href))) {
    return null
  }

  const SocialSvg = components[kind]
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES[8]
  const isMail = kind === 'mail'

  return (
    <a
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded p-1.5 text-gray-700 transition hover:text-primary-500 dark:text-gray-200 dark:hover:text-primary-400 sm:min-h-0 sm:min-w-0"
      href={href}
      {...(isMail ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
    >
      <span className="sr-only">{kind}</span>
      <SocialSvg aria-hidden="true" className={`fill-current ${sizeClass}`} />
    </a>
  )
}

export default SocialIcon
