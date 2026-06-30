import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { CheckCircleIcon, AlertCircleIcon, InfoIcon, AlertTriangleIcon, XIcon } from '../icons/index.jsx';

const ToastContext = createContext(null);

const toastVariants = {
  success: {
    container: 'border-success/30 bg-success-light text-success-foreground',
    icon: CheckCircleIcon,
  },
  error: {
    container: 'border-error/30 bg-error-light text-error-foreground',
    icon: AlertCircleIcon,
  },
  info: {
    container: 'border-info/30 bg-info-light text-info-foreground',
    icon: InfoIcon,
  },
  warning: {
    container: 'border-warning/30 bg-warning-light text-warning-foreground',
    icon: AlertTriangleIcon,
  },
};

function ToastItem({ id, message, type, onDismiss }) {
  const timerRef = useRef(null);
  const variant = toastVariants[type] || toastVariants.info;
  const IconComponent = variant.icon;

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      onDismiss(id);
    }, 5000);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [id, onDismiss]);

  return (
    <div
      className={clsx(
        'flex items-start gap-3 rounded-md border px-4 py-3 text-sm shadow-sm',
        'transition-all duration-150 ease-out',
        variant.container
      )}
      role="status"
    >
      <IconComponent className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="flex-1">{message}</p>
      <button
        type="button"
        onClick={() => onDismiss(id)}
        className="shrink-0 rounded p-0.5 opacity-70 transition-opacity duration-150 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Dismiss notification"
      >
        <XIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

ToastItem.propTypes = {
  id: PropTypes.number.isRequired,
  message: PropTypes.string.isRequired,
  type: PropTypes.oneOf(['success', 'error', 'info', 'warning']).isRequired,
  onDismiss: PropTypes.func.isRequired,
};

let toastIdCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = ++toastIdCounter;
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2"
      >
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            id={toast.id}
            message={toast.message}
            type={toast.type}
            onDismiss={dismissToast}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

ToastProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
