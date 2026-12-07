import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Eye,
  Trash2,
  Loader2,
  X,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
} from 'lucide-react';
import api from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';

const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'follow-up-required', label: 'Follow-up Required' },
  { value: 'application-in-progress', label: 'Application In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'rejected', label: 'Rejected' },
];

export default function AdminAdmissionEnquiries() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');
  const [selectedItem, setSelectedItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/admission-enquiries');
      if (res.data.success) setItems(res.data.data || []);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load admission enquiries.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      const res = await api.patch(`/admin/admission-enquiries/${id}/status`, { status });
      if (res.data.success) {
        setItems((prev) => prev.map((it) => (it._id === id ? { ...it, status } : it)));
        if (selectedItem?._id === id) {
          setSelectedItem((prev) => ({ ...prev, status }));
        }
        setFeedback({ type: 'success', message: 'Admission enquiry status updated.' });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update status.',
      });
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/admin/admission-enquiries/${deleteId}`);
      setDeleteId(null);
      if (selectedItem?._id === deleteId) setSelectedItem(null);
      setFeedback({ type: 'success', message: 'Admission enquiry deleted.' });
      fetchItems();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete admission enquiry.',
      });
    }
  };

  const classes = useMemo(() => {
    const set = new Set(items.map((i) => i.applyingClass).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((item) => {
      const matchesSearch =
        !q ||
        item.parentName?.toLowerCase().includes(q) ||
        item.studentName?.toLowerCase().includes(q) ||
        item.phone?.toLowerCase().includes(q) ||
        item.email?.toLowerCase().includes(q);
      const matchesClass = classFilter === 'All' || item.applyingClass === classFilter;
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      return matchesSearch && matchesClass && matchesStatus;
    });

    return [...list].sort((a, b) => {
      const da = new Date(a.createdAt).getTime();
      const db = new Date(b.createdAt).getTime();
      return sortOrder === 'newest' ? db - da : da - db;
    });
  }, [items, search, classFilter, statusFilter, sortOrder]);

  const summary = useMemo(
    () => ({
      total: items.length,
      newCount: items.filter((i) => i.status === 'new').length,
      contacted: items.filter((i) => i.status === 'contacted').length,
      followUp: items.filter((i) => i.status === 'follow-up-required').length,
      inProgress: items.filter((i) => i.status === 'application-in-progress').length,
      completed: items.filter((i) => i.status === 'completed').length,
    }),
    [items]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 font-sans">Admission Enquiries</h1>
        <p className="text-sm text-slate-500">
          Manage student admission enquiries submitted through the Online Admission Enquiry form.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total', value: summary.total, color: 'text-slate-900' },
          { label: 'New', value: summary.newCount, color: 'text-blue-600' },
          { label: 'Contacted', value: summary.contacted, color: 'text-indigo-600' },
          { label: 'Follow-up', value: summary.followUp, color: 'text-amber-600' },
          { label: 'In Progress', value: summary.inProgress, color: 'text-purple-600' },
          { label: 'Completed', value: summary.completed, color: 'text-emerald-600' },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <p className="text-xs font-medium text-slate-500">{card.label}</p>
            <p className={`text-2xl font-bold mt-1 ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {feedback.message && (
        <div
          className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm border ${
            feedback.type === 'error'
              ? 'bg-red-50 text-red-700 border-red-200'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback({ type: '', message: '' })} className="p-1 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by parent, student, phone, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        >
          {classes.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Classes / Divisions' : c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        >
          <option value="All">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-7 h-7 animate-spin text-[#234E78]" />
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 text-sm">
          <ClipboardList className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          No admission enquiries found.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4 w-12">#</th>
                  <th className="py-3.5 px-4">Parent / Guardian</th>
                  <th className="py-3.5 px-4">Student Name</th>
                  <th className="py-3.5 px-4">Phone</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Applying Class</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredItems.map((item, idx) => (
                  <tr key={item._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{item.parentName}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">{item.studentName}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{item.phone}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{item.email}</td>
                    <td className="py-3 px-4 text-xs font-medium text-[#234E78]">
                      {item.applyingClass}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item._id, e.target.value)}
                        className="px-2 py-1 rounded-md border border-slate-200 text-xs font-semibold bg-white"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3">
                        <button
                          onClick={() => setSelectedItem(item)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#234E78] hover:underline cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                        <button
                          onClick={() => setDeleteId(item._id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Admission Enquiry Details</h2>
              <button onClick={() => setSelectedItem(null)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs font-semibold text-slate-500">Parent / Guardian</span>
                  <p className="font-medium text-slate-900">{selectedItem.parentName}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500">Student Full Name</span>
                  <p className="font-medium text-slate-900">{selectedItem.studentName}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs font-semibold text-slate-500">Phone Number</span>
                  <p className="text-slate-800">{selectedItem.phone}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500">Email Address</span>
                  <p className="text-slate-800">{selectedItem.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs font-semibold text-slate-500">Applying Class</span>
                  <p className="font-semibold text-[#234E78]">{selectedItem.applyingClass}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500">Submitted</span>
                  <p className="text-slate-800">
                    {new Date(selectedItem.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500">
                  Current / Previous School
                </span>
                <p className="text-slate-800">{selectedItem.previousSchool || '—'}</p>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500">
                  Residential Address in Bengaluru
                </span>
                <p className="text-slate-800">{selectedItem.residentialAddress || '—'}</p>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500">
                  Specific Questions or Special Requests
                </span>
                <p className="mt-1 p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 whitespace-pre-wrap">
                  {selectedItem.specialRequests || '—'}
                </p>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 rounded-lg bg-slate-100 text-sm font-medium cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
