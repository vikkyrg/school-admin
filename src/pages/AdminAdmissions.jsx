import React, { useEffect, useState } from 'react';
import { Save, Loader2, CheckCircle2, Trash2 } from 'lucide-react';
import api from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';

export default function AdminAdmissions() {
  const [admission, setAdmission] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [aRes, eRes] = await Promise.all([api.get('/content/admissions'), api.get('/enquiries')]);
      if (aRes.data.success) setAdmission(aRes.data.data);
      if (eRes.data.success) setEnquiries(eRes.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleSaveInfo = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await api.put('/content/admissions', admission);
      if (res.data.success) {
        setAdmission(res.data.data);
        setMessage('Admission settings saved!');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    await api.put(`/enquiries/${id}`, { status });
    setEnquiries((prev) => prev.map((e) => (e._id === id ? { ...e, status } : e)));
  };

  const handleDeleteEnquiry = async () => {
    await api.delete(`/enquiries/${deleteId}`);
    setDeleteId(null);
    fetchAll();
  };

  if (loading || !admission) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-[#234E78]" /></div>;
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSaveInfo} className="space-y-4 bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 font-sans">Admission Information</h1>
            <p className="text-sm text-slate-500">Manage academic year, instructions, and open status.</p>
          </div>
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#234E78] text-white text-sm font-semibold hover:bg-[#17344E] cursor-pointer">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Info</span>
          </button>
        </div>

        {message && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> <span>{message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            value={admission.academicYear || ''}
            onChange={(e) => setAdmission({ ...admission, academicYear: e.target.value })}
            placeholder="Academic Year (e.g. 2026–27)"
            className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={admission.isOpen} onChange={(e) => setAdmission({ ...admission, isOpen: e.target.checked })} />
            Admissions Currently Open
          </label>
        </div>
        <input
          value={admission.overviewTitle || ''}
          onChange={(e) => setAdmission({ ...admission, overviewTitle: e.target.value })}
          placeholder="Overview Title"
          className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <textarea
          rows={2}
          value={admission.overviewDescription || ''}
          onChange={(e) => setAdmission({ ...admission, overviewDescription: e.target.value })}
          placeholder="Overview Description"
          className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
        />
      </form>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 font-sans">Admission Enquiries ({enquiries.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Parent</th>
                <th className="px-4 py-3 font-semibold">Contact</th>
                <th className="px-4 py-3 font-semibold">Division</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enquiries.map((enq) => (
                <tr key={enq._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{enq.studentName}</td>
                  <td className="px-4 py-3 text-slate-600">{enq.parentName}</td>
                  <td className="px-4 py-3 text-slate-600">
                    <div>{enq.phone}</div>
                    <div className="text-xs text-slate-400">{enq.email}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{enq.division}</td>
                  <td className="px-4 py-3">
                    <select
                      value={enq.status}
                      onChange={(e) => handleStatusChange(enq._id, e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-medium bg-white"
                    >
                      {['New', 'Contacted', 'Scheduled', 'Admitted', 'Closed'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setDeleteId(enq._id)} className="p-1.5 text-slate-500 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {enquiries.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">No enquiries submitted yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog open={Boolean(deleteId)} onConfirm={handleDeleteEnquiry} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
