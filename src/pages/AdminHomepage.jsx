import React, { useEffect, useState } from 'react';
import { Save, Loader2, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import ImageUploadField from '../components/ImageUploadField';

export default function AdminHomepage() {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/content/homepage').then((res) => {
      if (res.data.success) setForm(res.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await api.put('/content/homepage', form);
      if (res.data.success) {
        setForm(res.data.data);
        setMessage('Homepage content saved successfully!');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-[#234E78]" /></div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-sans">Homepage Management</h1>
          <p className="text-sm text-slate-500">Update hero banner, headlines, CTAs, and school highlights.</p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#234E78] text-white text-sm font-semibold hover:bg-[#17344E] disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>

      {message && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
        <h2 className="text-lg font-semibold text-slate-900 font-sans">Hero Section</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Eyebrow Label</label>
            <input
              type="text"
              value={form.heroEyebrow || ''}
              onChange={(e) => setForm({ ...form, heroEyebrow: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Headline Line 1</label>
            <input
              type="text"
              value={form.heroTitleLine1 || ''}
              onChange={(e) => setForm({ ...form, heroTitleLine1: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Headline Line 2 (Gold)</label>
            <input
              type="text"
              value={form.heroTitleLine2 || ''}
              onChange={(e) => setForm({ ...form, heroTitleLine2: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Hero Description</label>
          <textarea
            rows={3}
            value={form.heroDescription || ''}
            onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Primary CTA Text</label>
            <input
              type="text"
              value={form.heroPrimaryCtaText || ''}
              onChange={(e) => setForm({ ...form, heroPrimaryCtaText: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Primary CTA Link</label>
            <input
              type="text"
              value={form.heroPrimaryCtaLink || ''}
              onChange={(e) => setForm({ ...form, heroPrimaryCtaLink: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          <ImageUploadField
            label="Desktop Hero Banner (Optional override)"
            value={form.heroImage}
            onChange={(img) => setForm({ ...form, heroImage: img })}
            folder="stracey/homepage"
          />
          <ImageUploadField
            label="Mobile Hero Banner (Optional override)"
            value={form.heroMobileImage}
            onChange={(img) => setForm({ ...form, heroMobileImage: img })}
            folder="stracey/homepage"
          />
        </div>
      </div>
    </form>
  );
}
