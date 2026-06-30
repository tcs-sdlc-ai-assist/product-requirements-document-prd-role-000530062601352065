import PropTypes from 'prop-types';
import clsx from 'clsx';

export function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  placeholder = '',
  disabled = false,
  as = 'input',
  className = '',
  ...rest
}) {
  const errorId = `${name}-error`;
  const Component = as === 'textarea' ? 'textarea' : 'input';

  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      {label && (
        <label
          htmlFor={name}
          className="text-sm font-medium text-foreground"
        >
          {label}
          {required && (
            <span className="ml-0.5 text-error" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <Component
        id={name}
        name={name}
        type={as === 'input' ? type : undefined}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={clsx(
          'rounded-md border bg-surface px-3 py-2 text-sm text-foreground transition-shadow duration-150 ease-out',
          'focus:outline-none focus:ring-2 focus:ring-ring',
          'disabled:cursor-not-allowed disabled:opacity-50',
          error ? 'border-error' : 'border-border',
          as === 'textarea' && 'min-h-[80px] resize-y'
        )}
        {...rest}
      />
      {error && (
        <span
          id={errorId}
          role="alert"
          className="text-xs text-error"
        >
          {error}
        </span>
      )}
    </div>
  );
}

FormField.propTypes = {
  label: PropTypes.string,
  name: PropTypes.string.isRequired,
  type: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func,
  error: PropTypes.string,
  required: PropTypes.bool,
  placeholder: PropTypes.string,
  disabled: PropTypes.bool,
  as: PropTypes.oneOf(['input', 'textarea']),
  className: PropTypes.string,
};
