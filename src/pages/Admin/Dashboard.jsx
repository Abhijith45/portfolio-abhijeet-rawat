import React, { useEffect, useState } from 'react';
import { Box, Grid, Card, CardContent, Typography, CircularProgress, Button } from '@mui/material';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import CodeIcon from '@mui/icons-material/Code';
import MessageIcon from '@mui/icons-material/Message';
import RateReviewIcon from '@mui/icons-material/RateReview';
import AddIcon from '@mui/icons-material/Add';
import DescriptionIcon from '@mui/icons-material/Description';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useNavigate } from 'react-router-dom';
import { projectsApi, technologiesApi, queriesApi, reviewsApi } from '../../services/api';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        projects: 0,
        technologies: 0,
        unreadQueries: 0,
        totalQueries: 0,
        pendingReviews: 0,
        approvedReviews: 0,
    });
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const fetchStats = async () => {
        try {
            setLoading(true);
            const [pRes, tRes, qRes, rRes] = await Promise.allSettled([
                projectsApi.getAll({ all: 'true' }),
                technologiesApi.getAll(),
                queriesApi.getAll(),
                reviewsApi.getAll(),
            ]);

            setStats({
                projects: pRes.status === 'fulfilled' ? pRes.value.data?.count || 0 : 0,
                technologies: tRes.status === 'fulfilled' ? tRes.value.data?.count || 0 : 0,
                unreadQueries: qRes.status === 'fulfilled' ? qRes.value.data?.unreadCount || 0 : 0,
                totalQueries: qRes.status === 'fulfilled' ? qRes.value.data?.count || 0 : 0,
                pendingReviews: rRes.status === 'fulfilled' ? rRes.value.data?.pendingCount || 0 : 0,
                approvedReviews:
                    rRes.status === 'fulfilled'
                        ? (rRes.value.data?.data || []).filter((r) => r.approved).length
                        : 0,
            });
        } catch (err) {
            console.error('Error fetching dashboard stats:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const cards = [
        {
            title: 'Projects',
            count: stats.projects,
            subtitle: 'Live portfolio projects',
            tag: 'DEPLOYED',
            icon: <WorkOutlineIcon sx={{ fontSize: 26, color: '#00FF41' }} />,
            link: '/admin/projects',
        },
        {
            title: 'Technologies',
            count: stats.technologies,
            subtitle: 'Skills in tools of trade',
            tag: 'ACTIVE',
            icon: <CodeIcon sx={{ fontSize: 26, color: '#00FF41' }} />,
            link: '/admin/technologies',
        },
        {
            title: 'Contact Queries',
            count: stats.unreadQueries,
            subtitle: `${stats.totalQueries} total received`,
            badge: stats.unreadQueries > 0 ? `${stats.unreadQueries} Unread` : null,
            icon: <MessageIcon sx={{ fontSize: 26, color: '#00FF41' }} />,
            link: '/admin/queries',
        },
        {
            title: 'Reviews',
            count: stats.approvedReviews,
            subtitle: `${stats.pendingReviews} pending approval`,
            badge: stats.pendingReviews > 0 ? `${stats.pendingReviews} Pending` : null,
            icon: <RateReviewIcon sx={{ fontSize: 26, color: '#00FF41' }} />,
            link: '/admin/reviews',
        },
    ];

    if (loading) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 14, gap: 2 }}>
                <CircularProgress sx={{ color: '#00FF41' }} />
                <Typography sx={{ fontFamily: 'Geist Mono, monospace', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
                    Loading dashboard...
                </Typography>
            </Box>
        );
    }

    return (
        <Box>
            {/* Header with Title & Status */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Typography
                        variant="h4"
                        sx={{
                            fontWeight: 700,
                            color: '#fff',
                            letterSpacing: '-0.02em',
                            fontSize: { xs: '1.8rem', sm: '2.2rem' },
                        }}
                    >
                        Dashboard
                    </Typography>
                    <Typography sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.88rem', mt: 0.5 }}>
                        Overview of portfolio projects, tech stack, messages, and reviews.
                    </Typography>
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        px: 1.6,
                        py: 0.6,
                        borderRadius: '20px',
                        background: 'rgba(0, 255, 65, 0.05)',
                        border: '1px solid rgba(0, 255, 65, 0.25)',
                    }}
                >
                    <Box
                        sx={{
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            background: '#00FF41',
                            boxShadow: '0 0 8px #00FF41',
                        }}
                    />
                    <Typography
                        sx={{
                            fontFamily: 'Geist Mono, monospace',
                            fontSize: '0.72rem',
                            color: '#00FF41',
                            fontWeight: 600,
                        }}
                    >
                        Online
                    </Typography>
                </Box>
            </Box>

            {/* Metrics Grid */}
            <Grid container spacing={3}>
                {cards.map((c) => (
                    <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={c.title}>
                        <Card
                            sx={{
                                background: 'rgba(12, 13, 18, 0.72)',
                                backdropFilter: 'blur(12px)',
                                border: '1px solid rgba(255, 255, 255, 0.08)',
                                borderRadius: '12px',
                                p: 2.8,
                                cursor: 'pointer',
                                position: 'relative',
                                overflow: 'hidden',
                                transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                                '&:hover': {
                                    border: '1px solid rgba(0, 255, 65, 0.35)',
                                    transform: 'translateY(-3px)',
                                    boxShadow: '0 12px 28px rgba(0, 0, 0, 0.6), 0 0 20px rgba(0, 255, 65, 0.08)',
                                    '& .card-arrow-icon': {
                                        opacity: 1,
                                        transform: 'translateX(0)',
                                        color: '#00FF41',
                                    },
                                },
                            }}
                            onClick={() => navigate(c.link)}
                        >
                            {/* Subtle Top Border Glow */}
                            <Box
                                sx={{
                                    position: 'absolute',
                                    top: 0,
                                    left: '10%',
                                    right: '10%',
                                    height: '1px',
                                    background: 'linear-gradient(90deg, transparent, rgba(0,255,65,0.4), transparent)',
                                }}
                            />

                            <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
                                    <Box
                                        sx={{
                                            p: 1.1,
                                            borderRadius: '8px',
                                            background: 'rgba(0, 255, 65, 0.08)',
                                            border: '1px solid rgba(0, 255, 65, 0.22)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        {c.icon}
                                    </Box>

                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        {c.badge ? (
                                            <Box
                                                sx={{
                                                    px: 1.2,
                                                    py: 0.35,
                                                    borderRadius: '20px',
                                                    background: 'rgba(255, 170, 0, 0.12)',
                                                    border: '1px solid rgba(255, 170, 0, 0.35)',
                                                    color: '#ffaa00',
                                                    fontSize: '0.66rem',
                                                    fontWeight: 700,
                                                    fontFamily: 'Geist Mono, monospace',
                                                    letterSpacing: '0.04em',
                                                }}
                                            >
                                                {c.badge}
                                            </Box>
                                        ) : (
                                            <Box
                                                sx={{
                                                    px: 1,
                                                    py: 0.3,
                                                    borderRadius: '4px',
                                                    background: 'rgba(255, 255, 255, 0.04)',
                                                    color: 'rgba(255, 255, 255, 0.45)',
                                                    fontSize: '0.64rem',
                                                    fontWeight: 600,
                                                    fontFamily: 'Geist Mono, monospace',
                                                    letterSpacing: '0.05em',
                                                }}
                                            >
                                                {c.tag}
                                            </Box>
                                        )}
                                        <ArrowForwardIcon
                                            className="card-arrow-icon"
                                            sx={{
                                                fontSize: 18,
                                                color: 'rgba(255, 255, 255, 0.3)',
                                                opacity: 0.6,
                                                transform: 'translateX(-2px)',
                                                transition: 'all 0.2s ease',
                                            }}
                                        />
                                    </Box>
                                </Box>

                                <Typography
                                    variant="h2"
                                    sx={{
                                        fontWeight: 700,
                                        color: '#ffffff',
                                        fontSize: { xs: '2.2rem', sm: '2.5rem' },
                                        letterSpacing: '-0.025em',
                                        lineHeight: 1.1,
                                        mb: 0.6,
                                        fontVariantNumeric: 'tabular-nums',
                                    }}
                                >
                                    {c.count}
                                </Typography>
                                <Typography
                                    sx={{
                                        fontWeight: 600,
                                        color: '#ffffff',
                                        fontSize: '0.94rem',
                                        fontFamily: 'Geist, sans-serif',
                                        letterSpacing: '0.01em',
                                    }}
                                >
                                    {c.title}
                                </Typography>
                                <Typography
                                    sx={{
                                        color: 'rgba(255, 255, 255, 0.55)',
                                        fontSize: '0.78rem',
                                        fontFamily: 'Geist, sans-serif',
                                        mt: 0.4,
                                    }}
                                >
                                    {c.subtitle}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Quick Actions Panel */}
            <Box
                sx={{
                    mt: 4.5,
                    p: 3.5,
                    background: 'rgba(12, 13, 18, 0.72)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '12px',
                }}
            >
                <Box sx={{ mb: 2.5 }}>
                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 700,
                            color: '#ffffff',
                            fontFamily: 'Geist, sans-serif',
                            fontSize: '1.05rem',
                            mb: 0.5,
                        }}
                    >
                        Quick Actions
                    </Typography>
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.85rem' }}>
                        Create new entries or update your links.
                    </Typography>
                </Box>

                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.8 }}>
                    <Button
                        variant="contained"
                        disableRipple
                        startIcon={<AddIcon />}
                        onClick={() => navigate('/admin/projects')}
                        sx={{
                            background: '#00FF41',
                            color: '#050505',
                            fontWeight: 700,
                            fontFamily: 'Geist, sans-serif',
                            fontSize: '0.82rem',
                            letterSpacing: '0.03em',
                            px: 2.5,
                            py: 0.9,
                            borderRadius: '8px',
                            boxShadow: '0 0 16px rgba(0, 255, 65, 0.3)',
                            textTransform: 'none',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                background: '#00e63a',
                                boxShadow: '0 0 24px rgba(0, 255, 65, 0.5)',
                                transform: 'translateY(-1px)',
                            },
                        }}
                    >
                        Add New Project
                    </Button>
                    <Button
                        variant="outlined"
                        disableRipple
                        startIcon={<CodeIcon sx={{ fontSize: '1.1rem' }} />}
                        onClick={() => navigate('/admin/technologies')}
                        sx={{
                            borderColor: 'rgba(0, 255, 65, 0.35)',
                            color: '#00FF41',
                            fontWeight: 600,
                            fontFamily: 'Geist, sans-serif',
                            fontSize: '0.82rem',
                            px: 2.2,
                            py: 0.9,
                            borderRadius: '8px',
                            textTransform: 'none',
                            background: 'rgba(0, 255, 65, 0.04)',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                borderColor: '#00FF41',
                                background: 'rgba(0, 255, 65, 0.1)',
                            },
                        }}
                    >
                        Add Technology
                    </Button>
                    <Button
                        variant="outlined"
                        disableRipple
                        startIcon={<DescriptionIcon sx={{ fontSize: '1.1rem' }} />}
                        onClick={() => navigate('/admin/resume')}
                        sx={{
                            borderColor: 'rgba(255, 255, 255, 0.14)',
                            color: 'rgba(255, 255, 255, 0.85)',
                            fontWeight: 600,
                            fontFamily: 'Geist, sans-serif',
                            fontSize: '0.82rem',
                            px: 2.2,
                            py: 0.9,
                            borderRadius: '8px',
                            textTransform: 'none',
                            background: 'rgba(255, 255, 255, 0.02)',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                borderColor: 'rgba(255, 255, 255, 0.3)',
                                background: 'rgba(255, 255, 255, 0.06)',
                                color: '#ffffff',
                            },
                        }}
                    >
                        Update Resume &amp; Social Links
                    </Button>
                </Box>
            </Box>
        </Box>
    );
};

export default AdminDashboard;
