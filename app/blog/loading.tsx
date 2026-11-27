export default function BlogListLoading() {
  return (
    <div className="animate-pulse space-y-6 py-8">
      <div className="h-9 w-40 rounded bg-gray-200 dark:bg-gray-800" />
      <div className="space-y-6">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="space-y-3 border-b border-gray-200 pb-6 dark:border-gray-800">
            <div className="h-4 w-32 rounded bg-gray-200 dark:bg-gray-800" />
            <div className="h-7 w-2/3 rounded bg-gray-200 dark:bg-gray-800" />
            <div className="h-4 w-full rounded bg-gray-200 dark:bg-gray-800" />
          </div>
        ))}
      </div>
    </div>
  )
}
