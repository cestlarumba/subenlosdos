import { useState } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { UpdatePrompt } from './pwa/UpdatePrompt';
import { appRoutes } from './routes';

export function App() {
  // Created once per app mount; routes are static.
  const [router] = useState(() => createBrowserRouter(appRoutes));
  return (
    <>
      <RouterProvider router={router} />
      <UpdatePrompt />
    </>
  );
}
