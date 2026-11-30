import { Author, authors } from '#site/content'
import MDXContent from '@/components/MDXContent'
import AuthorLayout from '@/layouts/AuthorLayout'
import { coreContent } from '@/lib/content'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({
  title: 'About',
  description:
    'About Amit Bisht — software engineer since 2016, writing about Kubernetes, networking, Linux, Terraform, and system architecture.',
  canonical: '/about',
})

export default function Page() {
  const author = authors.find((p) => p.slug === 'default') as Author
  const mainContent = coreContent(author)

  return (
    <>
      <AuthorLayout content={mainContent}>
        <MDXContent code={author.body} />
      </AuthorLayout>
    </>
  )
}
