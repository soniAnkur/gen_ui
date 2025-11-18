'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface Template {
  id: string;
  name: string;
  type: string;
  description: string;
  code: string;
  placeholders: Array<{ key: string; type: string }>;
  createdAt: string;
  updatedAt: string;
}

export default function TemplateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [template, setTemplate] = useState<Template | null>(null);
  const [boundCode, setBoundCode] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [customQuery, setCustomQuery] = useState('');
  const [showBound, setShowBound] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchTemplate(params.id as string);
    }
  }, [params.id]);

  const fetchTemplate = async (id: string) => {
    try {
      const response = await fetch(`/api/templates/${id}`);
      const data = await response.json();
      setTemplate(data.template);

      // Also fetch with bound data
      const boundResponse = await fetch(`/api/templates/${id}?bind=true`);
      const boundData = await boundResponse.json();
      setBoundCode(boundData.boundCode);
    } catch (error) {
      console.error('Failed to fetch template:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUseTemplate = () => {
    if (!template) return;

    // For demo: navigate back to home with template selected
    sessionStorage.setItem('selectedTemplate', JSON.stringify(template));
    router.push('/');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Template not found
          </h2>
          <Link
            href="/templates"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Back to Templates
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-black">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/templates"
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline mb-2 inline-block"
          >
            ← Back to Templates
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                {template.name}
              </h1>
              <div className="flex items-center gap-3 mb-2">
                <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-sm rounded">
                  {template.type}
                </span>
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  Updated: {new Date(template.updatedAt).toLocaleDateString()}
                </span>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400">
                {template.description}
              </p>
            </div>
            <button
              onClick={handleUseTemplate}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Use Template
            </button>
          </div>
        </div>

        {/* Placeholders Info */}
        {template.placeholders.length > 0 && (
          <div className="mb-6 bg-yellow-50 dark:bg-yellow-950 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-yellow-900 dark:text-yellow-100 mb-3">
              Template Placeholders
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {template.placeholders.map((placeholder) => (
                <div
                  key={placeholder.key}
                  className="px-3 py-2 bg-white dark:bg-zinc-800 rounded text-sm"
                >
                  <code className="text-yellow-700 dark:text-yellow-300 font-mono">
                    {placeholder.key}
                  </code>
                  <span className="text-zinc-500 dark:text-zinc-400 text-xs ml-2">
                    ({placeholder.type})
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* View Toggle */}
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setShowBound(false)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              !showBound
                ? 'bg-blue-600 text-white'
                : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
            }`}
          >
            Template Code
          </button>
          <button
            onClick={() => setShowBound(true)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              showBound
                ? 'bg-blue-600 text-white'
                : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
            }`}
          >
            Preview with Data
          </button>
        </div>

        {/* Code Display */}
        <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              {showBound ? 'Component with Mock Data' : 'Template Code'}
            </h2>
            <button
              onClick={() => {
                navigator.clipboard.writeText(showBound ? boundCode : template.code);
                alert('Copied to clipboard!');
              }}
              className="px-4 py-2 text-sm bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 text-zinc-700 dark:text-zinc-300 rounded-lg transition-colors"
            >
              Copy Code
            </button>
          </div>
          <div className="bg-zinc-900 rounded-lg p-4 overflow-auto max-h-[600px]">
            <pre className="text-sm text-green-400 font-mono">
              <code>{showBound ? boundCode : template.code}</code>
            </pre>
          </div>
        </div>

        {/* Smart Reuse Example */}
        <div className="mt-8 bg-blue-50 dark:bg-blue-950 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-3">
            Smart Reuse
          </h3>
          <p className="text-sm text-blue-800 dark:text-blue-200 mb-4">
            Next time you query for "{template.type}", this template will be automatically suggested!
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={customQuery}
              onChange={(e) => setCustomQuery(e.target.value)}
              placeholder={`e.g., "Show ${template.type} for John Doe"`}
              className="flex-1 px-4 py-2 rounded-lg border border-blue-300 dark:border-blue-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-sm"
            />
            <button
              onClick={handleUseTemplate}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Generate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
