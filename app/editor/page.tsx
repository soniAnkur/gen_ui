'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface EditorData {
  chatId: string;
  prompt: string;
  code: string;
  variantId: string;
}

export default function EditorPage() {
  const [data, setData] = useState<EditorData | null>(null);
  const [currentCode, setCurrentCode] = useState('');
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const router = useRouter();

  useEffect(() => {
    const stored = sessionStorage.getItem('editorData');
    if (stored) {
      const parsed = JSON.parse(stored);
      setData(parsed);
      setCurrentCode(parsed.code);
      // Get preview URL from the generation data
      const generationData = sessionStorage.getItem('generationResult');
      if (generationData) {
        const genData = JSON.parse(generationData);
        const variant = genData.variants.find((v: any) => v.id === parsed.variantId);
        if (variant?.preview) {
          setPreviewUrl(variant.preview);
        }
      }
    } else {
      router.push('/');
    }
  }, [router]);

  const handleEdit = async () => {
    if (!editPrompt.trim() || !data) return;

    setIsEditing(true);

    try {
      const response = await fetch('/api/edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: data.chatId,
          componentCode: currentCode,
          editPrompt,
        }),
      });

      if (!response.ok) throw new Error('Failed to edit component');

      const result = await response.json();
      setCurrentCode(result.updatedCode);
      setEditPrompt('');
      setShowEditModal(false);
    } catch (error) {
      console.error('Error editing component:', error);
      alert('Failed to edit component');
    } finally {
      setIsEditing(false);
    }
  };

  const handleSaveTemplate = async () => {
    if (!data) return;

    try {
      const type = data.prompt.toLowerCase().includes('employee')
        ? 'employee-card'
        : data.prompt.toLowerCase().includes('flight')
        ? 'flight-details'
        : 'generic-component';

      const response = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.prompt.substring(0, 50),
          type,
          description: data.prompt,
          code: currentCode,
          chatId: data.chatId,
        }),
      });

      if (!response.ok) throw new Error('Failed to save template');

      router.push('/templates');
    } catch (error) {
      console.error('Error saving template:', error);
      alert('Failed to save template');
    }
  };

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-black">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/generate"
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline mb-2 inline-block"
          >
            ← Back to Variants
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                Component Editor
              </h1>
              <p className="text-zinc-600 dark:text-zinc-400">
                Click elements to edit or use the prompt below
              </p>
            </div>
            <button
              onClick={handleSaveTemplate}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
            >
              Save Template
            </button>
          </div>
        </div>

        {/* Main Editor Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Preview Panel */}
          <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4 flex items-center justify-between">
              <span>Live Preview</span>
              <button
                onClick={() => setViewMode(viewMode === 'preview' ? 'code' : 'preview')}
                className="text-sm px-3 py-1.5 bg-zinc-100 dark:bg-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-600 rounded-lg transition-colors"
              >
                {viewMode === 'preview' ? 'View Code' : 'View Preview'}
              </button>
            </h2>
            <div className="border-2 border-zinc-300 dark:border-zinc-700 rounded-lg overflow-hidden min-h-[400px] relative bg-gradient-to-br from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-800">
              {viewMode === 'preview' ? (
                previewUrl ? (
                  <iframe
                    src={previewUrl}
                    className="w-full h-[400px] border-0"
                    title="Component preview"
                    sandbox="allow-scripts allow-same-origin"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-[400px] p-6">
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">
                      Preview not available for edited components
                    </p>
                    <p className="text-xs text-zinc-400 dark:text-zinc-500">
                      Switch to Code view to see the component code
                    </p>
                  </div>
                )
              ) : (
                <div className="bg-zinc-50 dark:bg-zinc-900 rounded p-4 overflow-auto h-[400px]">
                  <pre className="text-xs text-zinc-700 dark:text-zinc-300">
                    <code>{currentCode}</code>
                  </pre>
                </div>
              )}
              <button
                onClick={() => setShowEditModal(true)}
                className="absolute bottom-4 right-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Edit Component
              </button>
            </div>
          </div>

          {/* Code Panel */}
          <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
              Code
            </h2>
            <div className="bg-zinc-900 rounded-lg p-4 overflow-auto max-h-[500px]">
              <pre className="text-xs text-green-400 font-mono">
                <code>{currentCode}</code>
              </pre>
            </div>
          </div>
        </div>

        {/* Edit Modal */}
        {showEditModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-xl max-w-2xl w-full p-6">
              <h3 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
                Edit Component
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
                Describe the changes you want to make:
              </p>
              <textarea
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                placeholder="e.g., Make the title larger and change the background color to blue"
                className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={4}
                disabled={isEditing}
              />
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setEditPrompt('');
                  }}
                  disabled={isEditing}
                  className="px-6 py-2 border border-zinc-300 dark:border-zinc-600 text-zinc-700 dark:text-zinc-300 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleEdit}
                  disabled={isEditing || !editPrompt.trim()}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-400 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  {isEditing ? (
                    <>
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Applying...
                    </>
                  ) : (
                    'Apply Changes'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Quick Edit Prompts */}
        <div className="mt-6 bg-blue-50 dark:bg-blue-950 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-3">
            Quick edits
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              'Make the title larger',
              'Change colors to blue theme',
              'Add more spacing between elements',
              'Make text more readable',
              'Add rounded corners',
              'Increase padding',
            ].map((prompt) => (
              <button
                key={prompt}
                onClick={() => {
                  setEditPrompt(prompt);
                  setShowEditModal(true);
                }}
                className="px-4 py-2 bg-white dark:bg-zinc-800 hover:bg-blue-100 dark:hover:bg-zinc-700 text-sm text-zinc-700 dark:text-zinc-300 rounded-lg transition-colors text-left"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
