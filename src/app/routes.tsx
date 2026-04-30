import { createBrowserRouter, Navigate } from "react-router";
import { Layout } from "./components/Layout";
import { Login } from "./components/Login";
import { ProtectedRoute } from "./components/ProtectedRoute";

// ── Student pages ──
import { StudentDashboard } from "./components/StudentDashboard";
import { ApplicationTracker } from "./components/ApplicationTracker";
import { SkillGapAnalyzer } from "./components/SkillGapAnalyzer";
import { JobsListing } from "./components/JobsListing";
import { CareerTimeline } from "./components/CareerTimeline";
import { NegotiationAssistant } from "./components/NegotiationAssistant";
import { CommunityBoard } from "./components/CommunityBoard";
import { ProfileDNA } from "./components/ProfileDNA";

// ── Recruiter pages ──
import { RecruiterDashboard } from "./components/RecruiterDashboard";
import { PostJob } from "./components/recruiter/PostJob";
import { ManageJobs } from "./components/recruiter/ManageJobs";
import { RecruiterApplications } from "./components/recruiter/RecruiterApplications";
import { CandidateSearch } from "./components/recruiter/CandidateSearch";
import { HiringAnalytics } from "./components/recruiter/HiringAnalytics";

// ── Admin pages ──
import { AdminDashboard } from "./components/AdminDashboard";
import { StudentManager } from "./components/admin/StudentManager";
import { CompanyManager } from "./components/admin/CompanyManager";
import { AdminApplications } from "./components/admin/AdminApplications";
import { AdminJobs } from "./components/admin/AdminJobs";
import { PlacementReports } from "./components/admin/PlacementReports";
import { SystemSettings } from "./components/admin/SystemSettings";

export const router = createBrowserRouter([
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      // ── Student routes ──
      { index: true, Component: StudentDashboard },
      { path: "applications", Component: ApplicationTracker },
      { path: "analytics", Component: SkillGapAnalyzer },
      { path: "community", Component: CommunityBoard },
      { path: "jobs", Component: JobsListing },
      { path: "profile", Component: ProfileDNA },
      { path: "career-timeline", Component: CareerTimeline },
      { path: "negotiation", Component: NegotiationAssistant },

      // ── Recruiter routes ──
      { path: "recruiter", Component: RecruiterDashboard },
      { path: "recruiter/post-job", Component: PostJob },
      { path: "recruiter/manage-jobs", Component: ManageJobs },
      { path: "recruiter/applications", Component: RecruiterApplications },
      { path: "recruiter/candidates", Component: CandidateSearch },
      { path: "recruiter/analytics", Component: HiringAnalytics },

      // ── Admin routes ──
      { path: "admin", Component: AdminDashboard },
      { path: "admin/students", Component: StudentManager },
      { path: "admin/companies", Component: CompanyManager },
      { path: "admin/applications", Component: AdminApplications },
      { path: "admin/jobs", Component: AdminJobs },
      { path: "admin/reports", Component: PlacementReports },
      { path: "admin/settings", Component: SystemSettings },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);