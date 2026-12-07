import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Loader2, X, CheckCircle2, AlertCircle, Eye, EyeOff, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';

const CATEGORIES = ['Academic', 'Examination', 'Holidays', 'Cultural', 'Sports', 'School Events'];

export default function AdminCalendar() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('list');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    eventDate: new Date().toISOString().split('T')[0],
    endDate: '',
    category: 'Academic',
    venue: '',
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
      const res = await api.get('/admin/calendar');
      if (res.data.success) setItems(res.data.data || []);
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to load calendar events.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, []);

  const openCreateModal = (dateStr) => {
    setEditingItem(null);
    setForm({
      title: '',
      description: '',
      eventDate: dateStr || new Date().toISOString().split('T')[0],
      endDate: '',
      category: 'Academic',
      venue: '',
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
      eventDate: item.eventDate ? new Date(item.eventDate).toISOString().split('T')[0] : '',
      endDate: item.endDate ? new Date(item.endDate).toISOString().split('T')[0] : '',
      category: item.category || 'Academic',
      venue: item.venue || '',
      displayOrder: item.displayOrder ?? 1,
      isActive: item.isActive !== false,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.title.trim() || !form.eventDate) {
      setFormError('Event title and date are required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        displayOrder: Number(form.displayOrder) || 1,
        endDate: form.endDate || null,
      };
      if (editingItem) {
        await api.put(`/admin/calendar/${editingItem._id}`, payload);
        setFeedback({ type: 'success', message: 'Calendar event updated.' });
      } else {
        await api.post('/admin/calendar', payload);
        setFeedback({ type: 'success', message: 'Calendar event added.' });
      }
      setModalOpen(false);
      fetchItems();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save calendar event.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item) => {
    try {
      await api.patch(`/admin/calendar/${item._id}/status`, { isActive: !item.isActive });
      setItems((prev) => prev.map((it) => (it._id === item._id ? { ...it, isActive: !item.isActive } : it)));
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to update status.' });
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/admin/calendar/${deleteId}`);
      setDeleteId(null);
      setFeedback({ type: 'success', message: 'Calendar event deleted.' });
      fetchItems();
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to delete calendar event.' });
    }
  };

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-sans">Calendar Management</h1>
          <p className="text-sm text-slate-500">Manage the school academic calendar, examinations, and holidays.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            <button onClick={() => setViewMode('list')} className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${viewMode === 'list' ? 'bg-[#234E78] text-white' : 'text-slate-600'}`}>List View</button>
            <button onClick={() => setViewMode('month')} className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${viewMode === 'month' ? 'bg-[#234E78] text-white' : 'text-slate-600'}`}>Month View</button>
          </div>
          <button onClick={() => openCreateModal()} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#234E78] text-white text-sm font-semibold hover:bg-[#17344E] cursor-pointer">
            <Plus className="w-4 h-4" /> Add Event
          </button>
        </div>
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

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-7 h-7 animate-spin text-[#234E78]" /></div>
      ) : viewMode === 'month' ? (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg text-slate-900">
              {currentMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex gap-2">
              <button onClick={() => setCurrentMonth(new Date(year, month - 1, 1))} className="p-2 rounded-lg border hover:bg-slate-50 cursor-pointer"><ChevronLeft className="w-4 h-4" /></button>
              <button onClick={() => setCurrentMonth(new Date(year, month + 1, 1))} className="p-2 rounded-lg border hover:bg-slate-50 cursor-pointer"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-500">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} className="h-24 rounded-lg bg-slate-50/50" />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayEvents = items.filter((it) => it.eventDate && it.eventDate.slice(0, 10) === dateStr);
              return (
                <div key={day} onClick={() => openCreateModal(dateStr)} className="h-24 rounded-lg border border-slate-200 p-1.5 hover:border-[#234E78] cursor-pointer overflow-y-auto">
                  <div className="text-xs font-semibold text-slate-700">{day}</div>
                  <div className="space-y-1 mt-1">
                    {dayEvents.map((ev) => (
                      <div key={ev._id} onClick={(e) => { e.stopPropagation(); openEditModal(ev); }} className="px-1.5 py-0.5 rounded bg-[#234E78] text-white text-[10px] truncate">
                        {ev.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 text-sm">
          <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          No calendar events found.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                <th className="py-3.5 px-4 w-12">#</th>
                <th className="py-3.5 px-4">Event Title</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {items.map((item, idx) => (
                <tr key={item._id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 text-slate-500">{idx + 1}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{item.title}</td>
                  <td className="py-3 px-4 text-xs text-[#234E78] font-medium">{item.category}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    {item.eventDate ? new Date(item.eventDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Date not available'}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${item.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                      {item.isActive ? 'Active' : 'Inactive'}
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
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{editingItem ? 'Edit Calendar Event' : 'Add Calendar Event'}</h2>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            {formError && <div className="p-3 rounded-lg bg-red-50 text-xs text-red-700">{formError}</div>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required placeholder="Event Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
              <textarea rows={2} placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Event Date *</label>
                  <input type="date" required value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">End Date (optional)</label>
                  <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input placeholder="Venue (optional)" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                <span>Active on website</span>
              </label>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-[#234E78] text-white text-sm font-semibold">{saving ? 'Saving...' : 'Save Event'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={Boolean(deleteId)} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
