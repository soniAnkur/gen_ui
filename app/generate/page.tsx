'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Variant {
  id: string;
  code: string;
  preview?: string;
}

interface GenerationData {
  prompt: string;
  chatId: string;
  variants: Variant[];
}

export default function GeneratePage() {
  const [data, setData] = useState<GenerationData | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showFineTuneModal, setShowFineTuneModal] = useState(false);
  const [fineTunePrompt, setFineTunePrompt] = useState('');
  const [isFineTuning, setIsFineTuning] = useState(false);
  const [editingVariantId, setEditingVariantId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Load generation data from sessionStorage
    const stored = sessionStorage.getItem('generationResult');
    if (stored) {
      const parsed = JSON.parse(stored);
      // Use the actual V0 variants from the API response
      setData(parsed);
    } else {
      // No data, redirect to home
      router.push('/');
    }
  }, [router]);

  const handleSelectVariant = (variant: Variant) => {
    setSelectedVariant(variant);
  };

  const handleEditVariant = () => {
    if (selectedVariant && data) {
      // Store selected variant in sessionStorage and navigate to editor
      sessionStorage.setItem('editorData', JSON.stringify({
        chatId: data.chatId,
        prompt: data.prompt,
        code: selectedVariant.code,
        variantId: selectedVariant.id,
      }));
      router.push('/editor');
    }
  };

  const handleFineTuneVariant = (variantId: string) => {
    setEditingVariantId(variantId);
    setShowFineTuneModal(true);
  };

  const handleApplyFineTune = async () => {
    if (!fineTunePrompt.trim() || !editingVariantId || !data) return;

    setIsFineTuning(true);

    try {
      const variant = data.variants.find(v => v.id === editingVariantId);
      if (!variant) return;

      const response = await fetch('/api/edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: data.chatId,
          componentCode: variant.code,
          editPrompt: fineTunePrompt,
        }),
      });

      if (!response.ok) throw new Error('Failed to fine-tune component');

      const result = await response.json();

      // Update the specific variant with new code
      const updatedVariants = data.variants.map(v =>
        v.id === editingVariantId
          ? { ...v, code: result.updatedCode, preview: undefined } // Remove preview for edited variants
          : v
      );

      setData({
        ...data,
        variants: updatedVariants,
      });

      // Update sessionStorage
      sessionStorage.setItem('generationResult', JSON.stringify({
        ...data,
        variants: updatedVariants,
      }));

      setFineTunePrompt('');
      setShowFineTuneModal(false);
      setEditingVariantId(null);
    } catch (error) {
      console.error('Error fine-tuning variant:', error);
      alert('Failed to fine-tune component');
    } finally {
      setIsFineTuning(false);
    }
  };

  const handleSaveIndividualVariant = async (variant: Variant) => {
    if (!data) return;

    try {
      const type = extractTypeFromPrompt(data.prompt);

      const response = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${data.prompt.substring(0, 50)} - ${variant.id}`,
          type,
          description: data.prompt,
          code: variant.code,
          chatId: data.chatId,
        }),
      });

      if (!response.ok) throw new Error('Failed to save template');

      alert('Template saved successfully!');
    } catch (error) {
      console.error('Error saving template:', error);
      alert('Failed to save template');
    }
  };

  const handleSaveTemplate = async () => {
    if (!selectedVariant || !data) return;

    setIsSaving(true);

    try {
      // Extract type from prompt (simple heuristic)
      const type = extractTypeFromPrompt(data.prompt);

      const response = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.prompt.substring(0, 50),
          type,
          description: data.prompt,
          code: selectedVariant.code,
          chatId: data.chatId,
        }),
      });

      if (!response.ok) throw new Error('Failed to save template');

      setSaveSuccess(true);
      setTimeout(() => {
        router.push('/templates');
      }, 1500);
    } catch (error) {
      console.error('Error saving template:', error);
      alert('Failed to save template');
    } finally {
      setIsSaving(false);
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
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-black flex flex-col">
      {/* Header */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-6 py-4">
        <Link
          href="/"
          className="text-sm text-blue-600 dark:text-blue-400 hover:underline mb-2 inline-block"
        >
          ← Back to Home
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Generated Components
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              {data.prompt}
            </p>
          </div>
          {selectedVariant && (
            <div className="flex gap-3">
              <button
                onClick={handleEditVariant}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Fine-tune Component
              </button>
              <button
                onClick={handleSaveTemplate}
                disabled={isSaving || saveSuccess}
                className="px-5 py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
              >
                {saveSuccess ? (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Saved!
                  </>
                ) : isSaving ? (
                  'Saving...'
                ) : (
                  'Save as Template'
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content: Sidebar + Preview */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Variant List */}
        <div className="w-80 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-y-auto">
          <div className="p-4">
            <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3 px-2">
              Variants ({data.variants.length})
            </h2>
            <div className="space-y-2">
              {data.variants.map((variant, index) => (
                <button
                  key={variant.id}
                  onClick={() => handleSelectVariant(variant)}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                    selectedVariant?.id === variant.id
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950'
                      : 'border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 hover:border-blue-400 hover:bg-zinc-100 dark:hover:bg-zinc-750'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-50">
                      Variant {index + 1}
                    </h3>
                    {selectedVariant?.id === variant.id && (
                      <span className="text-xs px-2 py-0.5 bg-blue-600 text-white rounded">
                        Active
                      </span>
                    )}
                  </div>

                  {/* Thumbnail preview */}
                  <div className="bg-gradient-to-br from-zinc-100 to-white dark:from-zinc-900 dark:to-zinc-800 rounded border border-zinc-200 dark:border-zinc-700 overflow-hidden">
                    {variant.preview ? (
                      <iframe
                        src={variant.preview}
                        className="w-full h-32 border-0 pointer-events-none"
                        title={`Variant ${index + 1} thumbnail`}
                        sandbox="allow-scripts allow-same-origin"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-32 text-xs text-zinc-400">
                        No preview
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel - Full Height Preview */}
        <div className="flex-1 bg-white dark:bg-zinc-900 overflow-hidden flex flex-col">
          {selectedVariant ? (
            <>
              <div className="border-b border-zinc-200 dark:border-zinc-800 px-6 py-3 bg-zinc-50 dark:bg-zinc-800 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Preview: Variant {data.variants.findIndex(v => v.id === selectedVariant.id) + 1}
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleFineTuneVariant(selectedVariant.id)}
                    className="px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    Fine-tune This Variant
                  </button>
                  <button
                    onClick={() => handleSaveIndividualVariant(selectedVariant)}
                    className="px-3 py-1.5 text-xs bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                  >
                    Save This Variant
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-hidden bg-gradient-to-br from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-800 relative group">
                {selectedVariant.preview ? (
                  <>
                    <iframe
                      src={selectedVariant.preview}
                      className="w-full h-full border-0"
                      title="Component full preview"
                      sandbox="allow-scripts allow-same-origin"
                    />
                    {/* Hover overlay with instruction */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white dark:bg-zinc-800 px-4 py-2 rounded-lg shadow-lg border border-zinc-200 dark:border-zinc-700">
                        <p className="text-xs text-zinc-600 dark:text-zinc-400">
                          Click "Fine-tune This Variant" to modify specific parts
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full p-8">
                    <div className="bg-zinc-100 dark:bg-zinc-800 rounded-lg p-8 max-w-2xl">
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
                        This variant has been edited and preview is no longer available.
                      </p>
                      <pre className="text-xs bg-zinc-900 text-green-400 p-4 rounded overflow-auto max-h-96">
                        <code>{selectedVariant.code}</code>
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-zinc-500">
              <div className="text-center">
                <svg className="w-16 h-16 mx-auto mb-4 text-zinc-300 dark:text-zinc-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                </svg>
                <p className="text-sm">Select a variant from the sidebar to preview</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fine-tune Modal */}
      {showFineTuneModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-xl max-w-2xl w-full p-6">
            <h3 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
              Fine-tune Variant {data?.variants.findIndex(v => v.id === editingVariantId) + 1}
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
              Describe what you want to change in this variant. You can modify colors, layout, text, or any specific component.
            </p>

            {/* Quick suggestions */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Quick suggestions:</p>
              <div className="flex flex-wrap gap-2">
                {[
                  'Change button color to blue',
                  'Make the card wider',
                  'Add more padding',
                  'Change font to bold',
                  'Add shadow effect',
                  'Make background darker',
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setFineTunePrompt(suggestion)}
                    className="px-3 py-1 text-xs bg-zinc-100 dark:bg-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-600 text-zinc-700 dark:text-zinc-300 rounded transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={fineTunePrompt}
              onChange={(e) => setFineTunePrompt(e.target.value)}
              placeholder="e.g., Change the button color to blue and make it larger, or Make the title text bold and centered"
              className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={4}
              disabled={isFineTuning}
            />
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowFineTuneModal(false);
                  setFineTunePrompt('');
                  setEditingVariantId(null);
                }}
                disabled={isFineTuning}
                className="px-6 py-2 border border-zinc-300 dark:border-zinc-600 text-zinc-700 dark:text-zinc-300 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleApplyFineTune}
                disabled={isFineTuning || !fineTunePrompt.trim()}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-400 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                {isFineTuning ? (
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
    </div>
  );
}

// Helper function
function extractTypeFromPrompt(prompt: string): string {
  const lower = prompt.toLowerCase();
  if (lower.includes('employee') || lower.includes('worker')) return 'employee-card';
  if (lower.includes('flight')) return 'flight-details';
  if (lower.includes('product')) return 'product-card';
  if (lower.includes('user') || lower.includes('profile')) return 'user-profile';
  if (lower.includes('card')) return 'card-component';
  if (lower.includes('button')) return 'button-component';
  return 'generic-component';
}
