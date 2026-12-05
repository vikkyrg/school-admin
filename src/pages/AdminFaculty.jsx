import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2, Search, X } from 'lucide-react';
import api from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';
import ImageUploadField, { resolveImageUrl } from '../components/ImageUploadField';

const emptyForm = {
  name: '',
  designation: '',
  department: '',
  institution: '',
  qualification: '',
  experience: '',
  bio: '',
  displayOrder: 0,
  image: { url: '', publicId: '' },
};

export default function AdminFaculty() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await api.get('/faculty', { params: { search } });
      if (res.data.success) setItems(res.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/faculty/${editingId}`, form);
      } else {
        await api.post('/faculty', form);
      }
      setModalOpen(false);
      fetchItems();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    await api.delete(`/faculty/${deleteId}`);
    setDeleteId(null);
    fetchItems();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-sans">Faculty Management</h1>
          <p className="text-sm text-slate-500">Add, edit, and order teaching and leadership staff.</p>
        </div>
        <button
          onClick={() => { setEditingId(null); setForm(emptyForm); setModalOpen(true); }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#234E78] text-white text-sm font-semibold hover:bg-[#17344E] cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Faculty
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search faculty..."
          className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 bg-white text-sm"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-7 h-7 animate-spin text-[#234E78]" /></div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Faculty</th>
                <th className="px-4 py-3 font-semibold">Designation</th>
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">Order</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 flex items-center gap-3">
                    <img
                      src={resolveImageUrl(item.image?.url) || 'https://via.placeholder.com/40'}
                      alt={item.name}
                      className="w-9 h-9 rounded-full object-cover bg-slate-100"
                    />
                    <div>
                      <p className="font-medium text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">{item.qualification}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{item.designation}</td>
                  <td className="px-4 py-3 text-slate-600">{item.department}</td>
                  <td className="px-4 py-3 text-slate-600">{item.displayOrder}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button onClick={() => { setEditingId(item._id); setForm(item); setModalOpen(true); }} className="p-1.5 text-slate-500 hover:text-[#234E78]"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => setDeleteId(item._id)} className="p-1.5 text-slate-500 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold font-sans">{editingId ? 'Edit Faculty' : 'Add Faculty'}</h2>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                <input required placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                <input placeholder="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                <input placeholder="Qualification" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                <input placeholder="Experience (e.g. 15 Years)" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                <input type="number" placeholder="Display Order" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
              </div>
              <ImageUploadField label="Profile Photo" value={form.image} onChange={(img) => setForm({ ...form, image: img })} folder="stracey/faculty" />
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-sm font-medium">Cancel</button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-[#234E78] text-white text-sm font-semibold">{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={Boolean(deleteId)} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
