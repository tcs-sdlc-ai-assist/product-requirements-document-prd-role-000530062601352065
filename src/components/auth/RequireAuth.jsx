import PropTypes from 'prop-types';
import { Navigate, useLocation } from 'react-router-dom';
import { getSession } from '../../utils/sessionManager.js';

export function RequireAuth({ children, role }) {
  const location = useLocation();
  const session = getSession();

  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role && session.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}

RequireAuth.propTypes = {
  children: PropTypes.node.isRequired,
  role: PropTypes.oneOf(['admin', 'user']),
};
