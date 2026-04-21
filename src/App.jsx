import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import ProtectedRoute from './auth/ProtectedRoute'
import Navbar from './components/Navbar'

import Login from './pages/Login'
import Signup from './pages/Signup'
import LandingPage from './pages/LandingPage'
import AdminDashboard from './pages/AdminDashboard'
import BatchWizard from './pages/BatchWizard'
import AdmissionsControlPanel from './pages/AdmissionsControlPanel'
import AdmissionsDashboard from './pages/AdmissionsDashboard'
import PublicAdmissionsPage from './pages/PublicAdmissionsPage'
import StudentApplicationWizard from './pages/StudentApplicationWizard'
import ApplicationSuccess from './pages/ApplicationSuccess'
import JoinUniversity from './pages/JoinUniversity'
import CounselorPortal from './pages/CounselorPortal'
import CounselingDashboard from './pages/CounselingDashboard'
import FacultyDashboard from './pages/FacultyDashboard'
import FacultyCourses from './pages/FacultyCourses'
import FacultyAttendance from './pages/FacultyAttendance'
import StudentDashboard from './pages/StudentDashboard'
import StudentApply from './pages/StudentApply'
import StudentEnroll from './pages/StudentEnroll'
import StudentExam from './pages/StudentExam'
import FacultyRecruitmentLanding from './pages/FacultyRecruitmentLanding'
import FacultyApplicationForm from './pages/FacultyApplicationForm'
import EntranceExamPortal from './pages/EntranceExamPortal'
import ExamScheduleDashboard from './pages/ExamScheduleDashboard'
import Settings from './pages/Settings'
import AdaptivePipeline from './pages/AdaptivePipeline'
import ConversationalAdmission from './pages/ConversationalAdmission'
import ApplicantDashboard from './pages/ApplicantDashboard'

/** Pages wrapped in the global Navbar */
function WithNavbar() {
    return (
        <div className="min-h-screen bg-gray-950">
            <Navbar />
            <Outlet />
        </div>
    )
}

/** Pages that manage their own full-screen layout (no Navbar) */
function NoNavbar() {
    return <Outlet />
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    {/* ── Root ─────────────────────────────────────────── */}
                    <Route path="/" element={<LandingPage />} />

                    {/* ── Full-screen pages (own layout) ───────────────── */}
                    <Route element={<NoNavbar />}>
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<Signup />} />
                        <Route
                            path="/admin/dashboard"
                            element={
                                <ProtectedRoute role="ADMIN">
                                    <AdminDashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/batch/create"
                            element={
                                <ProtectedRoute role="ADMIN">
                                    <BatchWizard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/batch/:id/edit"
                            element={
                                <ProtectedRoute role="ADMIN">
                                    <BatchWizard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/batch/:id/control-panel"
                            element={
                                <ProtectedRoute role="ADMIN">
                                    <AdmissionsControlPanel />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/batch/:id/admissions"
                            element={
                                <ProtectedRoute role="ADMIN">
                                    <AdmissionsDashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/batch/:id/counseling"
                            element={
                                <ProtectedRoute roles={['ADMIN']}>
                                    <CounselingDashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/academic-exams"
                            element={
                                <ProtectedRoute role="ADMIN">
                                    <ExamScheduleDashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/settings"
                            element={
                                <ProtectedRoute role="ADMIN">
                                    <Settings />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/adaptive-pipeline"
                            element={
                                <ProtectedRoute role="ADMIN">
                                    <AdaptivePipeline />
                                </ProtectedRoute>
                            }
                        />
                        <Route path="/apply/:batchCode" element={<PublicAdmissionsPage />} />
                        <Route path="/apply/:batchCode/form" element={<StudentApplicationWizard />} />
                        <Route path="/apply/:batchCode/chat/:applicationId" element={<ConversationalAdmission />} />
                        <Route path="/apply/success/:id" element={<ApplicationSuccess />} />
                        <Route path="/applicant/:batchCode/dashboard" element={<ApplicantDashboard />} />
                        <Route path="/applicant/dashboard" element={<ApplicantDashboard />} />
                        <Route path="/exams/entrance-exam" element={<EntranceExamPortal />} />

                        {/* Faculty Recruitment Flow */}
                        <Route path="/faculty-recruitment" element={<FacultyRecruitmentLanding />} />
                        <Route path="/faculty-recruitment/apply" element={<FacultyApplicationForm />} />

                        {/* Counselor Portal */}
                        <Route path="/join-university" element={<ProtectedRoute role="COUNSELOR"><JoinUniversity /></ProtectedRoute>} />
                        <Route
                            path="/counselor"
                            element={
                                <ProtectedRoute role="COUNSELOR">
                                    <CounselorPortal />
                                </ProtectedRoute>
                            }
                        >
                            <Route path="dashboard/:id" element={<CounselingDashboard />} />
                        </Route>
                    </Route>

                    {/* ── Faculty Portal (own sidebar, no global navbar) ── */}
                    <Route element={<NoNavbar />}>
                        <Route
                            path="/faculty/dashboard"
                            element={
                                <ProtectedRoute role="FACULTY">
                                    <FacultyDashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/faculty/courses"
                            element={
                                <ProtectedRoute role="FACULTY">
                                    <FacultyCourses />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/faculty/attendance"
                            element={
                                <ProtectedRoute role="FACULTY">
                                    <FacultyAttendance />
                                </ProtectedRoute>
                            }
                        />
                    </Route>

                    {/* ── Student Portal (own sidebar, no global navbar) ── */}
                    <Route element={<NoNavbar />}>
                        <Route
                            path="/student/dashboard"
                            element={
                                <ProtectedRoute role="STUDENT">
                                    <StudentDashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/student/enroll"
                            element={
                                <ProtectedRoute role="STUDENT">
                                    <StudentEnroll />
                                </ProtectedRoute>
                            }
                        />
                    </Route>

                    {/* ── Exam Portal (student, direct access with JWT) ── */}
                    <Route element={<NoNavbar />}>
                        <Route path="/exam/:offeringId" element={<StudentExam />} />
                    </Route>

                    {/* ── Catch-all ────────────────────────────────────── */}
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    )
}
