import React, { useEffect, useState } from 'react';
import { Save, Loader2, CheckCircle2 } from 'lucide-react';
import api from '../services/api';

export default function AdminContact() {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/content/contact').then((res) => {
      if (res.data.success) setForm(res.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await api.put('/content/contact', form);
      if (res.data.success) {
        setForm(res.data.data);
        setMessage('Contact information updated!');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-[#234E78]" /></div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-sans">Contact Information</h1>
          <p className="text-sm text-slate-500">Update school address, phone numbers, email, and map embed.</p>
        </div>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#234E78] text-white text-sm font-semibold hover:bg-[#17344E] cursor-pointer">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>

      {message && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> <span>{message}</span>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Campus Address</label>
          <textarea rows={2} value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Primary Phone</label>
            <input value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Alternate Phone</label>
            <input value={form.altPhone || ''} onChange={(e) => setForm({ ...form, altPhone: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">General Email</label>
            <input value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Admissions Email</label>
            <input value={form.admissionEmail || ''} onChange={(e) => setForm({ ...form, admissionEmail: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Office Hours</label>
          <input value={form.officeHours || ''} onChange={(e) => setForm({ ...form, officeHours: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Google Maps Embed URL</label>
          <input value={form.mapEmbedUrl || ''} onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
        </div>
      </div>
    </form>
  );
}
