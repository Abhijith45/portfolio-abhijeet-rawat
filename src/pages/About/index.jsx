import React from 'react';
import { Box, Container, Typography, Grid, Card } from '@mui/material';
import { motion } from 'framer-motion';
import TerminalIcon from '@mui/icons-material/Terminal';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import useSEO from '../../hooks/useSEO';
import ExperienceTimeline from '../../sections/ExperienceTimeline';
import EducationSection from '../../sections/EducationSection';

// Core Pillars (deconstructed from previous text essay)
const engineeringPillars = [
    {
        title: 'Full-Stack Development',
        icon: <TerminalIcon sx={{ fontSize: 22, color: '#00FF41' }} />,
        content:
            'I work across frontend and backend development, building responsive interfaces, REST APIs, and database-driven applications. My primary stack includes JavaScript, React, Next.js, Node.js, Express, PostgreSQL, and MongoDB.',
        tags: ['React.js', 'Next.js', 'Node.js', 'Express.js', 'MongoDB', 'PostgreSQL'],
    },
    {
        title: 'AI-Assisted Development',
        icon: <AutoAwesomeIcon sx={{ fontSize: 22, color: '#00FF41' }} />,
        content:
            'I use AI development tools to explore solutions, understand unfamiliar code, speed up implementation, and debug issues. I review and validate generated code, test important workflows, and make sure I understand the implementation before relying on it.',
        tags: ['Antigravity', 'Claude Code', 'Copilot', 'Codex', 'ChatGPT'],
    },
    {
        title: 'Development & Delivery',
        icon: <VerifiedUserOutlinedIcon sx={{ fontSize: 22, color: '#00FF41' }} />,
        content:
            'I have worked across the development lifecycle, from understanding requirements and implementing features to debugging, deployment, and maintenance. I pay attention to validation, error handling, logging, and the practical details that make applications easier to maintain.',
        tags: ['API Integration','Automated Testing', 'Debugging', 'Deployment', 'Logging'],
    },
];

const About = () => {
    useSEO({
        title: 'About Abhijeet Rawat — Full Stack Developer with 1.5+ Years Experience',
        description:
            'Learn about Abhijeet Rawat — Full Stack Developer based in Noida, India. 1.5+ years of professional experience with MERN stack, REST APIs, B2B SaaS, and automation systems. Explore his career timeline, education, and engineering philosophy.',
        canonical: 'https://abhijeet-rawat-portfolio.netlify.app/about',
        keywords:
            'Abhijeet Rawat About, Full Stack Developer Biography, MERN Developer Career, Software Engineer Noida India, Backend Developer Experience, Node.js React Developer Profile',
    });

    return (
        <main>
            {/* Hero Section */}
            <Box component="section" sx={{ pt: { xs: 4, sm:6, md: 8 }, pb: { xs: 4, md: 6 } }}>
                <Container maxWidth="lg">
                    {/* Eyebrow Label */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Typography
                            sx={{
                                fontFamily: 'Geist Mono, monospace',
                                fontSize: '0.78rem',
                                color: '#00FF41',
                                letterSpacing: '0.15em',
                                mb: 1.5,
                                textTransform: 'uppercase',
                                fontWeight: 500,
                            }}
                        >
                            Background & Overview
                        </Typography>
                    </motion.div>

                    {/* Main Page Title */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                    >
                        <Typography
                            variant="h1"
                            sx={{
                                fontSize: { xs: '2.6rem', sm: '3.4rem', md: '4.2rem' },
                                fontWeight: 700,
                                lineHeight: 1.05,
                                letterSpacing: '-0.03em',
                                mb: 3.5,
                                textWrap: 'balance',
                            }}
                        >
                            About{' '}
                            <Box component="span" sx={{ color: '#00FF41' }}>
                                Me
                            </Box>
                        </Typography>
                    </motion.div>

                    {/* Product-First Engineering Manifesto Card (Mac Terminal Header) */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                    >
                        <Card
                            sx={{
                                background: '#07080b',
                                borderRadius: '12px',
                                border: '1px solid rgba(0, 255, 65, 0.25)',
                                overflow: 'hidden',
                                boxShadow: '0 12px 35px rgba(0, 0, 0, 0.8), 0 0 20px rgba(0, 255, 65, 0.06)',
                                mb: 4.5,
                            }}
                        >
                            {/* Mac Terminal Title Bar */}
                            <Box
                                sx={{
                                    px: 2,
                                    py: 1,
                                    background: '#0a0d14',
                                    borderBottom: '1px solid rgba(0, 255, 65, 0.15)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                                    <Box sx={{ width: 9, height: 9, borderRadius: '50%', background: '#ff5f56' }} />
                                    <Box sx={{ width: 9, height: 9, borderRadius: '50%', background: '#ffbd2e' }} />
                                    <Box sx={{ width: 9, height: 9, borderRadius: '50%', background: '#27c93f' }} />
                                </Box>
                                <Typography
                                    sx={{
                                        fontFamily: 'Geist Mono, monospace',
                                        fontSize: '0.72rem',
                                        color: 'rgba(255, 255, 255, 0.45)',
                                        letterSpacing: '0.08em',
                                    }}
                                >
                                    manifesto.md
                                </Typography>
                                <Box sx={{ width: 35 }} />
                            </Box>

                            {/* Lead Quote */}
                            <Box sx={{ p: { xs: 2.5, sm: 3.5, md: 4 } }}>
                                <Typography
                                    sx={{
                                        fontFamily: 'Geist, sans-serif',
                                        color: '#ffffff',
                                        fontSize: { xs: '1.1rem', sm: '1.3rem', md: '1.45rem' },
                                        lineHeight: 1.45,
                                        fontWeight: 600,
                                        letterSpacing: '-0.015em',
                                        textWrap: 'pretty',
                                        borderLeft: '3px solid #00FF41',
                                        pl: { xs: 2, sm: 2.5 },
                                    }}
                                >
                                    "I care about understanding the problem first, then building the simplest maintainable solution that actually solves it."
                                </Typography>
                            </Box>
                        </Card>
                    </motion.div>

                    {/* 3-Pillar Capability Grid */}
                    <Grid container spacing={{ xs: 2.5, md: 3 }}>
                        {engineeringPillars.map((pillar, idx) => (
                            <Grid size={{ xs: 12, md: 4 }} key={pillar.tag}>
                                <motion.div
                                    initial={{ opacity: 0, y: 25 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: 0.25 + idx * 0.1 }}
                                    style={{ height: '100%' }}
                                >
                                    <Card
                                        sx={{
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'space-between',
                                            background: '#07080b',
                                            border: '1px solid rgba(0, 255, 65, 0.18)',
                                            borderRadius: '10px',
                                            p: { xs: 2.2, sm: 3 },
                                            transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
                                            '&:hover': {
                                                borderColor: '#00FF41',
                                                boxShadow: '0 0 20px rgba(0, 255, 65, 0.15)',
                                            },
                                        }}
                                    >
                                        <Box>
                                            {/* Tag & Icon Row */}
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    mb: 1.5,
                                                }}
                                            >
                                                <Typography
                                                    sx={{
                                                        fontFamily: 'Geist Mono, monospace',
                                                        fontSize: '0.68rem',
                                                        color: '#00FF41',
                                                        letterSpacing: '0.1em',
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    {pillar.tag}
                                                </Typography>
                                                {pillar.icon}
                                            </Box>

                                            {/* Pillar Title */}
                                            <Typography
                                                variant="h3"
                                                sx={{
                                                    fontFamily: 'Geist, sans-serif',
                                                    fontSize: { xs: '1.15rem', sm: '1.25rem' },
                                                    fontWeight: 700,
                                                    color: '#ffffff',
                                                    letterSpacing: '-0.01em',
                                                    mb: 1.5,
                                                }}
                                            >
                                                {pillar.title}
                                            </Typography>

                                            {/* Pillar Description */}
                                            <Typography
                                                sx={{
                                                    fontFamily: 'Geist, sans-serif',
                                                    fontSize: '0.88rem',
                                                    lineHeight: 1.62,
                                                    color: 'rgba(255, 255, 255, 0.76)',
                                                    mb: 2.5,
                                                }}
                                            >
                                                {pillar.content}
                                            </Typography>
                                        </Box>

                                        {/* Technology / Focus Tags */}
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                flexWrap: 'wrap',
                                                gap: 0.6,
                                                pt: 1.8,
                                                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                                            }}
                                        >
                                            {pillar.tags.map((t) => (
                                                <Box
                                                    key={t}
                                                    sx={{
                                                        fontFamily: 'Geist Mono, monospace',
                                                        fontSize: '0.68rem',
                                                        color: 'rgba(0, 255, 65, 0.85)',
                                                        background: 'rgba(0, 255, 65, 0.04)',
                                                        border: '1px solid rgba(0, 255, 65, 0.18)',
                                                        borderRadius: '3px',
                                                        px: 0.8,
                                                        py: 0.2,
                                                    }}
                                                >
                                                    [ {t} ]
                                                </Box>
                                            ))}
                                        </Box>
                                    </Card>
                                </motion.div>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>

            {/* Experience Timeline (Scroll-Locked Stacking) */}
            <ExperienceTimeline />

            {/* Education Section */}
            <EducationSection />
        </main>
    );
};

export default About;
