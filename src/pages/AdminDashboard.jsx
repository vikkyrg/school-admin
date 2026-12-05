import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Image,
  Calendar,
  Megaphone,
  ClipboardList,
  GraduationCap,
  Plus,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import api from '../services/api';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard');
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#234E78]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
        {error}
      </div>
    );
  }

  const stats = data?.stats || {};
  const cards = [
    { label: 'New Enquiries', value: stats.newEnquiriesCount ?? 0, total: `${stats.enquiriesCount ?? 0} total`, icon: ClipboardList, color: 'bg-amber-50 text-amber-700', to: '/admin/admissions' },
    { label: 'Faculty Members', value: stats.facultyCount ?? 0, icon: Users, color: 'bg-blue-50 text-blue-700', to: '/admin/faculty' },
    { label: 'Gallery Images', value: stats.galleryCount ?? 0, icon: Image, color: 'bg-emerald-50 text-emerald-700', to: '/admin/gallery' },
    { label: 'Events', value: stats.eventsCount ?? 0, icon: Calendar, color: 'bg-purple-50 text-purple-700', to: '/admin/events' },
    { label: 'Announcements', value: stats.announcementsCount ?? 0, icon: Megaphone, color: 'bg-rose-50 text-rose-700', to: '/admin/announcements' },
    { label: 'Academic Divisions', value: stats.academicsCount ?? 0, icon: GraduationCap, color: 'bg-indigo-50 text-indigo-700', to: '/admin/academics' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-sans">Dashboard Overview</h1>
          <p className="text-sm text-slate-500">Manage Stracey Memorial website content, enquiries, and media.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/announcements"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#234E78] text-white text-sm font-medium hover:bg-[#17344E]"
          >
            <Plus className="w-4 h-4" />
            <span>New Announcement</span>
          </Link>
          <Link
            to="/admin/events"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50"
          >
            <Plus className="w-4 h-4" />
            <span>Add Event</span>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow flex items-center justify-between"
            >
              <div>
                <p className="text-sm font-medium text-slate-500">{card.label}</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{card.value}</p>
                {card.total && <p className="text-xs text-slate-400 mt-0.5">{card.total}</p>}
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Enquiries & Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 font-sans">Recent Admission Enquiries</h2>
            <Link to="/admin/admissions" className="text-xs font-medium text-[#234E78] hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {data?.recentEnquiries?.length ? (
            <div className="divide-y divide-slate-100">
              {data.recentEnquiries.map((enq) => (
                <div key={enq._id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{enq.studentName}</p>
                    <p className="text-xs text-slate-500">{enq.division} • {enq.phone}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                    {enq.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-6 text-center">No enquiries received yet.</p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 font-sans">Upcoming Events</h2>
            <Link to="/admin/events" className="text-xs font-medium text-[#234E78] hover:underline flex items-center gap-1">
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {data?.upcomingEvents?.length ? (
            <div className="divide-y divide-slate-100">
              {data.upcomingEvents.map((ev) => (
                <div key={ev._id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{ev.title}</p>
                    <p className="text-xs text-slate-500">{ev.displayDate || new Date(ev.date).toLocaleDateString()} • {ev.location}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                    {ev.category}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-6 text-center">No upcoming events scheduled.</p>
          )}
        </div>
      </div>
    </div>
  );
}
