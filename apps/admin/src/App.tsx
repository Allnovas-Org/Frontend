import FinancialWorkspace from "./rebuild/pages/FinancialWorkspace";
import Applications from "./rebuild/pages/Applications";
import RecruiterWorkspace from "./rebuild/pages/RecruiterWorkspace";
import DesignPlaceholder from "./rebuild/DesignPlaceholder";
import Students from "./rebuild/pages/Students";
import Freelancers from "./rebuild/pages/Freelancers";
import AddFreelancer from "./rebuild/pages/AddFreelancer";
import Projects from "./rebuild/pages/Projects";
import ProjectDetails from "./rebuild/pages/ProjectDetails";

import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "./layout/AdminLayout";
import RequireAdmin from "./auth/RequireAdmin";
import SignIn from "./auth/SignIn";
import SignUp from "./auth/SignUp";
import ForgotPassword from "./auth/ForgotPassword";
import EmailSent from "./auth/EmailSent";
import ResetPassword from "./auth/ResetPassword";





















function App() {
  return (
    <BrowserRouter>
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
              <DesignPlaceholder screen="PostProject" />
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
          <Route index element={<DesignPlaceholder screen="Dashboard" />} />
          <Route path="students" element={<Students />} />
          <Route path="freelancers" element={<Freelancers />} />
          <Route path="freelancers/add" element={<AddFreelancer />} />
          
<Route path="recruiters-clients" element={<RecruiterWorkspace key="overview" mode="overview" />} />
<Route path="recruiters-companies" element={<RecruiterWorkspace key="companies" mode="companies" />} />
<Route path="job-vacancy" element={<RecruiterWorkspace key="vacancies" mode="vacancies" />} />
<Route path="available-job" element={<RecruiterWorkspace key="available" mode="available" />} />

<Route path="projects" element={<Projects />} />
<Route path="jobs" element={<DesignPlaceholder screen="AdminJobs" />} />
<Route path="projects/:id" element={<ProjectDetails />} />

<Route path="courses" element={<DesignPlaceholder screen="LearningManagement" />} />
<Route path="applications" element={<Applications />} />
<Route path="course-payments" element={<FinancialWorkspace key="learning" mode="learning" />} />
<Route path="internships" element={<DesignPlaceholder screen="InternshipManagement" />} />
<Route path="freelancer-payments" element={<FinancialWorkspace key="freelancers" mode="freelancers" />} />
<Route path="profile" element={<DesignPlaceholder screen="Profile" />} />
<Route path="transactions" element={<FinancialWorkspace key="transactions" mode="transactions" />} />
<Route path="messages" element={<DesignPlaceholder screen="Messages" />} />
<Route path="certificates" element={<DesignPlaceholder screen="CertificateManagement" />} />
<Route path="settings" element={<DesignPlaceholder screen="Settings" />} />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
