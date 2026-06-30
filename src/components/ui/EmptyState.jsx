import PropTypes from 'prop-types';
import clsx from 'clsx';

export function EmptyState({ icon, title, message, action, className = '' }) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center py-16 px-6 text-center',
        className
      )}
    >
      {icon && (
        <div className="mb-4 text-foreground-muted">{icon}</div>
      )}
      {title && (
        <h3 className="text-lg font-medium text-foreground mb-1">{title}</h3>
      )}
      {message && (
        <p className="text-sm text-foreground-muted max-w-sm">{message}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

EmptyState.propTypes = {
  icon: PropTypes.element,
  title: PropTypes.string,
  message: PropTypes.string,
  action: PropTypes.element,
  className: PropTypes.string,
};
