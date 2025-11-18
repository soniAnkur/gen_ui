'use client';

import React, { useMemo, useState, useEffect } from 'react';

interface ComponentRendererProps {
  code: string;
  className?: string;
}

export default function ComponentRenderer({ code, className = '' }: ComponentRendererProps) {
  const [error, setError] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const RenderedComponent = useMemo(() => {
    if (!isClient) return null;

    try {
      setError(null);

      // Transform the code to make it renderable
      let transformedCode = code;

      // Remove all import statements
      transformedCode = transformedCode.replace(/import\s+.*?from\s+['"].*?['"]/g, '');
      transformedCode = transformedCode.replace(/import\s+\{[^}]*\}\s+from\s+['"].*?['"]/g, '');
      transformedCode = transformedCode.replace(/import\s+\*\s+as\s+\w+\s+from\s+['"].*?['"]/g, '');

      // Remove export statements
      transformedCode = transformedCode.replace(/export\s+default\s+/g, '');
      transformedCode = transformedCode.replace(/export\s+/g, '');

      // Try to extract component name
      let componentName = 'Component';
      const functionMatch = transformedCode.match(/function\s+(\w+)/);
      if (functionMatch) {
        componentName = functionMatch[1];
      }

      // Wrap the code in a function that returns the component
      const wrappedCode = `
        (function() {
          'use strict';

          // Provide React hooks in scope
          const { useState, useEffect, useMemo, useCallback, useRef, createContext, useContext } = React;

          // Mock common UI components to prevent errors
          const Card = ({ children, className = '', ...props }) =>
            React.createElement('div', { className: 'rounded-lg border bg-card text-card-foreground shadow-sm ' + className, ...props }, children);

          const CardHeader = ({ children, className = '', ...props }) =>
            React.createElement('div', { className: 'flex flex-col space-y-1.5 p-6 ' + className, ...props }, children);

          const CardTitle = ({ children, className = '', ...props }) =>
            React.createElement('h3', { className: 'text-2xl font-semibold leading-none tracking-tight ' + className, ...props }, children);

          const CardDescription = ({ children, className = '', ...props }) =>
            React.createElement('p', { className: 'text-sm text-muted-foreground ' + className, ...props }, children);

          const CardContent = ({ children, className = '', ...props }) =>
            React.createElement('div', { className: 'p-6 pt-0 ' + className, ...props }, children);

          const Button = ({ children, className = '', ...props }) =>
            React.createElement('button', { className: 'inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 ' + className, ...props }, children);

          const Input = ({ className = '', ...props }) =>
            React.createElement('input', { className: 'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ' + className, ...props });

          // The actual component code
          ${transformedCode}

          // Return the component
          return typeof ${componentName} !== 'undefined' ? ${componentName} : null;
        })()
      `;

      // Execute and get the component
      const ComponentFunction = new Function('React', `return ${wrappedCode}`);
      const Component = ComponentFunction(React);

      if (!Component) {
        throw new Error('Component function not found');
      }

      return Component;

    } catch (err) {
      console.error('Error rendering component:', err);
      console.error('Code:', code);
      setError(err instanceof Error ? err.message : 'Failed to render component');
      return null;
    }
  }, [code, isClient]);

  if (!isClient) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <div className="animate-spin h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg ${className}`}>
        <p className="text-sm text-red-800 dark:text-red-200 font-semibold mb-2">
          Failed to render component
        </p>
        <p className="text-xs text-red-600 dark:text-red-400 font-mono">
          {error}
        </p>
        <details className="mt-3">
          <summary className="text-xs text-red-700 dark:text-red-300 cursor-pointer">
            View code
          </summary>
          <pre className="mt-2 p-2 bg-red-100 dark:bg-red-900 rounded text-xs overflow-auto max-h-40">
            <code>{code}</code>
          </pre>
        </details>
      </div>
    );
  }

  if (!RenderedComponent) {
    return (
      <div className={`p-8 text-center text-zinc-500 dark:text-zinc-400 ${className}`}>
        No component to render
      </div>
    );
  }

  return (
    <div className={`component-preview ${className}`}>
      <ErrorBoundary>
        <RenderedComponent />
      </ErrorBoundary>
    </div>
  );
}

// Error boundary to catch runtime errors
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Component error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <p className="text-sm text-yellow-800 dark:text-yellow-200 font-semibold mb-2">
            Component Error
          </p>
          <p className="text-xs text-yellow-600 dark:text-yellow-400 font-mono">
            {this.state.error?.message || 'Unknown error'}
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
