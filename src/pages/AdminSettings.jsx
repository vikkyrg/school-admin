import React, { useEffect, useState } from 'react';
import { Save, Loader2, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import ImageUploadField from '../components/ImageUploadField';

export default function AdminSettings() {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/content/settings').then((res) => {
      if (res.data.success) setForm(res.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await api.put('/content/settings', form);
      if (res.data.success) {
        setForm(res.data.data);
        setMessage('Website settings saved!');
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
          <h1 className="text-2xl font-bold text-slate-900 font-sans">Website Settings</h1>
          <p className="text-sm text-slate-500">Manage school logo, title, footer text, and copyright.</p>
        </div>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#234E78] text-white text-sm font-semibold hover:bg-[#17344E] cursor-pointer">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>

      {message && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> <span>{message}</span>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Website Title</label>
            <input value={form.siteTitle || ''} onChange={(e) => setForm({ ...form, siteTitle: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Short Name</label>
            <input value={form.shortName || ''} onChange={(e) => setForm({ ...form, shortName: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Footer Description</label>
          <textarea rows={2} value={form.footerDescription || ''} onChange={(e) => setForm({ ...form, footerDescription: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Copyright Text</label>
          <input value={form.copyrightText || ''} onChange={(e) => setForm({ ...form, copyrightText: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          <ImageUploadField label="School Logo" value={form.logo} onChange={(img) => setForm({ ...form, logo: img })} folder="stracey/settings" />
          <ImageUploadField label="Favicon" value={form.favicon} onChange={(img) => setForm({ ...form, favicon: img })} folder="stracey/settings" />
        </div>
      </div>
    </form>
  );
}
