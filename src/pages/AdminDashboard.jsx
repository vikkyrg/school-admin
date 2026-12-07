import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Image,
  Users,
  GraduationCap,
  Trophy,
  Newspaper,
  CalendarDays,
  Megaphone,
  Calendar,
  FileText,
  ClipboardCheck,
  IndianRupee,
  ClipboardList,
  Mail,
  RefreshCw,
  ArrowRight,
  Clock,
  MapPin,
  AlertCircle,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { admin } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/dashboard/stats');
      if (res.data?.success) {
        setData(res.data.data);
        setLastUpdated(new Date());
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const counts = data?.counts || {};
  const totalEnquiries =
    (counts.admissionEnquiries?.total ?? 0) + (counts.generalEnquiries?.total ?? 0);
  const totalNewEnquiries =
    (counts.admissionEnquiries?.newCount ?? 0) + (counts.generalEnquiries?.newCount ?? 0);

  const statCards = [
    { label: 'Total Gallery Images', value: counts.gallery?.total ?? 0, icon: Image, to: '/admin/gallery', color: 'bg-emerald-50 text-emerald-700' },
    { label: 'Total Staff Members', value: counts.staff?.total ?? 0, icon: Users, to: '/admin/staff', color: 'bg-blue-50 text-blue-700' },
    { label: 'Total Alumni', value: counts.alumni?.total ?? 0, icon: GraduationCap, to: '/admin/alumni', color: 'bg-indigo-50 text-indigo-700' },
    { label: 'Total Achievements', value: counts.achievements?.total ?? 0, icon: Trophy, to: '/admin/achievements/academic', color: 'bg-amber-50 text-amber-700' },
    { label: 'Total News Articles', value: counts.news?.total ?? 0, icon: Newspaper, to: '/admin/news-events/news', color: 'bg-sky-50 text-sky-700' },
    { label: 'Total Events', value: counts.events?.total ?? 0, icon: CalendarDays, to: '/admin/news-events/events', color: 'bg-purple-50 text-purple-700' },
    { label: 'Total Announcements', value: counts.announcements?.total ?? 0, icon: Megaphone, to: '/admin/news-events/announcements', color: 'bg-rose-50 text-rose-700' },
    { label: 'Total Calendar Events', value: counts.calendar?.total ?? 0, icon: Calendar, to: '/admin/news-events/calendar', color: 'bg-teal-50 text-teal-700' },
    { label: 'Total Uploaded Files', value: counts.files?.total ?? 0, icon: FileText, to: '/admin/files', color: 'bg-slate-100 text-slate-700' },
    { label: 'Admission Eligibility', value: counts.eligibility?.total ?? 0, icon: ClipboardCheck, to: '/admin/admission-eligibility', color: 'bg-cyan-50 text-cyan-700' },
    { label: 'Fee Structure Records', value: counts.feeStructure?.total ?? 0, icon: IndianRupee, to: '/admin/fee-structure', color: 'bg-lime-50 text-lime-700' },
    {
      label: 'Total Enquiries',
      value: totalEnquiries,
      sub: `${totalNewEnquiries} new (${counts.admissionEnquiries?.newCount ?? 0} Adm • ${counts.generalEnquiries?.newCount ?? 0} Gen)`,
      icon: Mail,
      to: '/admin/admission-enquiries',
      color: 'bg-orange-50 text-orange-700',
    },
  ];

  const quickActions = [
    { label: 'Upload Gallery Image', icon: Image, to: '/admin/gallery' },
    { label: 'Add Staff Member', icon: Users, to: '/admin/staff' },
    { label: 'Add Alumni', icon: GraduationCap, to: '/admin/alumni' },
    { label: 'Add Achievement', icon: Trophy, to: '/admin/achievements/academic' },
    { label: 'Add News', icon: Newspaper, to: '/admin/news-events/news' },
    { label: 'Add Event', icon: CalendarDays, to: '/admin/news-events/events' },
    { label: 'Add Announcement', icon: Megaphone, to: '/admin/news-events/announcements' },
    { label: 'Upload PDF File', icon: FileText, to: '/admin/files' },
    { label: 'View Admission Enquiries', icon: ClipboardList, to: '/admin/admission-enquiries' },
    { label: 'View General Enquiries', icon: Mail, to: '/admin/general-enquiries' },
  ];

  const trend = data?.enquiryTrend || [];
  const maxTrend = Math.max(1, ...trend.map((t) => t.admission + t.general));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-sans">Dashboard Overview</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Welcome back, {admin?.name || 'Administrator'}. Here&apos;s what&apos;s happening across your Stracey Memorial website.
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            {lastUpdated && ` • Last updated ${lastUpdated.toLocaleTimeString('en-IN')}`}
          </p>
        </div>
        <button
          onClick={fetchStats}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#234E78] text-white text-sm font-semibold hover:bg-[#17344E] disabled:opacity-60 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Dashboard
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 12 Statistics Cards */}
      {loading && !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-slate-200/70 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                to={card.to}
                className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md hover:border-[#C9A66B] transition-all flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500 truncate">{card.label}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{card.value}</p>
                  {card.sub && <p className="text-[11px] text-slate-400 mt-0.5 truncate">{card.sub}</p>}
                </div>
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Enquiry Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Admission Enquiries */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Admission Enquiries</h2>
              <p className="text-xs text-slate-500">
                {counts.admissionEnquiries?.total ?? 0} total • {counts.admissionEnquiries?.newCount ?? 0} new
              </p>
            </div>
            <Link to="/admin/admission-enquiries" className="text-xs font-semibold text-[#234E78] hover:underline inline-flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {data?.recentAdmissionEnquiries?.length ? (
            <div className="divide-y divide-slate-100">
              {data.recentAdmissionEnquiries.map((enq) => (
                <Link key={enq._id} to="/admin/admission-enquiries" className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 px-2 rounded-lg transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {enq.parentName} <span className="font-normal text-slate-500">({enq.studentName})</span>
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {enq.applyingClass} • {enq.phone}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 shrink-0">
                    {enq.status}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-8 text-center">No admission enquiries received yet.</p>
          )}
        </div>

        {/* General Enquiries */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">General Enquiries</h2>
              <p className="text-xs text-slate-500">
                {counts.generalEnquiries?.total ?? 0} total • {counts.generalEnquiries?.newCount ?? 0} new
              </p>
            </div>
            <Link to="/admin/general-enquiries" className="text-xs font-semibold text-[#234E78] hover:underline inline-flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {data?.recentGeneralEnquiries?.length ? (
            <div className="divide-y divide-slate-100">
              {data.recentGeneralEnquiries.map((enq) => (
                <Link key={enq._id} to="/admin/general-enquiries" className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 px-2 rounded-lg transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{enq.name}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {enq.department} • {enq.subject}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 shrink-0">
                    {enq.status}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-8 text-center">No general enquiries received yet.</p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.label}
                to={action.to}
                className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-[#17344E] hover:text-white hover:border-[#17344E] transition-colors text-xs font-semibold text-slate-700"
              >
                <Icon className="w-4 h-4 shrink-0 text-[#C9A66B]" />
                <span className="truncate">{action.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Website Updates & Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">Recent Website Updates</h2>
          {data?.recentUpdates?.length ? (
            <div className="divide-y divide-slate-100">
              {data.recentUpdates.map((item) => (
                <Link key={`${item.category}-${item.id}`} to={item.to} className="py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 px-2 rounded-lg">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{item.title}</p>
                    <p className="text-xs text-slate-500">
                      {item.category} • {new Date(item.date).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${item.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                    {item.isActive ? 'Active' : 'Inactive'}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-8 text-center">No recent updates yet.</p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Upcoming Events</h2>
            <Link to="/admin/news-events/events" className="text-xs font-semibold text-[#234E78] hover:underline inline-flex items-center gap-1">
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {data?.upcomingEvents?.length ? (
            <div className="divide-y divide-slate-100">
              {data.upcomingEvents.map((ev) => (
                <div key={ev._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{ev.title}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>{new Date(ev.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      {ev.time && <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {ev.time}</span>}
                      {ev.venue && <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {ev.venue}</span>}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 shrink-0">
                    {ev.category}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-8 text-center">No upcoming events scheduled.</p>
          )}
        </div>
      </div>

      {/* Visual Analytics & Website Content Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 7-Day Enquiry Trend */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Enquiries (Last 7 Days)</h2>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-[#234E78]" /> Admission</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-[#C9A66B]" /> General</span>
            </div>
          </div>
          {trend.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">No enquiry data available.</p>
          ) : (
            <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
              {trend.map((day) => {
                const admH = Math.round((day.admission / maxTrend) * 100);
                const genH = Math.round((day.general / maxTrend) * 100);
                return (
                  <div key={day.date} className="flex flex-col items-center gap-1 h-full justify-end">
                    <div className="w-full flex items-end justify-center gap-1 h-24">
                      <div className="w-2.5 bg-[#234E78] rounded-t" style={{ height: `${Math.max(admH, day.admission ? 10 : 2)}%` }} title={`Admission: ${day.admission}`} />
                      <div className="w-2.5 bg-[#C9A66B] rounded-t" style={{ height: `${Math.max(genH, day.general ? 10 : 2)}%` }} title={`General: ${day.general}`} />
                    </div>
                    <span className="text-[10px] text-slate-500">{day.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Website Content Summary */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
          <h2 className="text-base font-bold text-slate-900">Website Content Summary</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {[
              { name: 'Gallery', obj: counts.gallery },
              { name: 'Staff', obj: counts.staff },
              { name: 'Alumni', obj: counts.alumni },
              { name: 'Achievements', obj: counts.achievements },
              { name: 'News', obj: counts.news },
              { name: 'Events', obj: counts.events },
              { name: 'Announcements', obj: counts.announcements },
              { name: 'Calendar', obj: counts.calendar },
              { name: 'Files / PDFs', obj: counts.files },
            ].map((row) => (
              <div key={row.name} className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <p className="font-semibold text-slate-800">{row.name}</p>
                <p className="text-slate-500 mt-0.5">
                  <span className="font-bold text-[#234E78]">{row.obj?.active ?? 0}</span> active / {row.obj?.total ?? 0} total
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
