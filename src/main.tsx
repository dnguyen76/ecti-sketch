import React from 'react';
import '@/lib/errorReporter';
// Console filter to suppress noisy Vite/SourceMap warnings in development and production
if (typeof window !== 'undefined') {
  const originalWarn = console.warn;
  console.warn = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('No sources declared in this source map') ||
       args[0].includes('Failed to load source map'))
    ) {
      return;
    }
    originalWarn(...args);
  };
}
import { enableMapSet } from "immer";
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import '@/index.css'
import { HomePage } from '@/pages/HomePage'
import { EditorPage } from '@/pages/EditorPage'
import { Toaster } from 'sonner';
// Initialize immer Map/Set support for OpenLayers feature handling
enableMapSet();
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
const routes = [
  {
    path: "/",
    element: <HomePage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/editor/:id",
    element: <EditorPage />,
    errorElement: <RouteErrorBoundary />,
  },
];
const router = createBrowserRouter(routes);
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <RouterProvider router={router} />
        <Toaster position="top-right" richColors closeButton />
      </ErrorBoundary>
    </QueryClientProvider>
  </StrictMode>
)