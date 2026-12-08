import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './views/HomeLive';
import Auth from './views/Auth';
import Courses from './views/Courses';
import CourseDetails from './views/CourseDetails';
import MyLearning from './views/MyLearning';
import WatchLesson from './views/WatchLesson';
import Profile from './views/Profile';
import AdminDashboard from './views/AdminDashboardEduFlow';
import AdminCourses from './views/AdminCourses';
import AdminLessons from './views/AdminLessons';
import AdminUsers from './views/AdminUsers';
import AdminMessages from './views/AdminMessages';
import AdminEnrollments from './views/AdminEnrollments';
import AdminCourseMaterials from './views/AdminCourseMaterials';
import AdminNotifications from './views/AdminNotifications';
import AdminUniversityModules from './views/AdminUniversityModules';
import UniversityModules from './views/UniversityModules';
import Messages from './views/Messages';
import AiTutor from './views/AiTutor';
import FloatingAiWidget from './components/FloatingAiWidget';
import AdminLayout from './components/AdminShell';
import Contact from './views/Contact';
import About from './views/About';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import VerifyCertificate from './views/VerifyCertificate';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider } from './context/ToastContext';
import { useAuth } from './context/useAuth';

const HomeRedirect = () => {
    const { user } = useAuth();
    if (user?.role === 'admin') return <Navigate to="/admin" replace />;
    return <Home />;
};

const AppLayout = () => {
    const location = useLocation();
    const shouldHideNavbar =
        location.pathname.startsWith('/admin') ||
        location.pathname === '/login' ||
        location.pathname === '/register';
    // Show footer only on the homepage as requested
    const showFooter = location.pathname === '/';

    const isDark = location.pathname === '/messages' || location.pathname === '/ai-tutor';

    useEffect(() => {
        if (isDark) {
            document.body.style.backgroundColor = '#000000';
            document.documentElement.style.backgroundColor = '#000000';
        } else {
            document.body.style.backgroundColor = '#ffffff';
            document.documentElement.style.backgroundColor = '#ffffff';
        }
    }, [isDark]);

    return (
        <div className="app-shell" style={{ backgroundColor: isDark ? '#000000' : '#ffffff', minHeight: '100vh' }}>
            {!shouldHideNavbar && <Navbar />}
            <main key={location.pathname} className="page-transition-wrapper" style={{ minHeight: '100%' }}>
                <Routes location={location}>
                    <Route path="/" element={<HomeRedirect />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/courses/:id" element={<CourseDetails />} />
                <Route path="/verify/:id" element={<VerifyCertificate />} />
                <Route path="/ai-tutor" element={<AiTutor />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/about" element={<About />} />
                <Route path="/login" element={<Auth />} />
                <Route path="/register" element={<Auth />} />

                <Route
                    path="/my-learning"
                    element={
                        <ProtectedRoute>
                            <MyLearning />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/university-modules"
                    element={
                        <ProtectedRoute>
                            <UniversityModules />
                        </ProtectedRoute>
                    }
                />
                <Route path="/university" element={<Navigate to="/university-modules" replace />} />

                <Route
                    path="/watch/:id"
                    element={
                        <ProtectedRoute>
                            <WatchLesson />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/messages"
                    element={
                        <ProtectedRoute>
                            <Messages />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin"
                    element={
                        <AdminRoute>
                            <AdminLayout />
                        </AdminRoute>
                    }
                >
                    <Route index element={<AdminDashboard />} />
                    <Route path="courses" element={<AdminCourses />} />
                    <Route path="lessons" element={<AdminLessons />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="messages" element={<AdminMessages />} />
                    <Route path="enrollments" element={<AdminEnrollments />} />
                    <Route path="materials" element={<AdminCourseMaterials />} />
                    <Route path="notifications" element={<AdminNotifications />} />
                    <Route path="university" element={<AdminUniversityModules />} />
                </Route>
            </Routes>
            </main>
            <FloatingAiWidget />
            {showFooter && <Footer />}
        </div>
    );
};

function App() {
    return (
        <BrowserRouter>
            <ScrollToTop />
            <ErrorBoundary>
                <ToastProvider>
                    <AppLayout />
                </ToastProvider>
            </ErrorBoundary>
        </BrowserRouter>
    );
}

export default App;
