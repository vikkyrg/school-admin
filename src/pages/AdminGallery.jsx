import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Loader2, X } from 'lucide-react';
import api from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';
import ImageUploadField, { resolveImageUrl } from '../components/ImageUploadField';

export default function AdminGallery() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'Campus', caption: '', image: { url: '', publicId: '' } });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [gRes, cRes] = await Promise.all([api.get('/gallery'), api.get('/gallery-categories')]);
      if (gRes.data.success) setItems(gRes.data.data);
      if (cRes.data.success) setCategories(cRes.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.image?.url) return;
    setSaving(true);
    try {
      await api.post('/gallery', form);
      setModalOpen(false);
      setForm({ title: '', category: 'Campus', caption: '', image: { url: '', publicId: '' } });
      fetchData();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    await api.delete(`/gallery/${deleteId}`);
    setDeleteId(null);
    fetchData();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-sans">Gallery Management</h1>
          <p className="text-sm text-slate-500">Upload and organize campus, academic, sports, and event photos.</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#234E78] text-white text-sm font-semibold hover:bg-[#17344E] cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Upload Photo
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-7 h-7 animate-spin text-[#234E78]" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div key={item._id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col">
              <div className="h-44 bg-slate-100 relative">
                <img src={resolveImageUrl(item.image?.url)} alt={item.title} className="w-full h-full object-cover" />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/90 text-slate-800">
                  {item.category}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm font-sans">{item.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.caption}</p>
                </div>
                <div className="flex justify-end">
                  <button onClick={() => setDeleteId(item._id)} className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700">
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold font-sans">Add Gallery Photo</h2>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required placeholder="Photo Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm">
                {(categories.length ? categories.map((c) => c.name) : ['Campus', 'Academics', 'Sports', 'Cultural', 'Events']).map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <textarea rows={2} placeholder="Caption" value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
              <ImageUploadField label="Photo" value={form.image} onChange={(img) => setForm({ ...form, image: img })} folder="stracey/gallery" />
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-sm font-medium">Cancel</button>
                <button type="submit" disabled={saving || !form.image?.url} className="px-4 py-2 rounded-lg bg-[#234E78] text-white text-sm font-semibold disabled:opacity-60">{saving ? 'Saving...' : 'Save Photo'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={Boolean(deleteId)} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
