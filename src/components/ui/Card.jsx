import PropTypes from 'prop-types';
import clsx from 'clsx';

export function Card({ children, className = '', header, footer }) {
  return (
    <div
      className={clsx(
        'rounded-md border border-border bg-surface p-6',
        className
      )}
    >
      {header && (
        <div className="mb-4 border-b border-border pb-4">{header}</div>
      )}
      <div>{children}</div>
      {footer && (
        <div className="mt-4 border-t border-border pt-4">{footer}</div>
      )}
    </div>
  );
}

Card.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  header: PropTypes.node,
  footer: PropTypes.node,
};
