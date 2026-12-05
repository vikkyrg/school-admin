import React, { useEffect, useState } from 'react';
import { Save, Loader2, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import ImageUploadField from '../components/ImageUploadField';

export default function AdminAbout() {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/content/about').then((res) => {
      if (res.data.success) setForm(res.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await api.put('/content/about', form);
      if (res.data.success) {
        setForm(res.data.data);
        setMessage('About School content updated!');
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
          <h1 className="text-2xl font-bold text-slate-900 font-sans">About School Management</h1>
          <p className="text-sm text-slate-500">Manage introduction, history, vision, mission, and principal's message.</p>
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

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 font-sans">School Introduction</h2>
        <input
          type="text"
          value={form.introduction?.title || ''}
          onChange={(e) => setForm({ ...form, introduction: { ...form.introduction, title: e.target.value } })}
          placeholder="Introduction Title"
          className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <textarea
          rows={4}
          value={form.introduction?.description || ''}
          onChange={(e) => setForm({ ...form, introduction: { ...form.introduction, description: e.target.value } })}
          placeholder="School introduction..."
          className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <ImageUploadField
          label="About Section Image"
          value={form.introduction?.image}
          onChange={(img) => setForm({ ...form, introduction: { ...form.introduction, image: img } })}
          folder="stracey/about"
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 font-sans">Vision & Mission</h2>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Vision Statement</label>
          <textarea
            rows={2}
            value={form.vision || ''}
            onChange={(e) => setForm({ ...form, vision: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Mission Points (one per line)</label>
          <textarea
            rows={4}
            value={(form.mission || []).join('\n')}
            onChange={(e) => setForm({ ...form, mission: e.target.value.split('\n') })}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 font-sans">Principal's Message</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            value={form.principalMessage?.name || ''}
            onChange={(e) => setForm({ ...form, principalMessage: { ...form.principalMessage, name: e.target.value } })}
            placeholder="Principal Name"
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <input
            type="text"
            value={form.principalMessage?.qualification || ''}
            onChange={(e) => setForm({ ...form, principalMessage: { ...form.principalMessage, qualification: e.target.value } })}
            placeholder="Qualification"
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <textarea
          rows={4}
          value={(form.principalMessage?.paragraphs || []).join('\n\n')}
          onChange={(e) => setForm({ ...form, principalMessage: { ...form.principalMessage, paragraphs: e.target.value.split('\n\n') } })}
          placeholder="Principal's message paragraphs (separate with blank line)"
          className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <ImageUploadField
          label="Principal Photo"
          value={form.principalMessage?.image}
          onChange={(img) => setForm({ ...form, principalMessage: { ...form.principalMessage, image: img } })}
          folder="stracey/about"
        />
      </div>
    </form>
  );
}
