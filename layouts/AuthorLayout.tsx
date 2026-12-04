import { ReactNode } from 'react'
import type { Author } from '#site/content'
import SocialIcon from '@/components/social-icons'
import Image from '@/components/Image'

interface Props {
  children: ReactNode
  content: Omit<Author, 'body'>
}

export default function AuthorLayout({ children, content }: Props) {
  const { name, avatar, occupation, company, email, twitter, linkedin, github } = content

  return (
    <>
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        <div className="space-y-2 pb-8 pt-6 md:space-y-5">
          <h1 className="font-display text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-5xl md:leading-[1.15]">
            About
          </h1>
        </div>
        <div className="items-start space-y-2 xl:grid xl:grid-cols-3 xl:gap-x-8 xl:space-y-0">
          <div className="flex flex-col items-center space-x-2 pt-8">
            {avatar && (
              <Image
                src={avatar}
                alt={name}
                width={192}
                height={192}
                priority
                className="h-48 w-48 rounded-full object-cover ring-2 ring-amber-500/20 dark:ring-amber-400/20"
              />
            )}
            <h3 className="pb-2 pt-4 font-display text-2xl font-bold leading-8 tracking-tight">
              {name}
            </h3>
            <div className="text-gray-600 dark:text-gray-400">{occupation}</div>
            <div className="text-gray-600 dark:text-gray-400">{company}</div>
            <div className="flex space-x-3 pt-6">
              <SocialIcon kind="mail" href={`mailto:${email}`} />
              <SocialIcon kind="github" href={github} />
              <SocialIcon kind="linkedin" href={linkedin} />
              <SocialIcon kind="twitter" href={twitter} />
            </div>
          </div>
          <div className="prose max-w-none pb-8 pt-6 text-base leading-[1.7] dark:prose-invert md:pt-8 md:text-[1.09375rem] md:leading-[1.75] xl:col-span-2 [&>p]:max-w-[68ch] [&>ul]:max-w-[68ch]">
            {children}
          </div>
        </div>
      </div>
    </>
  )
}
