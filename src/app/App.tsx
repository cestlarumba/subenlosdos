import { createBrowserRouter, RouterProvider } from 'react-router';
import { UpdatePrompt } from './pwa/UpdatePrompt';
import { appRoutes } from './routes';

// One router for the app's lifetime, outside React (StrictMode would otherwise build two).
const router = createBrowserRouter(appRoutes);

export function App() {
  return (
    <>
      <RouterProvider router={router} />
      <UpdatePrompt />
    </>
  );
}
