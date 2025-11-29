import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h1 className="text-4xl font-bold tracking-tight text-indigo-600 text-center">
          Smart Task Evaluator
        </h1>
        <p className="mt-2 text-center text-lg text-gray-600">
          AI-powered code evaluation and feedback.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link
            href="/login"
            className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Get Started
          </Link>
          <Link
            href="/dashboard"
            className="text-sm font-semibold leading-6 text-gray-900 flex items-center"
          >
            Go to Dashboard <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
