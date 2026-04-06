import '@/lib/errorReporter';
import { enableMapSet } from "immer";
enableMapSet();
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
const queryClient = new QueryClient();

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

let router = createBrowserRouter(routes);
if (import.meta.hot) {
  router = import.meta.hot.data.router ?? createBrowserRouter(routes);
  import.meta.hot.dispose((data) => {
    data.router = router;
  });
}
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <ErrorBoundary>
      <RouterProvider router={router} />
      <Toaster position="top-right" richColors closeButton />
    </ErrorBoundary>
  </QueryClientProvider>,
)