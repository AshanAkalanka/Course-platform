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
import AdminLayout from './components/AdminShell';
import Contact from './views/Contact';
import About from './views/About';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import VerifyCertificate from './views/VerifyCertificate';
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

    return (
        <div className="app-shell">
            {!shouldHideNavbar && <Navbar />}
            <Routes>
                <Route path="/" element={<HomeRedirect />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/courses/:id" element={<CourseDetails />} />
                <Route path="/verify/:id" element={<VerifyCertificate />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/about" element={<Navigate to="/#about" replace />} />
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
                </Route>
            </Routes>
            {showFooter && <Footer />}
        </div>
    );
};

function App() {
    return (
        <BrowserRouter>
            <ScrollToTop />
            <AppLayout />
        </BrowserRouter>
    );
}

export default App;
