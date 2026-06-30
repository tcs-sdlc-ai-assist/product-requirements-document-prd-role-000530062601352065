import PropTypes from 'prop-types';
import clsx from 'clsx';

const statusVariants = {
  success: 'bg-success-light text-success-foreground',
  warning: 'bg-warning-light text-warning-foreground',
  error: 'bg-error-light text-error-foreground',
  info: 'bg-info-light text-info-foreground',
  default: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300',
};

export function StatusBadge({ status = 'default', children, className = '' }) {
  return (
    <span
      role="status"
      className={clsx(
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
        statusVariants[status] || statusVariants.default,
        className
      )}
    >
      {children}
    </span>
  );
}

StatusBadge.propTypes = {
  status: PropTypes.oneOf(['success', 'warning', 'error', 'info', 'default']),
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};
