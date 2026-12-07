import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

import AdminLogin from './pages/AdminLogin';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboard from './pages/AdminDashboard';
import AdminHomepage from './pages/AdminHomepage';
import AdminAbout from './pages/AdminAbout';
import AdminAcademics from './pages/AdminAcademics';
import AdminFaculty from './pages/AdminFaculty';
import AdminGallery from './pages/AdminGallery';
import AdminAdmissionEligibility from './pages/AdminAdmissionEligibility';
import AdminFeeStructure from './pages/AdminFeeStructure';
import AdminFiles from './pages/AdminFiles';
import AdminAlumni from './pages/AdminAlumni';
import AdminNews from './pages/AdminNews';
import AdminEventsNew from './pages/AdminEvents';
import AdminAnnouncementsNew from './pages/AdminAnnouncements';
import AdminCalendar from './pages/AdminCalendar';
import AdminStaff from './pages/AdminStaff';
import AdminAchievements from './pages/AdminAchievements';
import AdminGeneralEnquiries from './pages/AdminGeneralEnquiries';
import AdminAdmissionEnquiries from './pages/AdminAdmissionEnquiries';
import AdminEvents from './pages/AdminEvents';
import AdminAnnouncements from './pages/AdminAnnouncements';
import AdminAdmissions from './pages/AdminAdmissions';
import AdminContact from './pages/AdminContact';
import AdminSettings from './pages/AdminSettings';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="pages" element={<AdminHomepage />} />
            <Route path="about" element={<AdminAbout />} />
            <Route path="academics" element={<AdminAcademics />} />
            <Route path="faculty" element={<AdminFaculty />} />
            <Route path="gallery" element={<AdminGallery />} />
            <Route path="staff" element={<AdminStaff />} />
            <Route path="admission-eligibility" element={<AdminAdmissionEligibility />} />
            <Route path="fee-structure" element={<AdminFeeStructure />} />
            <Route path="files" element={<AdminFiles />} />
            <Route path="alumni" element={<AdminAlumni />} />
            <Route path="news-events/news" element={<AdminNews />} />
            <Route path="news-events/events" element={<AdminEventsNew />} />
            <Route path="news-events/announcements" element={<AdminAnnouncementsNew />} />
            <Route path="news-events/calendar" element={<AdminCalendar />} />
            <Route path="general-enquiries" element={<AdminGeneralEnquiries />} />
            <Route path="admission-enquiries" element={<AdminAdmissionEnquiries />} />
            <Route path="achievements/academic" element={<AdminAchievements category="academic" />} />
            <Route path="achievements/cultural" element={<AdminAchievements category="cultural" />} />
            <Route path="achievements/sports" element={<AdminAchievements category="sports" />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="announcements" element={<AdminAnnouncements />} />
            <Route path="admissions" element={<AdminAdmissions />} />
            <Route path="contact" element={<AdminContact />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Route>
        <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  );
}
