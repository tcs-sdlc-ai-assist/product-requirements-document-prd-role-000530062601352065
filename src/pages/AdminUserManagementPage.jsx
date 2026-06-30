import { useState, useEffect, useCallback } from 'react';
import { Layout } from '../components/layout/Layout.jsx';
import { DataTable } from '../components/ui/DataTable.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { StatusBadge } from '../components/ui/StatusBadge.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.jsx';
import { getUsers, createUser, deleteUser } from '../utils/userManager.js';
import { getSession } from '../utils/sessionManager.js';
import { PlusIcon, DeleteIcon } from '../components/icons/index.jsx';

/**
 * Format an ISO date string to a readable locale date.
 * @param {string} iso
 * @returns {string}
 */
function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

/** Default admin ID that cannot be deleted. */
const DEFAULT_ADMIN_ID = '1';

export default function AdminUserManagementPage() {
  const { addToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* Create-user modal state */
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '', role: 'user' });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  /* Delete confirm dialog state */
  const [deleteTarget, setDeleteTarget] = useState(null);

  const session = getSession();

  const loadUserList = useCallback(() => {
    setLoading(true);
    setError(null);
    try {
      const data = getUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUserList();
  }, [loadUserList]);

  /* ── Create user handlers ── */

  function openCreateModal() {
    setFormData({ username: '', password: '', role: 'user' });
    setFormErrors({});
    setIsCreateOpen(true);
  }

  function handleFormChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: '' }));
  }

  function validateForm() {
    const errors = {};
    if (!formData.username.trim()) {
      errors.username = 'Username is required.';
    }
    if (!formData.password.trim()) {
      errors.password = 'Password is required.';
    }
    if (!formData.role) {
      errors.role = 'Role is required.';
    }
    return errors;
  }

  async function handleCreateSubmit(e) {
    e.preventDefault();

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      const result = await createUser(formData.username.trim(), formData.password, formData.role);
      if (result.status === 'success') {
        addToast('User created successfully.', 'success');
        setIsCreateOpen(false);
        loadUserList();
      } else {
        addToast(result.error || 'Failed to create user.', 'error');
      }
    } catch (err) {
      addToast(err?.message || 'An unexpected error occurred.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  /* ── Delete user handlers ── */

  function handleDeleteClick(user) {
    setDeleteTarget(user);
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;

    try {
      const result = await deleteUser(deleteTarget.id);
      if (result.status === 'success') {
        addToast(`User "${deleteTarget.username}" deleted.`, 'success');
        loadUserList();
      } else {
        addToast(result.error || 'Failed to delete user.', 'error');
      }
    } catch (err) {
      addToast(err?.message || 'An unexpected error occurred.', 'error');
    } finally {
      setDeleteTarget(null);
    }
  }

  /* ── Table configuration ── */

  const columns = [
    {
      key: 'username',
      label: 'Username',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <Avatar role={row.role} size="sm" />
          <span className="font-medium text-foreground">{value}</span>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (value) => (
        <StatusBadge status={value === 'admin' ? 'info' : 'default'}>
          {value}
        </StatusBadge>
      ),
    },
    {
      key: 'createdAt',
      label: 'Created Date',
      sortable: true,
      render: (value) => (
        <span className="text-sm text-foreground-muted">{formatDate(value)}</span>
      ),
    },
  ];

  /**
   * Check whether a user row can be deleted.
   * Cannot delete the default admin (id '1') or the currently logged-in user.
   * @param {{id: string}} row
   * @returns {boolean}
   */
  function canDelete(row) {
    if (row.id === DEFAULT_ADMIN_ID) return false;
    if (session && row.id === session.userId) return false;
    return true;
  }

  const tableActions = [
    {
      label: 'Delete',
      variant: 'danger',
      onClick: (row) => {
        if (canDelete(row)) {
          handleDeleteClick(row);
        }
      },
    },
  ];

  /**
   * Build the actions array per row, filtering out delete for protected users.
   * Since DataTable applies the same actions to every row, we use a render
   * approach via the actions prop. The DataTable actions array is static,
   * but the onClick guards against protected users.
   */

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              User Management
            </h1>
            <p className="mt-1 text-sm text-foreground-muted">
              Manage registered users and their roles.
            </p>
          </div>
          <Button variant="primary" size="md" onClick={openCreateModal}>
            <PlusIcon className="h-4 w-4" />
            Create User
          </Button>
        </div>

        {/* Error fallback */}
        {error && !loading ? (
          <div className="rounded-md border border-border bg-surface p-8 text-center">
            <p className="text-sm text-foreground-muted">{error}</p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={loadUserList}
            >
              Retry
            </Button>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={users}
            loading={loading}
            searchable
            searchPlaceholder="Search by username…"
            pageSize={10}
            emptyMessage="No users found."
            actions={tableActions}
            error={null}
            onRetry={loadUserList}
          />
        )}
      </div>

      {/* Create User Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create User"
        size="sm"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <FormField
            label="Username"
            name="username"
            value={formData.username}
            onChange={handleFormChange}
            error={formErrors.username}
            required
            placeholder="Enter username"
            disabled={submitting}
          />
          <FormField
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleFormChange}
            error={formErrors.password}
            required
            placeholder="Enter password"
            disabled={submitting}
          />
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="role"
              className="text-sm font-medium text-foreground"
            >
              Role
              <span className="ml-0.5 text-error" aria-hidden="true">
                *
              </span>
            </label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleFormChange}
              disabled={submitting}
              aria-required="true"
              className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground transition-shadow duration-150 ease-out focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            {formErrors.role && (
              <span role="alert" className="text-xs text-error">
                {formErrors.role}
              </span>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              size="sm"
              type="button"
              onClick={() => setIsCreateOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              loading={submitting}
              disabled={submitting}
            >
              Create
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete User"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.username}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
      />
    </Layout>
  );
}
