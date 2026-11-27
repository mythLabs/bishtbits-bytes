export default function BlogPostLoading() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse space-y-8 py-10 xl:max-w-5xl">
      <div className="space-y-3 text-center">
        <div className="mx-auto h-4 w-44 rounded bg-gray-200 dark:bg-gray-800" />
        <div className="mx-auto h-9 w-3/4 rounded bg-gray-200 dark:bg-gray-800" />
      </div>
      <div className="space-y-4 pt-6">
        <div className="h-4 w-full rounded bg-gray-200 dark:bg-gray-800" />
        <div className="h-4 w-11/12 rounded bg-gray-200 dark:bg-gray-800" />
        <div className="h-4 w-4/5 rounded bg-gray-200 dark:bg-gray-800" />
        <div className="h-40 w-full rounded-lg bg-gray-200 dark:bg-gray-800" />
      </div>
    </div>
  )
}
