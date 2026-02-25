import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import LandingPage from "./pages/LandingPage";
import DashboardLayout from "@/components/DashboardLayout";
import PublicLayout from "@/components/PublicLayout";
import ErrorBoundary from "@/components/ErrorBoundary";

// Lazy load dashboard components for faster initial load
const MyForensicAuditor = lazy(() => import("./pages/dashboard/MyForensicAuditor"));
const Projects = lazy(() => import("./pages/dashboard/Projects"));
const Portfolio = lazy(() => import("./pages/dashboard/Portfolio"));
import ForensicAuditorCourses from "./pages/dashboard/ForensicCourses";
const CourseDetail = lazy(() => import("./pages/dashboard/CourseDetail"));
const CourseContent = lazy(() => import("./pages/dashboard/CourseContent"));
const ActiveCourses = lazy(() => import("./pages/dashboard/ActiveCourses"));
const ActiveCourseMilestone = lazy(() => import("./pages/dashboard/ActiveCourseMilestone"));
const Milestones = lazy(() => import("./pages/dashboard/Milestones"));
const CompletedTasks = lazy(() => import("./pages/dashboard/CompletedTasks"));
const Settings = lazy(() => import("./pages/dashboard/Settings"));
const TestPage = lazy(() => import("./pages/dashboard/TestPage"));
const UserEducation = lazy(() => import("./pages/dashboard/UserEducation"));
const UserExperience = lazy(() => import("./pages/dashboard/UserExperience"));
const EducationExperience = lazy(() => import("./pages/dashboard/EducationExperience"));

// Import all original marketing pages
import Index from "./pages/Index";
import AboutUs from "./pages/AboutUs";
import VisionMission from "./pages/VisionMission";
import ContactUs from "./pages/ContactUs";
import BlogAdmin from "./pages/BlogAdmin";
import Verification from "./pages/Verification";
import PlaceholderPage from "./pages/PlaceholderPage";
import BecomeMentor from "./pages/BecomeMentor";
import VerifiedMentors from "./pages/VerifiedMentors";
import NotFound from "./pages/NotFound";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import PaymentResponse from "./pages/PaymentResponse";
import ConfirmEmail from "./pages/ConfirmEmail";

const queryClient = new QueryClient();

// Helper to wrap pages with PublicLayout for marketing routes
const withPublicLayout = (Component: React.ComponentType<any>) => (
  <PublicLayout>
    <Component />
  </PublicLayout>
);

const AppRoutes = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-logo-gold border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Consolidated routes for both authenticated and non-authenticated users
  return (
    <Routes>
      {/* Marketing routes wrapped with PublicLayout */}
      <Route path="/" element={withPublicLayout(Index)} />

      {/* Authentication pages */}
      <Route path="/signin" element={<SignIn />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/confirm-email" element={<ConfirmEmail />} />

      {/* Payment response page for payment gateway redirects */}
      <Route path="/payment/response" element={<PaymentResponse />} />

      {/* Legacy login route redirects to signin for backward compatibility */}
      <Route path="/login" element={<Navigate to="/signin" replace />} />

      {/* Dashboard redirect for compatibility */}
      <Route path="/dashboard" element={<Navigate to="/forensic-app" replace />} />
      <Route path="/dashboard/*" element={<Navigate to="/forensic-app" replace />} />

      {/* Train Your Forensic Auditor app - conditional access based on authentication */}
      {user ? (
        <Route
          path="/forensic-app/*"
          element={
            <DashboardLayout>
              <ErrorBoundary>
              <Suspense fallback={
                <div className="flex items-center justify-center min-h-[50vh]">
                  <div className="w-8 h-8 border-2 border-logo-gold border-t-transparent rounded-full animate-spin"></div>
                </div>
              }>
                <Routes>
                  <Route path="/" element={<MyForensicAuditor />} />
                  <Route path="projects" element={<Projects />} />
                  <Route path="portfolio" element={<Portfolio />} />
                  <Route path="courses" element={<ForensicAuditorCourses />} />
                  <Route path="courses/:courseId" element={<CourseDetail />} />
                  <Route path="courses/:courseId/content" element={<CourseContent />} />
                  <Route path="education" element={<Navigate to="/forensic-app/resume" replace />} />
                  <Route path="experience" element={<Navigate to="/forensic-app/resume" replace />} />
                  <Route path="resume" element={<EducationExperience />} />
                  <Route path="active-courses" element={<ActiveCourses />} />
                  <Route path="active-courses/:courseId/milestone/:milestoneId" element={<ActiveCourseMilestone />} />
                  <Route path="milestones" element={<Milestones />} />
                  <Route path="completed-tasks" element={<CompletedTasks />} />
                  <Route path="settings" element={<Settings />} />
                  <Route path="test" element={<TestPage />} />
                </Routes>
              </Suspense>
              </ErrorBoundary>
            </DashboardLayout>
          }
        />
      ) : null}

      {/* Redirect unauthenticated users accessing any /forensic-app/* route to signin */}
      {!user && <Route path="/forensic-app/*" element={<Navigate to="/signin" replace />} />}

      {/* Marketing routes - accessible to all users */}
      <Route path="/marketing" element={withPublicLayout(Index)} />
      <Route path="/company/about" element={withPublicLayout(AboutUs)} />
      <Route path="/company/vision" element={withPublicLayout(VisionMission)} />
      <Route path="/mission" element={withPublicLayout(VisionMission)} />
      <Route path="/vision" element={withPublicLayout(VisionMission)} />
      <Route path="/contact" element={withPublicLayout(ContactUs)} />
      <Route path="/verification" element={withPublicLayout(Verification)} />
      <Route path="/become-a-mentor" element={withPublicLayout(BecomeMentor)} />
      <Route path="/verified-mentors" element={withPublicLayout(VerifiedMentors)} />

      {/* Blog Pages */}
      <Route
        path="/blog/future-of-personal-ai"
        element={
          <PublicLayout>
            <PlaceholderPage
              title="The Future of Personal AI"
              description="Why owning your AI skills matters more than renting AI tools from big tech companies."
            />
          </PublicLayout>
        }
      />
      <Route
        path="/blog/education-revolution"
        element={
          <PublicLayout>
            <PlaceholderPage
              title="Education Revolution"
              description="How AI skills are transforming careers and making learning truly personalized."
            />
          </PublicLayout>
        }
      />
      <Route
        path="/blog/enterprise-intelligence"
        element={
          <PublicLayout>
            <PlaceholderPage
              title="Enterprise Intelligence"
              description="How organizations can embody their vision and culture through AI proficiency."
            />
          </PublicLayout>
        }
      />

      {/* Legal Pages */}
      <Route
        path="/terms"
        element={
          <PublicLayout>
            <PlaceholderPage
              title="Terms of Service"
              description="Legal terms for using SkillGo services."
            />
          </PublicLayout>
        }
      />
      <Route
        path="/privacy"
        element={
          <PublicLayout>
            <PlaceholderPage
              title="Privacy Policy"
              description="How we protect and handle your personal and skill data."
            />
          </PublicLayout>
        }
      />

      {/* Admin Pages */}
      <Route path="/admin/blog" element={withPublicLayout(BlogAdmin)} />

      {/* Catch-all */}
      <Route path="*" element={withPublicLayout(NotFound)} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
