import React from 'react';
import { Box, Container, Typography, Grid } from '@mui/material';
import { motion } from 'framer-motion';
import StorageIcon from '@mui/icons-material/Storage';
import SecurityIcon from '@mui/icons-material/Security';
import SpeedIcon from '@mui/icons-material/Speed';
import HubIcon from '@mui/icons-material/Hub';

const highlights = [
    {
        icon: <StorageIcon sx={{ fontSize: 24, color: '#00FF41' }} />,
        title: 'Full Stack MERN Architecture',
        description: 'Engineered decoupled full stack applications with React 19 frontends on Netlify and Node.js/Express 5 APIs on Render, backed by MongoDB Atlas with indexed schemas.',
    },
    {
        icon: <SpeedIcon sx={{ fontSize: 24, color: '#00FF41' }} />,
        title: 'Multi-Tier Caching & Cold-Start Resilience',
        description: 'Implemented stale-while-revalidate (SWR) client caches paired with MongoDB-persisted cache versions to guarantee zero landing page degradation during server wakeups.',
    },
    {
        icon: <SecurityIcon sx={{ fontSize: 24, color: '#00FF41' }} />,
        title: 'Defensive Security & Rate Limiting',
        description: 'Protected authentication and submission endpoints with Express-Validator sanitization, Zod client schemas, brute-force IP rate limiters, and JWT session handling.',
    },
    {
        icon: <HubIcon sx={{ fontSize: 24, color: '#00FF41' }} />,
        title: 'Reliable Ingestion & Webhook Pipelines',
        description: 'Built fail-safe asynchronous notification dispatchers with secondary webhook logging to ensure zero lost leads or dropped events across distributed services.',
    },
];

const EngineeringHighlights = () => {
    return (
        <Box
            component="section"
            id="highlights"
            sx={{
                py: { xs: 8, sm: 10, md: 12 },
                position: 'relative',
                background: 'transparent',
                borderTop: '1px solid rgba(255, 255, 255, 0.06)',
            }}
        >
            <Container maxWidth="lg" sx={{ px: { xs: 2.5, sm: 3, md: 4 } }}>
                <Box sx={{ mb: { xs: 4, md: 6 }, textAlign: { xs: 'left', md: 'center' } }}>
                    <motion.div initial={{ opacity: 0, y: -10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                        <Typography
                            sx={{
                                fontFamily: 'Geist Mono, monospace',
                                fontSize: '0.78rem',
                                color: '#00FF41',
                                letterSpacing: '0.15em',
                                mb: 1,
                                textTransform: 'uppercase',
                                fontWeight: 500,
                            }}
                        >
                            System Design & Standards
                        </Typography>
                        <Typography
                            variant="h2"
                            sx={{
                                fontSize: { xs: '1.8rem', sm: '2.4rem', md: '2.8rem' },
                                fontWeight: 700,
                                color: '#ffffff',
                                letterSpacing: '-0.025em',
                                textWrap: 'balance',
                            }}
                        >
                            Engineering Highlights
                        </Typography>
                        <Typography
                            sx={{
                                color: 'rgba(255, 255, 255, 0.65)',
                                fontSize: { xs: '0.9rem', md: '1rem' },
                                mt: 1,
                                maxWidth: '640px',
                                mx: { xs: 0, md: 'auto' },
                                textWrap: 'pretty',
                            }}
                        >
                            Core architectural principles applied across production web applications, backend services, and automated data pipelines.
                        </Typography>
                    </motion.div>
                </Box>

                <Grid container spacing={{ xs: 2.5, sm: 3, md: 3.5 }}>
                    {highlights.map((item, index) => (
                        <Grid size={{ xs: 12, sm: 6 }} key={item.title}>
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: index * 0.08 }}
                                style={{ height: '100%' }}
                            >
                                <Box
                                    component="article"
                                    sx={{
                                        p: { xs: 2.5, md: 3 },
                                        height: '100%',
                                        background: '#090a0f',
                                        border: '1px solid rgba(255, 255, 255, 0.08)',
                                        borderRadius: '12px',
                                        transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                                        '&:hover': {
                                            background: '#0f1118',
                                            borderColor: 'rgba(0, 255, 65, 0.4)',
                                            transform: 'translateY(-2px)',
                                        },
                                    }}
                                >
                                    <Box
                                        sx={{
                                            width: 44,
                                            height: 44,
                                            borderRadius: '8px',
                                            background: 'rgba(0, 255, 65, 0.06)',
                                            border: '1px solid rgba(0, 255, 65, 0.2)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            mb: 2,
                                        }}
                                    >
                                        {item.icon}
                                    </Box>
                                    <Typography
                                        sx={{
                                            fontSize: '1.05rem',
                                            fontWeight: 600,
                                            color: '#ffffff',
                                            letterSpacing: '-0.01em',
                                            mb: 1,
                                            fontFamily: 'Geist, sans-serif',
                                        }}
                                    >
                                        {item.title}
                                    </Typography>
                                    <Typography
                                        sx={{
                                            fontSize: '0.88rem',
                                            color: 'rgba(255, 255, 255, 0.65)',
                                            lineHeight: 1.65,
                                            fontFamily: 'Geist, sans-serif',
                                            textWrap: 'pretty',
                                        }}
                                    >
                                        {item.description}
                                    </Typography>
                                </Box>
                            </motion.div>
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </Box>
    );
};

export default EngineeringHighlights;
