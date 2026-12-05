'use client';

import { useEffect, useState } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { AdminLayout } from '@/components/layout/admin-layout';
import { useAuth } from '@/lib/auth-context';
import { settingsApi, PlatformSetting, CreateSettingDto, UpdateSettingDto } from '@/lib/settings-api';

export default function AdminSettingsPage() {
  const { accessToken } = useAuth();
  const [settings, setSettings] = useState<PlatformSetting[]>([]);
  const [grouped, setGrouped] = useState<Record<string, PlatformSetting[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedSetting, setSelectedSetting] = useState<PlatformSetting | null>(null);

  // Form states
  const [formData, setFormData] = useState<CreateSettingDto>({
    key: '',
    value: '',
    description: '',
    category: 'General',
    isPublic: false,
  });

  useEffect(() => {
    fetchSettings();
  }, [accessToken]);

  const fetchSettings = async () => {
    if (!accessToken) return;

    try {
      setLoading(true);
      setError('');
      const data = await settingsApi.getAllSettings(accessToken);
      setSettings(data.settings);
      setGrouped(data.grouped);
    } catch (err: any) {
      console.error('Failed to load settings:', err);
      setError(err.message || 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;

    try {
      setError('');
      await settingsApi.createSetting(accessToken, formData);
      setSuccess('Setting created successfully');
      setShowCreateModal(false);
      setFormData({ key: '', value: '', description: '', category: 'General', isPublic: false });
      fetchSettings();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to create setting');
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken || !selectedSetting) return;

    try {
      setError('');
      const dto: UpdateSettingDto = {
        value: formData.value,
        description: formData.description || undefined,
        category: formData.category || undefined,
        isPublic: formData.isPublic,
      };
      await settingsApi.updateSetting(accessToken, selectedSetting.key, dto);
      setSuccess('Setting updated successfully');
      setShowEditModal(false);
      setSelectedSetting(null);
      fetchSettings();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update setting');
    }
  };

  const handleDelete = async () => {
    if (!accessToken || !selectedSetting) return;

    try {
      setError('');
      await settingsApi.deleteSetting(accessToken, selectedSetting.key);
      setSuccess('Setting deleted successfully');
      setShowDeleteConfirm(false);
      setSelectedSetting(null);
      fetchSettings();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to delete setting');
    }
  };

  const openCreateModal = () => {
    setFormData({ key: '', value: '', description: '', category: 'General', isPublic: false });
    setShowCreateModal(true);
  };

  const openEditModal = (setting: PlatformSetting) => {
    setSelectedSetting(setting);
    setFormData({
      key: setting.key,
      value: setting.value,
      description: setting.description || '',
      category: setting.category || 'General',
      isPublic: setting.isPublic,
    });
    setShowEditModal(true);
  };

  const openDeleteConfirm = (setting: PlatformSetting) => {
    setSelectedSetting(setting);
    setShowDeleteConfirm(true);
  };

  const categories = ['General', 'Platform', 'Trading', 'Notifications', 'Email', 'Payments', 'KYC', 'Payouts', 'Security', 'Features'];

  return (
    <ProtectedRoute requireRole="ADMIN">
      <AdminLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Platform Settings</h1>
              <p className="text-muted mt-1">Configure business and application settings</p>
            </div>
            <button
              onClick={openCreateModal}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              + Add Setting
            </button>
          </div>

          {/* Messages */}
          {error && (
            <div className="bg-tint-red border border-red-200 rounded-lg p-4">
              <p className="text-tone-red">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-tint-green border border-green-200 rounded-lg p-4">
              <p className="text-tone-green">{success}</p>
            </div>
          )}

          {/* Security Warning */}
          <div className="bg-tint-yellow border-2 border-yellow-200 rounded-lg p-4">
            <h3 className="text-lg font-bold text-tone-yellow mb-2">⚠ Security Notice</h3>
            <p className="text-sm text-tone-yellow">
              <strong>Never store sensitive credentials here:</strong> JWT secrets, database passwords, encryption keys, API keys, or any secrets should be stored in environment variables (.env) only.
            </p>
          </div>

          {loading ? (
            <div className="bg-card rounded-lg shadow p-8 text-center">
              <div className="text-muted">Loading settings...</div>
            </div>
          ) : (
            <>
              {/* Settings by Category */}
              {Object.keys(grouped).length === 0 ? (
                <div className="bg-card rounded-lg shadow p-12 text-center">
                  <p className="text-muted text-lg">No settings configured yet</p>
                  <p className="text-muted mt-2">Click "Add Setting" to create your first platform setting</p>
                </div>
              ) : (
                Object.entries(grouped).map(([category, categorySettings]) => (
                  <div key={category} className="bg-card rounded-lg shadow overflow-hidden">
                    <div className="px-6 py-4 bg-surface border-b border-line">
                      <h2 className="text-xl font-bold text-foreground">{category}</h2>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-line">
                        <thead className="bg-surface">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                              Key
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                              Value
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                              Description
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                              Visibility
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-card divide-y divide-line">
                          {categorySettings.map((setting) => (
                            <tr key={setting.id} className="hover:bg-surface">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="font-mono text-sm text-foreground">{setting.key}</span>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-sm text-foreground break-all">
                                  {setting.value.length > 100 ? `${setting.value.substring(0, 100)}...` : setting.value}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-sm text-muted">{setting.description || '-'}</span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span
                                  className={`px-2 py-1 text-xs font-medium rounded ${
                                    setting.isPublic
                                      ? 'bg-tint-green text-tone-green'
                                      : 'bg-surface text-muted'
                                  }`}
                                >
                                  {setting.isPublic ? 'Public' : 'Private'}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <button
                                  onClick={() => openEditModal(setting)}
                                  className="text-tone-blue hover:text-tone-blue mr-3"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => openDeleteConfirm(setting)}
                                  className="text-tone-red hover:text-tone-red"
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))
              )}
            </>
          )}
        </div>

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="px-6 py-4 border-b border-line">
                <h3 className="text-xl font-bold text-foreground">Create New Setting</h3>
              </div>
              <form onSubmit={handleCreate} className="px-6 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-muted mb-1">
                    Key <span className="text-tone-red">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.key}
                    onChange={(e) => setFormData({ ...formData, key: e.target.value })}
                    placeholder="e.g., platform.name"
                    className="w-full px-3 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-muted mt-1">Unique identifier (use lowercase, dots allowed)</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-muted mb-1">
                    Value <span className="text-tone-red">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    placeholder="Setting value"
                    className="w-full px-3 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-muted mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="What does this setting control?"
                    className="w-full px-3 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-muted mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isPublic"
                    checked={formData.isPublic}
                    onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
                    className="mr-2"
                  />
                  <label htmlFor="isPublic" className="text-sm text-muted">
                    Public (accessible to non-admin users)
                  </label>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Create Setting
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 px-6 py-2 bg-raised text-muted rounded-lg hover:bg-raised"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {showEditModal && selectedSetting && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="px-6 py-4 border-b border-line">
                <h3 className="text-xl font-bold text-foreground">Edit Setting</h3>
                <p className="text-sm text-muted mt-1 font-mono">{selectedSetting.key}</p>
              </div>
              <form onSubmit={handleUpdate} className="px-6 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-muted mb-1">
                    Key (Read-only)
                  </label>
                  <input
                    type="text"
                    value={formData.key}
                    disabled
                    className="w-full px-3 py-2 border border-line rounded-lg bg-surface text-muted"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-muted mb-1">
                    Value <span className="text-tone-red">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    className="w-full px-3 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-muted mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-muted mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isPublicEdit"
                    checked={formData.isPublic}
                    onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
                    className="mr-2"
                  />
                  <label htmlFor="isPublicEdit" className="text-sm text-muted">
                    Public (accessible to non-admin users)
                  </label>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Update Setting
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setSelectedSetting(null);
                    }}
                    className="flex-1 px-6 py-2 bg-raised text-muted rounded-lg hover:bg-raised"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && selectedSetting && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-lg shadow-xl max-w-md w-full">
              <div className="px-6 py-4 border-b border-line">
                <h3 className="text-xl font-bold text-foreground">Confirm Deletion</h3>
              </div>
              <div className="px-6 py-4">
                <p className="text-muted mb-4">
                  Are you sure you want to delete this setting?
                </p>
                <p className="font-mono text-sm bg-surface p-2 rounded">
                  {selectedSetting.key}
                </p>
                <p className="text-sm text-tone-red mt-4">
                  This action cannot be undone.
                </p>
              </div>
              <div className="px-6 py-4 border-t border-line flex space-x-3">
                <button
                  onClick={handleDelete}
                  className="flex-1 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Delete
                </button>
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setSelectedSetting(null);
                  }}
                  className="flex-1 px-6 py-2 bg-raised text-muted rounded-lg hover:bg-raised"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </AdminLayout>
    </ProtectedRoute>
  );
}
