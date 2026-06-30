import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router.jsx';
import { ToastProvider } from './components/ui/Toast.jsx';
import { seedDefaultAdmin } from './utils/userManager.js';
import { initTheme } from './utils/themeManager.js';

function App() {
  useEffect(() => {
    seedDefaultAdmin();
    initTheme();
  }, []);

  return (
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  );
}

export default App;
