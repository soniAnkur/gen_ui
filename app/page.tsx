import Link from 'next/link';
import GenerateForm from '@/components/GenerateForm';
import TemplateList from '@/components/TemplateList';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-black">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <header className="mb-12">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Generative UI Studio
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            Create, customize, and reuse UI components powered by V0
          </p>
        </header>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Generation Form */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
                Generate New Component
              </h2>
              <GenerateForm />
            </div>
          </div>

          {/* Saved Templates Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                  Saved Templates
                </h2>
                <Link
                  href="/templates"
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View All
                </Link>
              </div>
              <TemplateList limit={5} />
            </div>
          </div>
        </div>

        {/* Quick Guide */}
        <div className="mt-12 bg-blue-50 dark:bg-blue-950 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-3">
            How it works
          </h3>
          <ol className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
            <li className="flex items-start">
              <span className="font-semibold mr-2">1.</span>
              <span>Describe your component (e.g., "employee card with performance history")</span>
            </li>
            <li className="flex items-start">
              <span className="font-semibold mr-2">2.</span>
              <span>Choose from 4 AI-generated templates</span>
            </li>
            <li className="flex items-start">
              <span className="font-semibold mr-2">3.</span>
              <span>Fine-tune components with inline editing</span>
            </li>
            <li className="flex items-start">
              <span className="font-semibold mr-2">4.</span>
              <span>Save and reuse templates with dynamic data</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
