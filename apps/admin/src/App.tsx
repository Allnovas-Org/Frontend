import { lazy, Suspense } from "react";





import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "./layout/AdminLayout";
import RequireAdmin from "./auth/RequireAdmin";
import SignIn from "./auth/SignIn";
import SignUp from "./auth/SignUp";
import ForgotPassword from "./auth/ForgotPassword";
import EmailSent from "./auth/EmailSent";
import ResetPassword from "./auth/ResetPassword";





















const Certificates = lazy(() => import("./rebuild/pages/Certificates"));
const Messages = lazy(() => import("./rebuild/pages/Messages"));
const FinancialWorkspace = lazy(() => import("./rebuild/pages/FinancialWorkspace"));
const Applications = lazy(() => import("./rebuild/pages/Applications"));
const RecruiterWorkspace = lazy(() => import("./rebuild/pages/RecruiterWorkspace"));
const Students = lazy(() => import("./rebuild/pages/Students"));
const Freelancers = lazy(() => import("./rebuild/pages/Freelancers"));
const AddFreelancer = lazy(() => import("./rebuild/pages/AddFreelancer"));
const Projects = lazy(() => import("./rebuild/pages/Projects"));
const ProjectDetails = lazy(() => import("./rebuild/pages/ProjectDetails"));
const Dashboard = lazy(() => import("./rebuild/pages/Dashboard"));
const CoursesManagement = lazy(() => import("./rebuild/pages/CoursesManagement"));
const Profile = lazy(() => import("./rebuild/pages/Profile"));

const Settings = lazy(() => import("./rebuild/pages/Settings"));
const Community = lazy(() => import("./rebuild/pages/Community"));
const SupportTickets = lazy(() => import("./rebuild/pages/SupportTickets"));
const Administration = lazy(() => import("./rebuild/pages/Administration"));

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={
        <div role="status" className="p-8 text-center text-sm text-gray-500">
          Loading admin page...
        </div>
      }>
      <Routes>
        <Route path="/" element={<Navigate to="/sign-in" replace />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/sign-up" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/email-sent" element={<EmailSent />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route
          path="/admin/post-project"
          element={
            <RequireAdmin>
              <Navigate to="/admin/projects?create=1" replace />
            </RequireAdmin>
          }
        />
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="students" element={<Students />} />
          <Route path="freelancers" element={<Freelancers />} />
          <Route path="freelancers/add" element={<AddFreelancer />} />
          
<Route path="recruiters-clients" element={<RecruiterWorkspace key="overview" mode="overview" />} />
<Route path="recruiters-companies" element={<RecruiterWorkspace key="companies" mode="companies" />} />
<Route path="job-vacancy" element={<RecruiterWorkspace key="vacancies" mode="vacancies" />} />
<Route path="available-job" element={<RecruiterWorkspace key="available" mode="available" />} />

<Route path="projects" element={<Projects />} />
<Route path="jobs" element={<Navigate to="/admin/recruiters-clients" replace />} />
<Route path="projects/:id" element={<ProjectDetails />} />

<Route path="courses" element={<CoursesManagement />} />
<Route path="applications" element={<Applications />} />
<Route path="course-payments" element={<FinancialWorkspace key="learning" mode="learning" />} />
<Route path="internships" element={<Navigate to="/admin/applications" replace />} />
<Route path="freelancer-payments" element={<FinancialWorkspace key="freelancers" mode="freelancers" />} />
<Route path="profile" element={<Profile />} />
<Route path="transactions" element={<FinancialWorkspace key="transactions" mode="transactions" />} />
<Route path="messages" element={<Messages />} />
<Route path="certificates" element={<Certificates />} />
<Route path="community" element={<Community />} />
<Route path="support" element={<SupportTickets />} />
<Route path="administration" element={<Administration />} />
<Route path="settings" element={<Settings />} />

        </Route>
      </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
