import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box } from '@mui/material';
import { HashLoader } from 'react-spinners';
import { MotionConfig } from 'framer-motion';
import theme from './theme';
import './index.css';
import { AuthProvider } from './context/AuthContext';
import { ProfileProvider } from './context/ProfileContext';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import ScrollToTop from './components/ScrollToTop';
import { warmupBackend } from './services/serverWarmup';

// Public components
const Navbar = lazy(() => import('./components/Navbar'));
const Footer = lazy(() => import('./components/Footer'));
const FloatingSocials = lazy(() => import('./components/FloatingSocials'));
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const AllProjects = lazy(() => import('./pages/AllProjects'));

// Admin components
const AdminLogin = lazy(() => import('./pages/Admin/Login'));
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/Admin/Dashboard'));
const ManageProjects = lazy(() => import('./pages/Admin/ManageProjects'));
const ManageExperiences = lazy(() => import('./pages/Admin/ManageExperiences'));
const ManageTech = lazy(() => import('./pages/Admin/ManageTech'));
const ManageQueries = lazy(() => import('./pages/Admin/ManageQueries'));
const ManageReviews = lazy(() => import('./pages/Admin/ManageReviews'));
const ManageResume = lazy(() => import('./pages/Admin/ManageResume'));

const LoadingFallback = () => (
    <Box
        sx={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#050505',
            zIndex: 9999,
        }}
    >
        <HashLoader color="#00FF41" size={50} />
    </Box>
);

// Public Layout wrapper with Navbar, FloatingSocials, and Footer
const PublicLayout = ({ children }) => (
    <>
        <Navbar />
        <FloatingSocials />
        {children}
        <Footer />
    </>
);

// Fixed Cyber Matrix Grid Backdrop — Guaranteed Cross-Browser Visibility
const CyberGridBackdrop = () => (
    <Box
        aria-hidden="true"
        className="cyber-grid-canvas"
        sx={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100vh',
            pointerEvents: 'none',
            zIndex: 0,
            backgroundImage:
                'linear-gradient(to right, rgba(0, 255, 65, 0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 255, 65, 0.18) 1px, transparent 1px)',
            backgroundSize: { xs: '32px 32px', sm: '50px 50px' },
            backgroundRepeat: 'repeat',
        }}
    />
);

function App() {
    useEffect(() => {
        warmupBackend();
    }, []);

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <MotionConfig reducedMotion="user">
                <AuthProvider>
                    <ProfileProvider>
                        <Router>
                            <ScrollToTop />
                            <CyberGridBackdrop />
                            <ErrorBoundary>
                                <Suspense fallback={<LoadingFallback />}>
                                    <Box sx={{ position: 'relative', zIndex: 1 }}>
                                        <Routes>
                                        {/* Public Routes */}
                                        <Route
                                            path="/"
                                            element={
                                                <PublicLayout>
                                                    <Home />
                                                </PublicLayout>
                                            }
                                        />
                                        <Route
                                            path="/about"
                                            element={
                                                <PublicLayout>
                                                    <About />
                                                </PublicLayout>
                                            }
                                        />
                                        <Route
                                            path="/contact"
                                            element={
                                                <PublicLayout>
                                                    <Contact />
                                                </PublicLayout>
                                            }
                                        />
                                        <Route
                                            path="/work"
                                            element={
                                                <PublicLayout>
                                                    <AllProjects />
                                                </PublicLayout>
                                            }
                                        />
                                        <Route
                                            path="/all-projects"
                                            element={<Navigate to="/work" replace />}
                                        />

                                        {/* Admin Auth Route */}
                                        <Route path="/admin/login" element={<AdminLogin />} />

                                        {/* Protected Admin Routes */}
                                        <Route element={<ProtectedRoute />}>
                                            <Route path="/admin" element={<AdminLayout />}>
                                                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                                                <Route path="dashboard" element={<AdminDashboard />} />
                                                <Route path="projects" element={<ManageProjects />} />
                                                <Route path="experiences" element={<ManageExperiences />} />
                                                <Route path="technologies" element={<ManageTech />} />
                                                <Route path="queries" element={<ManageQueries />} />
                                                <Route path="reviews" element={<ManageReviews />} />
                                                <Route path="resume" element={<ManageResume />} />
                                            </Route>
                                        </Route>

                                        {/* Catch-all */}
                                        <Route path="*" element={<Navigate to="/" replace />} />
                                    </Routes>
                                </Box>
                            </Suspense>
                            </ErrorBoundary>
                        </Router>
                    </ProfileProvider>
                </AuthProvider>
            </MotionConfig>
        </ThemeProvider>
    );
}

export default App;
