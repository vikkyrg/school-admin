import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Loader2, X, CheckCircle2, AlertCircle, Eye, EyeOff, Search, Megaphone } from 'lucide-react';
import api from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';

const CATEGORIES = ['Admissions', 'Examination', 'Holidays', 'General Notice', 'Important Updates'];

export default function AdminAnnouncements() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'General Notice',
    announcementDate: new Date().toISOString().split('T')[0],
    expiryDate: '',
    isImportant: false,
    displayOrder: 1,
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [deleteId, setDeleteId] = useState(null);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/announcements');
      if (res.data.success) setItems(res.data.data || []);
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to load announcements.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, []);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm({
      title: '',
      description: '',
      category: 'General Notice',
      announcementDate: new Date().toISOString().split('T')[0],
      expiryDate: '',
      isImportant: false,
      displayOrder: items.length + 1,
      isActive: true,
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      title: item.title || '',
      description: item.description || '',
      category: item.category || 'General Notice',
      announcementDate: item.announcementDate ? new Date(item.announcementDate).toISOString().split('T')[0] : '',
      expiryDate: item.expiryDate ? new Date(item.expiryDate).toISOString().split('T')[0] : '',
      isImportant: Boolean(item.isImportant),
      displayOrder: item.displayOrder ?? 1,
      isActive: item.isActive !== false,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.title.trim() || !form.description.trim() || !form.announcementDate) {
      setFormError('Title, description, and announcement date are required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        displayOrder: Number(form.displayOrder) || 1,
        expiryDate: form.expiryDate || null,
      };
      if (editingItem) {
        await api.put(`/admin/announcements/${editingItem._id}`, payload);
        setFeedback({ type: 'success', message: 'Announcement updated.' });
      } else {
        await api.post('/admin/announcements', payload);
        setFeedback({ type: 'success', message: 'Announcement created.' });
      }
      setModalOpen(false);
      fetchItems();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save announcement.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item) => {
    try {
      await api.patch(`/admin/announcements/${item._id}/status`, { isActive: !item.isActive });
      setItems((prev) => prev.map((it) => (it._id === item._id ? { ...it, isActive: !item.isActive } : it)));
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to update status.' });
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/admin/announcements/${deleteId}`);
      setDeleteId(null);
      setFeedback({ type: 'success', message: 'Announcement deleted.' });
      fetchItems();
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to delete announcement.' });
    }
  };

  const filtered = items.filter((it) => it.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-sans">Announcements Management</h1>
          <p className="text-sm text-slate-500">Manage official notices, important updates, and expiry dates.</p>
        </div>
        <button onClick={openCreateModal} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#234E78] text-white text-sm font-semibold hover:bg-[#17344E] cursor-pointer">
          <Plus className="w-4 h-4" /> Add Announcement
        </button>
      </div>

      {feedback.message && (
        <div className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm border ${feedback.type === 'error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
          <div className="flex items-center gap-2">
            {feedback.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback({ type: '', message: '' })}><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input type="text" placeholder="Search announcements..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 text-sm bg-white" />
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-7 h-7 animate-spin text-[#234E78]" /></div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 text-sm">
          <Megaphone className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          No announcements found.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                <th className="py-3.5 px-4 w-12">#</th>
                <th className="py-3.5 px-4">Title</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((item, idx) => {
                const isExpired = item.expiryDate && new Date(item.expiryDate) < new Date();
                return (
                  <tr key={item._id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500">{idx + 1}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">{item.title}</span>
                        {item.isImportant && <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">IMPORTANT</span>}
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-1">{item.description}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#234E78] font-medium">{item.category}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {item.announcementDate ? new Date(item.announcementDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Date not available'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${isExpired ? 'bg-red-100 text-red-700' : item.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                        {isExpired ? 'Expired' : item.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-3">
                      <button onClick={() => handleToggleStatus(item)} className="text-xs font-medium text-slate-600 hover:text-[#234E78] cursor-pointer">
                        {item.isActive ? <EyeOff className="w-3.5 h-3.5 inline mr-1" /> : <Eye className="w-3.5 h-3.5 inline mr-1" />}
                        {item.isActive ? 'Disable' : 'Enable'}
                      </button>
                      <button onClick={() => openEditModal(item)} className="text-xs font-medium text-[#234E78] hover:underline cursor-pointer">
                        <Edit2 className="w-3.5 h-3.5 inline mr-1" />Edit
                      </button>
                      <button onClick={() => setDeleteId(item._id)} className="text-xs font-medium text-red-600 hover:text-red-700 cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5 inline mr-1" />Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{editingItem ? 'Edit Announcement' : 'Add Announcement'}</h2>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            {formError && <div className="p-3 rounded-lg bg-red-50 text-xs text-red-700">{formError}</div>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required placeholder="Announcement Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
              <textarea required rows={3} placeholder="Announcement Description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Announcement Date *</label>
                  <input type="date" required value={form.announcementDate} onChange={(e) => setForm({ ...form, announcementDate: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Expiry Date (optional)</label>
                  <input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                </div>
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.isImportant} onChange={(e) => setForm({ ...form, isImportant: e.target.checked })} />
                  <span>Important Announcement</span>
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                  <span>Active on website</span>
                </label>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-[#234E78] text-white text-sm font-semibold">{saving ? 'Saving...' : 'Save Announcement'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={Boolean(deleteId)} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
