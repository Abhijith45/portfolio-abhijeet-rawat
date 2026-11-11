import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Box, Container, Typography, Grid, CircularProgress, Button } from '@mui/material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import KeyboardDoubleArrowDownIcon from '@mui/icons-material/KeyboardDoubleArrowDown';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined';
import WifiOffOutlinedIcon from '@mui/icons-material/WifiOffOutlined';
import DnsOutlinedIcon from '@mui/icons-material/DnsOutlined';
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import SpeedOutlinedIcon from '@mui/icons-material/SpeedOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import ProjectCard from '../../components/ProjectCard';
import { projectsApi } from '../../services/api';
import useSEO from '../../hooks/useSEO';
import useCacheSubscription from '../../hooks/useCacheSubscription';

const INITIAL_PROJECTS = 6;
const BATCH_SIZE = 3;

const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
    hidden: { opacity: 0, y: 25 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

const MotionDiv = motion.div;

/**
 * Evaluates frontend API errors across all potential failure modes.
 *
 * Failure Modes Handled:
 * 1. OFFLINE: Client device has no active internet connection (navigator.onLine === false).
 * 2. SERVER_UNREACHABLE: Client is online, but backend server (local port 5000 or Render host) is stopped/down (ERR_NETWORK, ECONNREFUSED, no response).
 * 3. COLD_START_TIMEOUT: Cloud instance spinning up from sleep or request timed out (>15s, 504 Gateway Timeout, 503 Service Unavailable).
 * 4. SERVER_ERROR: 500 Internal Server Error (server crashed or database query exception).
 * 5. RATE_LIMITED: 429 Too Many Requests (client rate limit hit).
 * 6. DATA_FORMAT: 200 OK returned, but payload structure is corrupted (not an array or success: false).
 * 7. UNKNOWN: Generic unclassified exceptions.
 */
export const evaluateApiError = (err) => {
    // 1. Client device is truly offline
    const isClientOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    if (isClientOffline) {
        return {
            type: 'OFFLINE',
            statusCode: 'OFFLINE',
            badge: 'STATUS: CLIENT_OFFLINE',
            title: 'No Internet Connection',
            message: 'You are currently offline. Please check your Wi-Fi or mobile network to load the project repository.',
            color: '#f59e0b',
            bgColor: 'rgba(245, 158, 11, 0.04)',
            borderColor: 'rgba(245, 158, 11, 0.25)',
            buttonText: 'Check & Retry',
            icon: 'offline',
        };
    }

    const status = err?.response?.status || err?.status || err?.statusCode || 0;
    const code = err?.code || '';
    const rawMessage = (err?.message || '').toLowerCase();

    // 2. Cold start / Timeout / Gateway timeout / Service unavailable
    const isTimeout =
        code === 'ECONNABORTED' ||
        rawMessage.includes('timeout') ||
        rawMessage.includes('timed out');
    const isColdStartGateway = status === 504 || status === 503;

    if (isTimeout || isColdStartGateway) {
        return {
            type: 'COLD_START_TIMEOUT',
            statusCode: status || 'TIMEOUT',
            badge: 'STATUS: BACKEND_SPINNING_UP',
            title: 'Backend Service Waking Up',
            message:
                'The cloud backend is hosted on an on-demand instance and is spinning up from idle state. Cold boots typically take 20–30 seconds. Please wait a moment and retry.',
            color: '#38bdf8',
            bgColor: 'rgba(56, 189, 248, 0.04)',
            borderColor: 'rgba(56, 189, 248, 0.25)',
            buttonText: 'Wake Up & Retry',
            icon: 'hourglass',
        };
    }

    // 3. Data Format Discrepancy (Server responded, but payload is malformed or invalid schema)
    if (err?.isDataFormatError || rawMessage.includes('data format') || rawMessage.includes('malformed')) {
        return {
            type: 'DATA_FORMAT_ERROR',
            statusCode: 'INVALID_PAYLOAD',
            badge: 'STATUS: PAYLOAD_DISCREPANCY',
            title: 'Data Format Discrepancy',
            message:
                'The server responded, but returned an invalid project payload structure. The archive could not be parsed.',
            color: '#f97316',
            bgColor: 'rgba(249, 115, 22, 0.04)',
            borderColor: 'rgba(249, 115, 22, 0.25)',
            buttonText: 'Reload Data',
            icon: 'warning',
        };
    }

    // 4. Backend server unreachable (Connection refused, ERR_NETWORK, server down)
    // Device is ONLINE, but server didn't respond at all
    const isNetworkError =
        !err?.response &&
        (code === 'ERR_NETWORK' ||
            code === 'ECONNREFUSED' ||
            rawMessage.includes('network error') ||
            rawMessage.includes('failed to fetch') ||
            status === 0);

    if (isNetworkError) {
        const isLocalDev =
            (typeof window !== 'undefined' &&
                (window.location.hostname === 'localhost' ||
                    window.location.hostname === '127.0.0.1')) ||
            import.meta.env.DEV;

        return {
            type: 'SERVER_UNREACHABLE',
            statusCode: 'UNREACHABLE',
            badge: 'STATUS: API_OFFLINE',
            title: 'Backend Service Unreachable',
            message: isLocalDev
                ? 'Your internet connection is active, but the local backend server is not running or unreachable on port 5000. Please start the backend service (npm run dev inside /server) and retry.'
                : 'Your internet connection is active, but the project API service is currently unreachable or offline. Our system is monitoring this — please retry shortly.',
            color: '#ff4444',
            bgColor: 'rgba(255, 68, 68, 0.04)',
            borderColor: 'rgba(255, 68, 68, 0.25)',
            buttonText: 'Retry Connection',
            icon: 'server_down',
        };
    }

    // 5. Rate Limited (429)
    if (status === 429 || rawMessage.includes('rate limit') || rawMessage.includes('too many requests')) {
        return {
            type: 'RATE_LIMITED',
            statusCode: 429,
            badge: 'STATUS: 429_RATE_LIMITED',
            title: 'Request Rate Limit Exceeded',
            message:
                'Too many requests were sent in a short period. Please pause a moment before requesting more project records.',
            color: '#eab308',
            bgColor: 'rgba(234, 179, 8, 0.04)',
            borderColor: 'rgba(234, 179, 8, 0.25)',
            buttonText: 'Try Again',
            icon: 'speed',
        };
    }

    // 6. Server Internal Error (500)
    if (status >= 500 && status < 503) {
        return {
            type: 'SERVER_ERROR',
            statusCode: status,
            badge: `STATUS: HTTP_${status}_SERVER_ERROR`,
            title: 'Internal Server Error',
            message:
                'The project repository encountered an unexpected error while querying records. The issue has been logged. Please try again shortly.',
            color: '#ff4444',
            bgColor: 'rgba(255, 68, 68, 0.04)',
            borderColor: 'rgba(255, 68, 68, 0.25)',
            buttonText: 'Retry Request',
            icon: 'error',
        };
    }

    // 7. Generic Fallback
    return {
        type: 'UNKNOWN_ERROR',
        statusCode: status || 'ERROR',
        badge: 'STATUS: CLIENT_EXCEPTION',
        title: 'Unable to Load Projects',
        message:
            err?.message ||
            'An unexpected error occurred while loading projects. Please check and retry.',
        color: '#ff4444',
        bgColor: 'rgba(255, 68, 68, 0.04)',
        borderColor: 'rgba(255, 68, 68, 0.25)',
        buttonText: 'Retry Connection',
        icon: 'error',
    };
};

const renderErrorIcon = (iconType, color) => {
    const iconProps = { sx: { fontSize: 44, color, mb: 2 } };
    switch (iconType) {
        case 'offline':
            return <WifiOffOutlinedIcon {...iconProps} />;
        case 'server_down':
            return <DnsOutlinedIcon {...iconProps} />;
        case 'hourglass':
            return <HourglassEmptyOutlinedIcon {...iconProps} />;
        case 'speed':
            return <SpeedOutlinedIcon {...iconProps} />;
        case 'warning':
            return <WarningAmberOutlinedIcon {...iconProps} />;
        case 'error':
        default:
            return <ReportProblemOutlinedIcon {...iconProps} />;
    }
};

const AllProjects = () => {
    useSEO({
        title: 'Work — Abhijeet Rawat | Full Stack Developer Portfolio',
        description:
            'Explore the full portfolio of Abhijeet Rawat — Full Stack Developer. Projects include B2B SaaS platforms, lead generation systems, CRM tools, REST APIs, and automation built with React, Node.js, MongoDB, and Express.',
        canonical: 'https://abhijeet-rawat-portfolio.netlify.app/work',
        keywords:
            'Full Stack Developer Portfolio Projects, React Projects, Node.js Projects, MERN Stack Projects, SaaS Projects India, Web Application Portfolio, Abhijeet Rawat Projects',
    });

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [visibleCount, setVisibleCount] = useState(INITIAL_PROJECTS);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const sentinelRef = useRef(null);
    const navigate = useNavigate();

    const fetchAll = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await projectsApi.getAll();
            if (res.data?.success && Array.isArray(res.data?.data)) {
                setProjects(res.data.data);
            } else if (res.data && (!res.data.success || !Array.isArray(res.data?.data))) {
                const dataErr = new Error('Malformed project payload received');
                dataErr.isDataFormatError = true;
                throw dataErr;
            } else {
                setProjects([]);
            }
        } catch (err) {
            console.error('Failed to load all projects:', err);
            const evaluated = evaluateApiError(err);
            setError(evaluated);
            setProjects([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        window.scrollTo(0, 0);
        fetchAll();
    }, []);

    // Auto-reconnect when network comes back online if previously offline
    useEffect(() => {
        const handleOnline = () => {
            if (error?.type === 'OFFLINE') {
                fetchAll();
            }
        };
        window.addEventListener('online', handleOnline);
        return () => window.removeEventListener('online', handleOnline);
    }, [error]);

    // Subscribe to cache invalidation / purge events
    useCacheSubscription('projects', fetchAll);

    // Function to load the next batch of 3 projects
    const loadNextBatch = useCallback(() => {
        if (loading || isLoadingMore || visibleCount >= projects.length) return;

        setIsLoadingMore(true);
        setTimeout(() => {
            setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, projects.length));
            setIsLoadingMore(false);
        }, 300);
    }, [loading, isLoadingMore, visibleCount, projects.length]);

    // IntersectionObserver for scroll-triggered pagination
    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel || loading || visibleCount >= projects.length) return;

        if (typeof IntersectionObserver === 'undefined') return;

        const observer = new IntersectionObserver(
            (entries) => {
                const firstEntry = entries[0];
                if (firstEntry.isIntersecting) {
                    loadNextBatch();
                }
            },
            {
                root: null,
                rootMargin: '160px',
                threshold: 0.1,
            }
        );

        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [loading, visibleCount, projects.length, loadNextBatch]);

    const visibleProjects = projects.slice(0, visibleCount);
    const hasMore = visibleCount < projects.length;

    return (
        <Box component="main" sx={{ pt: { xs: 3, md: 4 }, pb: { xs: 4, md: 8 }, minHeight: '100vh', background: 'none' }}>
            <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
                {/* Back button */}
                <Box sx={{ mb: 2 }}>
                    <Button
                        startIcon={<ArrowBackIcon />}
                        disableRipple
                        disableElevation
                        variant="text"
                        onClick={() => navigate('/')}
                        sx={{
                            color: 'rgba(255, 255, 255, 0.7)',
                            fontFamily: 'Geist Mono, monospace',
                            fontSize: '0.8rem',
                            letterSpacing: '0.05em',
                            '&:hover': { color: '#00FF41', background: 'transparent' },
                        }}
                    >
                        Home
                    </Button>
                </Box>

                {/* Header */}
                <MotionDiv initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                    <Typography
                        sx={{
                            fontFamily: 'Geist Mono, monospace',
                            fontSize: '0.78rem',
                            color: '#00FF41',
                            letterSpacing: '0.15em',
                            mb: 0.75,
                            textTransform: 'uppercase',
                            fontWeight: 500,
                        }}
                    >
                        {`Project Archive (${projects?.length || 0})`}
                    </Typography>
                    <Typography
                        variant="h1"
                        sx={{
                            fontSize: { xs: '2.2rem', sm: '2.8rem', md: '3.4rem' },
                            fontWeight: 700,
                            letterSpacing: '-0.025em',
                            color: '#fff',
                            mb: 3,
                            textWrap: 'balance',
                        }}
                    >
                        All Works &amp;{' '}
                        <Box component="span" sx={{ color: '#00FF41' }}>
                            Deployments
                        </Box>
                    </Typography>
                </MotionDiv>

                {/* Main Content Area */}
                {loading ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 14, gap: 2 }}>
                        <CircularProgress sx={{ color: '#00FF41' }} />
                        <Typography
                            sx={{
                                color: 'rgba(255, 255, 255, 0.6)',
                                fontFamily: 'Geist Mono, monospace',
                                fontSize: '0.82rem',
                                letterSpacing: '0.04em',
                            }}
                        >
                            Connecting to project repository...
                        </Typography>
                    </Box>
                ) : error ? (
                    /* Error State with specific categorization */
                    <Box
                        data-testid="projects-error-state"
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            py: { xs: 8, md: 10 },
                            px: 3,
                            textAlign: 'center',
                            borderRadius: '12px',
                            background: error.bgColor,
                            border: `1px solid ${error.borderColor}`,
                            maxWidth: '640px',
                            mx: 'auto',
                        }}
                    >
                        {renderErrorIcon(error.icon, error.color)}
                        <Typography
                            sx={{
                                fontFamily: 'Geist Mono, monospace',
                                fontSize: '0.72rem',
                                color: error.color,
                                letterSpacing: '0.12em',
                                mb: 1,
                                textTransform: 'uppercase',
                                fontWeight: 600,
                            }}
                        >
                            {error.badge}
                        </Typography>
                        <Typography
                            variant="h6"
                            sx={{
                                color: '#ffffff',
                                fontFamily: 'Geist, sans-serif',
                                fontWeight: 600,
                                mb: 1,
                            }}
                        >
                            {error.title}
                        </Typography>
                        <Typography
                            sx={{
                                color: 'rgba(255, 255, 255, 0.7)',
                                fontFamily: 'Geist, sans-serif',
                                fontSize: '0.9rem',
                                lineHeight: 1.6,
                                mb: 3,
                                maxWidth: '520px',
                            }}
                        >
                            {error.message}
                        </Typography>
                        <Button
                            disableRipple
                            variant="outlined"
                            startIcon={<RefreshIcon />}
                            onClick={fetchAll}
                            sx={{
                                borderColor: error.borderColor,
                                color: error.color,
                                fontFamily: 'Geist Mono, monospace',
                                fontSize: '0.8rem',
                                px: 2.5,
                                py: 0.8,
                                borderRadius: '6px',
                                textTransform: 'none',
                                '&:hover': {
                                    borderColor: error.color,
                                    background: error.bgColor,
                                },
                            }}
                        >
                            {error.buttonText}
                        </Button>
                    </Box>
                ) : projects.length === 0 ? (
                    /* Empty Archive State: 200 OK received but 0 projects in repository */
                    <Box
                        data-testid="projects-empty-state"
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            py: { xs: 8, md: 10 },
                            px: 3,
                            textAlign: 'center',
                            borderRadius: '12px',
                            background: 'rgba(255, 255, 255, 0.02)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            maxWidth: '620px',
                            mx: 'auto',
                        }}
                    >
                        <FolderOpenOutlinedIcon sx={{ fontSize: 44, color: 'rgba(255, 255, 255, 0.4)', mb: 2 }} />
                        <Typography
                            sx={{
                                fontFamily: 'Geist Mono, monospace',
                                fontSize: '0.72rem',
                                color: '#00FF41',
                                letterSpacing: '0.12em',
                                mb: 1,
                                textTransform: 'uppercase',
                                fontWeight: 600,
                            }}
                        >
                            STATUS: ARCHIVE_EMPTY (0 RECORDS)
                        </Typography>
                        <Typography
                            variant="h6"
                            sx={{
                                color: '#ffffff',
                                fontFamily: 'Geist, sans-serif',
                                fontWeight: 600,
                                mb: 1,
                            }}
                        >
                            No Projects Published Yet
                        </Typography>
                        <Typography
                            sx={{
                                color: 'rgba(255, 255, 255, 0.65)',
                                fontFamily: 'Geist, sans-serif',
                                fontSize: '0.9rem',
                                lineHeight: 1.6,
                                mb: 3,
                            }}
                        >
                            The project archive is currently empty or updating. Please check back shortly or explore the technical skills and background.
                        </Typography>
                        <Button
                            disableRipple
                            variant="outlined"
                            onClick={() => navigate('/')}
                            sx={{
                                borderColor: 'rgba(0, 255, 65, 0.3)',
                                color: '#00FF41',
                                fontFamily: 'Geist Mono, monospace',
                                fontSize: '0.8rem',
                                px: 2.5,
                                py: 0.8,
                                borderRadius: '6px',
                                textTransform: 'none',
                                '&:hover': {
                                    borderColor: '#00FF41',
                                    background: 'rgba(0, 255, 65, 0.08)',
                                },
                            }}
                        >
                            Back to Home
                        </Button>
                    </Box>
                ) : (
                    <>
                        <MotionDiv
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            key={visibleCount}
                        >
                            <Grid container spacing={{ xs: 2.5, sm: 3, md: 3 }}>
                                {visibleProjects.map((project) => (
                                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={project._id || project.title || project.name} data-testid="project-card-item">
                                        <MotionDiv variants={cardVariants} style={{ height: '100%' }}>
                                            <ProjectCard project={project} />
                                        </MotionDiv>
                                    </Grid>
                                ))}
                            </Grid>
                        </MotionDiv>

                        {/* Scroll Pagination Sentinel & Controls */}
                        {hasMore && (
                            <Box
                                ref={sentinelRef}
                                data-testid="scroll-sentinel"
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    pt: 6,
                                    pb: 2,
                                }}
                            >
                                {isLoadingMore ? (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <CircularProgress size={22} sx={{ color: '#00FF41' }} />
                                        <Typography
                                            sx={{
                                                fontFamily: 'Geist Mono, monospace',
                                                fontSize: '0.8rem',
                                                color: '#00FF41',
                                                letterSpacing: '0.1em',
                                            }}
                                        >
                                            Loading projects...
                                        </Typography>
                                    </Box>
                                ) : (
                                    <Button
                                        data-testid="load-more-btn"
                                        disableRipple
                                        variant="outlined"
                                        onClick={loadNextBatch}
                                        endIcon={<KeyboardDoubleArrowDownIcon />}
                                        sx={{
                                            borderColor: 'rgba(0, 255, 65, 0.3)',
                                            color: '#00FF41',
                                            fontFamily: 'Geist Mono, monospace',
                                            fontSize: '0.8rem',
                                            fontWeight: 600,
                                            letterSpacing: '0.04em',
                                            px: 3,
                                            py: 1,
                                            borderRadius: '6px',
                                            background: 'rgba(0, 0, 0, 0.4)',
                                            '&:hover': {
                                                borderColor: '#00FF41',
                                                background: 'rgba(0, 255, 65, 0.08)',
                                            },
                                        }}
                                    >
                                        Load more projects
                                    </Button>
                                )}
                            </Box>
                        )}

                        {/* End of records banner */}
                        {!hasMore && projects.length > 0 && (
                            <Box
                                data-testid="all-projects-loaded-banner"
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: 1.5,
                                    pt: 6,
                                    pb: 2,
                                    color: 'rgba(255, 255, 255, 0.5)',
                                }}
                            >
                                <CheckCircleOutlineIcon sx={{ fontSize: 16, color: '#00FF41' }} />
                                <Typography
                                    sx={{
                                        fontFamily: 'Geist Mono, monospace',
                                        fontSize: '0.8rem',
                                        letterSpacing: '0.04em',
                                    }}
                                >
                                    {`All ${projects.length} projects displayed`}
                                </Typography>
                            </Box>
                        )}
                    </>
                )}
            </Container>
        </Box>
    );
};

export default AllProjects;
