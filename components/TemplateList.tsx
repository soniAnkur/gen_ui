'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Template {
  id: string;
  name: string;
  type: string;
  description: string;
  updatedAt: string;
}

interface TemplateListProps {
  limit?: number;
}

export default function TemplateList({ limit }: TemplateListProps) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await fetch('/api/templates');
      const data = await response.json();
      const templatesData = limit ? data.templates.slice(0, limit) : data.templates;
      setTemplates(templatesData);
    } catch (error) {
      console.error('Failed to fetch templates:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (templates.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          No templates saved yet.
        </p>
        <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
          Generate and save your first component!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {templates.map((template) => (
        <Link
          key={template.id}
          href={`/templates/${template.id}`}
          className="block p-3 bg-zinc-50 dark:bg-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-600 rounded-lg transition-colors"
        >
          <h3 className="font-medium text-sm text-zinc-900 dark:text-zinc-50 mb-1">
            {template.name}
          </h3>
          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="px-2 py-0.5 bg-zinc-200 dark:bg-zinc-600 rounded">
              {template.type}
            </span>
            <span>
              {new Date(template.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
