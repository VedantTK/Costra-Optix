import { useState } from 'react';
import useFetch from '../hooks/useFetch';
import api from '../api/axios';
import { Cloud, Plus, Trash2, RefreshCw, Server, Info } from 'lucide-react';
import { CardSkeleton } from '../components/shared/Skeleton';
import { ErrorBanner } from '../components/shared/ErrorBanner';
import toast from 'react-hot-toast';

export default function AccountsPage() {
  const { data, loading, error, refetch } = useFetch('/accounts', { accounts: [] });
  const [isModalOpen, setModalOpen] = useState(false);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this account?')) return;
    try {
      await api.delete(`/accounts/${id}`);
      toast.success('Account removed');
      refetch();
    } catch (err) {
      toast.error('Failed to remove account');
    }
  };

  const handleSync = async (id) => {
    try {
      toast('Syncing...', { icon: '⏳' });
      await api.post(`/accounts/${id}/sync`);
      toast.success('Sync completed!');
      refetch();
    } catch (err) {
      toast.error('Sync failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <Cloud className="w-6 h-6 text-brand-600 dark:text-brand-400" />
            Cloud Accounts
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Connect AWS, Azure, or GCP accounts to track costs.</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500"
        >
          <Plus className="-ml-1 mr-2 h-4 w-4" />
          Add Account
        </button>
      </div>

      <ErrorBanner error={error} />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <CardSkeleton /> <CardSkeleton />
        </div>
      ) : (
        <>
          {data.accounts.length === 0 ? (
            <div className="text-center py-24 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 border-dashed">
              <Server className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
              <h3 className="mt-2 text-sm font-semibold text-gray-900 dark:text-gray-100">No cloud accounts</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Get started by adding an AWS, Azure, or GCP account.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.accounts.map((acc) => (
                <div key={acc.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md dark:hover:bg-gray-750/50 transition-all">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600 flex items-center justify-center font-bold text-gray-600 dark:text-gray-300 uppercase">
                        {acc.cloud_provider.slice(0, 3)}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-gray-100">{acc.account_alias || acc.cloud_provider}</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Added {new Date(acc.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleSync(acc.id)} className="text-gray-400 hover:text-brand-600 p-1" title="Sync now">
                        <RefreshCw className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(acc.id)} className="text-gray-400 hover:text-red-600 p-1" title="Remove">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-6 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    {acc.is_active ? 'Active tracking' : 'Inactive'}
                  </div>
                  {acc.last_synced_at && (
                    <p className="mt-2 text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                      <Info className="w-3 h-3" />
                      Last synced: {new Date(acc.last_synced_at).toLocaleString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Simplified Modal logic for adding accounts */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/50 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full p-6 shadow-2xl border border-transparent dark:border-gray-700 animate-in zoom-in-95 duration-200">
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Add Cloud Account</h2>
            <AddAccountForm onSuccess={() => { setModalOpen(false); refetch(); }} onCancel={() => setModalOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}

function AddAccountForm({ onSuccess, onCancel }) {
  const [provider, setProvider] = useState('aws');
  const [alias, setAlias] = useState('');
  const [cred, setCred] = useState({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/accounts', {
        cloud_provider: provider,
        account_alias: alias,
        credentials: cred,
      });
      toast.success('Account linked successfully!');
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Validation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Provider</label>
        <select value={provider} onChange={(e) => { setProvider(e.target.value); setCred({}); }} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border py-2 px-3 shadow-sm focus:border-brand-500 focus:ring-brand-500 sm:text-sm transition-colors">
          <option value="aws">Amazon Web Services (AWS)</option>
          <option value="azure">Microsoft Azure</option>
          <option value="gcp">Google Cloud Platform (GCP)</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Account Alias (Optional)</label>
        <input type="text" value={alias} onChange={e => setAlias(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border py-2 px-3 shadow-sm focus:border-brand-500 focus:ring-brand-500 sm:text-sm transition-colors" placeholder="e.g. Prod AWS" />
      </div>

      {provider === 'aws' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Access Key ID</label>
            <input required type="text" onChange={(e) => setCred({ ...cred, access_key_id: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border py-2 px-3 shadow-sm focus:border-brand-500 focus:ring-brand-500 sm:text-sm transition-colors" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Secret Access Key</label>
            <input required type="password" onChange={(e) => setCred({ ...cred, secret_access_key: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border py-2 px-3 shadow-sm focus:border-brand-500 focus:ring-brand-500 sm:text-sm transition-colors" />
          </div>
        </>
      )}

      {provider === 'azure' && (
        <>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tenant ID</label><input required type="text" onChange={(e) => setCred({ ...cred, tenant_id: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border py-2 px-3 shadow-sm focus:border-brand-500 sm:text-sm transition-colors" /></div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Client ID</label><input required type="text" onChange={(e) => setCred({ ...cred, client_id: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border py-2 px-3 shadow-sm focus:border-brand-500 sm:text-sm transition-colors" /></div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Client Secret</label><input required type="password" onChange={(e) => setCred({ ...cred, client_secret: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border py-2 px-3 shadow-sm focus:border-brand-500 sm:text-sm transition-colors" /></div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Subscription ID</label><input required type="text" onChange={(e) => setCred({ ...cred, subscription_id: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border py-2 px-3 shadow-sm focus:border-brand-500 sm:text-sm transition-colors" /></div>
        </>
      )}

      {provider === 'gcp' && (
        <>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Client Email</label><input required type="email" onChange={(e) => setCred({ ...cred, client_email: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border py-2 px-3 shadow-sm focus:border-brand-500 sm:text-sm transition-colors" placeholder="service-account@..."/></div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Private Key</label><textarea required rows={3} onChange={(e) => setCred({ ...cred, private_key: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border py-2 px-3 shadow-sm focus:border-brand-500 sm:text-sm transition-colors" placeholder="-----BEGIN PRIVATE KEY-----..."/></div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Project ID</label><input required type="text" onChange={(e) => setCred({ ...cred, project_id: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border py-2 px-3 shadow-sm focus:border-brand-500 sm:text-sm transition-colors" /></div>
        </>
      )}

      <div className="pt-4 flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none transition-colors">Cancel</button>
        <button type="submit" disabled={loading} className="inline-flex justify-center px-4 py-2 text-sm font-medium text-white border border-transparent rounded-md shadow-sm bg-brand-600 hover:bg-brand-700 focus:outline-none disabled:opacity-50 transition-colors">{loading ? 'Saving...' : 'Connect'}</button>
      </div>
    </form>
  );
}
