import PropTypes from 'prop-types';
import clsx from 'clsx';
import { CrownIcon, BookIcon } from '../icons/index.jsx';

const sizeClasses = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
};

const iconSizes = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

const roleStyles = {
  admin: 'bg-primary-100 text-primary-600 dark:bg-primary-900 dark:text-primary-300',
  user: 'bg-surface-raised text-foreground-muted',
};

export function Avatar({ role = 'user', size = 'md', className = '' }) {
  const Icon = role === 'admin' ? CrownIcon : BookIcon;

  return (
    <div
      className={clsx(
        'inline-flex items-center justify-center rounded-full flex-shrink-0',
        sizeClasses[size],
        roleStyles[role],
        className
      )}
      aria-label={role === 'admin' ? 'Admin' : 'User'}
    >
      <Icon className={iconSizes[size]} />
    </div>
  );
}

Avatar.propTypes = {
  role: PropTypes.oneOf(['admin', 'user']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  className: PropTypes.string,
};
