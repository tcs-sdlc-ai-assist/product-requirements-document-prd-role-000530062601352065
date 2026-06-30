import PropTypes from 'prop-types';
import clsx from 'clsx';

const sizes = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-[3px]',
  lg: 'h-12 w-12 border-4',
};

export function LoadingSpinner({ size = 'md', className = '' }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={clsx('flex items-center justify-center', className)}
    >
      <div
        className={clsx(
          'rounded-full border-primary-600 border-t-transparent motion-safe:animate-spin',
          sizes[size]
        )}
      />
      <span className="sr-only">Loading</span>
    </div>
  );
}

LoadingSpinner.propTypes = {
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  className: PropTypes.string,
};
