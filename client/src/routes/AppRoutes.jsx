import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from '../components/common/ProtectedRoute';
import LoadingSpinner from '../components/common/LoadingSpinner';

// Public Pages (Code-split with React.lazy)
const HomePage = lazy(() => import('../pages/public/HomePage'));
const ExplorePage = lazy(() => import('../pages/public/ExplorePage'));
const ExpoDetailPage = lazy(() => import('../pages/public/ExpoDetailPage'));
const ExhibitorsPage = lazy(() => import('../pages/public/ExhibitorsPage'));
const ExhibitorDetailPage = lazy(() => import('../pages/public/ExhibitorDetailPage'));
const AboutPage = lazy(() => import('../pages/public/AboutPage'));
const ContactPage = lazy(() => import('../pages/public/ContactPage'));
const FAQPage = lazy(() => import('../pages/public/FAQPage'));
const PrivacyPolicyPage = lazy(() => import('../pages/public/PrivacyPolicyPage'));
const TermsConditionsPage = lazy(() => import('../pages/public/TermsConditionsPage'));
const SupportPage = lazy(() => import('../pages/public/SupportPage'));

// Auth Pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import ExpoManagement from '../pages/admin/ExpoManagement';
import ExhibitorApplications from '../pages/admin/ExhibitorApplications';
import BoothManagement from '../pages/admin/BoothManagement';
import ScheduleManagement from '../pages/admin/ScheduleManagement';
import AttendeeManagement from '../pages/admin/AttendeeManagement';
import UserManagement from '../pages/admin/UserManagement';
import AdminMessages from '../pages/admin/AdminMessages';
import AdminAnalytics from '../pages/admin/AdminAnalytics';
import AdminFeedback from '../pages/admin/AdminFeedback';
import AdminSettings from '../pages/admin/AdminSettings';
import ExhibitorManagement from '../pages/admin/ExhibitorManagement';

// Organizer Pages
import OrganizerDashboard from '../pages/organizer/OrganizerDashboard';
import OrganizerExpos from '../pages/organizer/OrganizerExpos';
import OrganizerApplications from '../pages/organizer/OrganizerApplications';
import OrganizerSchedule from '../pages/organizer/OrganizerSchedule';
import OrganizerFloorPlan from '../pages/organizer/OrganizerFloorPlan';

// Exhibitor Pages
import ExhibitorDashboard from '../pages/exhibitor/ExhibitorDashboard';
import ExhibitorProfile from '../pages/exhibitor/ExhibitorProfile';
import BrowseExpos from '../pages/exhibitor/BrowseExpos';
import MyApplications from '../pages/exhibitor/MyApplications';
import BoothSelection from '../pages/exhibitor/BoothSelection';
import MyProducts from '../pages/exhibitor/MyProducts';
import StaffManagement from '../pages/exhibitor/StaffManagement';
import ExhibitorMessages from '../pages/exhibitor/ExhibitorMessages';
import ExhibitorNotifications from '../pages/exhibitor/ExhibitorNotifications';
import ExhibitorSettings from '../pages/exhibitor/ExhibitorSettings';

// Attendee Pages
import AttendeeDashboard from '../pages/attendee/AttendeeDashboard';
import ExploreExpos from '../pages/attendee/ExploreExpos';
import MyRegistrations from '../pages/attendee/MyRegistrations';
import ExhibitorDirectory from '../pages/attendee/ExhibitorDirectory';
import FloorPlan from '../pages/attendee/FloorPlan';
import MySchedule from '../pages/attendee/MySchedule';
import BookmarkedSessions from '../pages/attendee/BookmarkedSessions';
import AttendeeAppointments from '../pages/attendee/AttendeeAppointments';
import AttendeeMessages from '../pages/attendee/AttendeeMessages';
import AttendeeNotifications from '../pages/attendee/AttendeeNotifications';
import AttendeeFeedback from '../pages/attendee/AttendeeFeedback';
import AttendeeSettings from '../pages/attendee/AttendeeSettings';

// Shared User Profile
import UserProfilePage from '../pages/common/UserProfilePage';

// 404
import NotFoundPage from '../pages/NotFoundPage';

export const AppRoutes = () => {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
          <LoadingSpinner size="lg" text="Loading..." />
        </div>
      }
    >
      <Routes>
      {/* Public Pages with PublicLayout */}
      <Route
        path="/"
        element={
          <PublicLayout>
            <HomePage />
          </PublicLayout>
        }
      />
      <Route
        path="/explore"
        element={
          <PublicLayout>
            <ExplorePage />
          </PublicLayout>
        }
      />
      <Route
        path="/explore/:expoId"
        element={
          <PublicLayout>
            <ExpoDetailPage />
          </PublicLayout>
        }
      />
      <Route
        path="/expo/:slug"
        element={
          <PublicLayout>
            <ExpoDetailPage />
          </PublicLayout>
        }
      />
      <Route
        path="/exhibitors"
        element={
          <PublicLayout>
            <ExhibitorsPage />
          </PublicLayout>
        }
      />
      <Route
        path="/exhibitors/:id"
        element={
          <PublicLayout>
            <ExhibitorDetailPage />
          </PublicLayout>
        }
      />
      <Route
        path="/about"
        element={
          <PublicLayout>
            <AboutPage />
          </PublicLayout>
        }
      />
      <Route
        path="/contact"
        element={
          <PublicLayout>
            <ContactPage />
          </PublicLayout>
        }
      />
      <Route
        path="/faq"
        element={
          <PublicLayout>
            <FAQPage />
          </PublicLayout>
        }
      />
      <Route
        path="/privacy"
        element={
          <PublicLayout>
            <PrivacyPolicyPage />
          </PublicLayout>
        }
      />
      <Route
        path="/terms"
        element={
          <PublicLayout>
            <TermsConditionsPage />
          </PublicLayout>
        }
      />
      <Route
        path="/support"
        element={
          <PublicLayout>
            <SupportPage />
          </PublicLayout>
        }
      />

      {/* Auth Pages (Clean Standalone) */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

      {/* Admin Dashboard Protected Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="organizers" element={<UserManagement defaultRole="organizer" />} />
        <Route path="expos" element={<ExpoManagement />} />
        <Route path="exhibitors" element={<ExhibitorManagement />} />
        <Route path="applications" element={<ExhibitorApplications />} />
        <Route path="booths" element={<BoothManagement />} />
        <Route path="floor-plans" element={<BoothManagement />} />
        <Route path="schedules" element={<ScheduleManagement />} />
        <Route path="attendees" element={<AttendeeManagement />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="messages" element={<AdminMessages />} />
        <Route path="notifications" element={<AttendeeNotifications />} />
        <Route path="feedback" element={<AdminFeedback />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="profile" element={<UserProfilePage />} />
      </Route>

      {/* Organizer Dashboard Protected Routes */}
      <Route
        path="/organizer"
        element={
          <ProtectedRoute allowedRoles={['organizer']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<OrganizerDashboard />} />
        <Route path="dashboard" element={<OrganizerDashboard />} />
        <Route path="expos" element={<OrganizerExpos />} />
        <Route path="create-expo" element={<OrganizerExpos />} />
        <Route path="applications" element={<OrganizerApplications />} />
        <Route path="exhibitors" element={<ExhibitorManagement />} />
        <Route path="booths" element={<OrganizerFloorPlan />} />
        <Route path="floorplan" element={<OrganizerFloorPlan />} />
        <Route path="floor-plans" element={<OrganizerFloorPlan />} />
        <Route path="schedule" element={<OrganizerSchedule />} />
        <Route path="schedules" element={<OrganizerSchedule />} />
        <Route path="attendees" element={<AttendeeManagement />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="messages" element={<AdminMessages />} />
        <Route path="notifications" element={<AttendeeNotifications />} />
        <Route path="feedback" element={<AdminFeedback />} />
        <Route path="profile" element={<UserProfilePage />} />
        <Route path="settings" element={<UserProfilePage />} />
      </Route>

      {/* Exhibitor Dashboard Protected Routes */}
      <Route
        path="/exhibitor"
        element={
          <ProtectedRoute allowedRoles={['exhibitor']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ExhibitorDashboard />} />
        <Route path="dashboard" element={<ExhibitorDashboard />} />
        <Route path="company" element={<ExhibitorProfile />} />
        <Route path="browse-expos" element={<BrowseExpos />} />
        <Route path="apply" element={<BrowseExpos />} />
        <Route path="applications" element={<MyApplications />} />
        <Route path="booth-selection" element={<BoothSelection />} />
        <Route path="booth" element={<BoothSelection />} />
        <Route path="products" element={<MyProducts />} />
        <Route path="staff" element={<StaffManagement />} />
        <Route path="schedule" element={<ScheduleManagement />} />
        <Route path="documents" element={<ExhibitorSettings />} />
        <Route path="messages" element={<ExhibitorMessages />} />
        <Route path="notifications" element={<ExhibitorNotifications />} />
        <Route path="profile" element={<UserProfilePage />} />
        <Route path="settings" element={<ExhibitorSettings />} />
      </Route>

      {/* Attendee Dashboard Protected Routes */}
      <Route
        path="/attendee"
        element={
          <ProtectedRoute allowedRoles={['attendee']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AttendeeDashboard />} />
        <Route path="dashboard" element={<AttendeeDashboard />} />
        <Route path="explore" element={<ExploreExpos />} />
        <Route path="registrations" element={<MyRegistrations />} />
        <Route path="passes" element={<MyRegistrations />} />
        <Route path="exhibitors" element={<ExhibitorDirectory />} />
        <Route path="floor-plan" element={<FloorPlan />} />
        <Route path="schedule" element={<MySchedule />} />
        <Route path="bookmarked" element={<BookmarkedSessions />} />
        <Route path="session-registrations" element={<MySchedule />} />
        <Route path="appointments" element={<AttendeeAppointments />} />
        <Route path="messages" element={<AttendeeMessages />} />
        <Route path="notifications" element={<AttendeeNotifications />} />
        <Route path="feedback" element={<AttendeeFeedback />} />
        <Route path="profile" element={<UserProfilePage />} />
        <Route path="settings" element={<AttendeeSettings />} />
      </Route>

      {/* 404 Route */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </Suspense>
  );
};

export default AppRoutes;
