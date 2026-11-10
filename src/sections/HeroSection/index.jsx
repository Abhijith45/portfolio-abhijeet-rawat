import React from 'react';
import { Box, Container, Typography, Button, Grid } from '@mui/material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EmailIcon from '@mui/icons-material/Email';
import DownloadIcon from '@mui/icons-material/Download';
import SocialButtons from '../../components/SocialButtons';
import { useProfile } from '../../context/ProfileContext';

const proofPoints = [
    '1.5+ Years Full-Stack Experience',
    'TypeScript, React, Next.js & Node',
    'Available for Immediate Joining',
];

const HeroSection = () => {
    const navigate = useNavigate();
    const { profile } = useProfile();

    const scrollToProjects = () => {
        const el = document.getElementById('projects');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            navigate('/#projects');
        }
    };

    return (
        <Box
            component="section"
            id="hero"
            sx={{
                minHeight: { xs: 'auto', md: 'calc(100vh - 80px)' },
                display: 'flex',
                alignItems: 'center',
                pt: { xs: 12, sm: 14, md: 10 },
                pb: { xs: 6, md: 8 },
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            {/* Clean subtle ambient backdrop */}
            <Box
                sx={{
                    position: 'absolute',
                    top: '15%',
                    right: '5%',
                    width: '350px',
                    height: '350px',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.02) 0%, transparent 70%)',
                    pointerEvents: 'none',
                }}
            />

            <Container maxWidth="lg" sx={{ px: { xs: 2.5, sm: 3, md: 4 } }}>
                <Grid container spacing={{ xs: 4, md: 5 }} alignItems="center">
                    {/* Left Column: Constrained to 680px max-width per landing-page-design B5 */}
                    <Grid size={{ xs: 12, md: 7 }} sx={{ maxWidth: '680px' }}>
                        {/* Status Chip */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <Box
                                sx={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    py: 0.6,
                                    px: 1.5,
                                    mb: 2.5,
                                    borderRadius: '6px',
                                    background: 'rgba(255, 255, 255, 0.03)',
                                    border: '1px solid rgba(255, 255, 255, 0.08)',
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 7,
                                        height: 7,
                                        borderRadius: '50%',
                                        background: '#00FF41',
                                    }}
                                />
                                <Typography
                                    sx={{
                                        fontFamily: 'Geist Mono, monospace',
                                        fontSize: '0.75rem',
                                        color: 'rgba(255, 255, 255, 0.85)',
                                        letterSpacing: '0.04em',
                                        fontWeight: 500,
                                    }}
                                >
                                    Available for Full-Time Roles · Noida / Remote
                                </Typography>
                            </Box>
                        </motion.div>

                        {/* Main Headline */}
                        <motion.div
                            initial={{ opacity: 0, y: 25 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.15 }}
                        >
                            <Typography
                                variant="h1"
                                sx={{
                                    fontSize: {
                                        xs: '2.4rem',
                                        sm: '3.4rem',
                                        md: '3.8rem',
                                        lg: '4.2rem',
                                    },
                                    fontWeight: 700,
                                    lineHeight: 1.08,
                                    letterSpacing: '-0.03em',
                                    color: '#ffffff',
                                    mb: 2,
                                    textWrap: 'balance',
                                }}
                            >
                                Hi, I am Abhijeet Rawat.
                                <br />
                                Full-Stack Developer.
                            </Typography>
                        </motion.div>

                        {/* Subheadline (Authentic, grounded copy) */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                        >
                            <Typography
                                sx={{
                                    color: 'rgba(255, 255, 255, 0.76)',
                                    fontSize: { xs: '0.95rem', md: '1.05rem' },
                                    lineHeight: 1.65,
                                    maxWidth: '620px',
                                    mb: 3.5,
                                    textWrap: 'pretty',
                                }}
                            >
                                Software developer building reliable web applications, responsive landing pages, and REST APIs
                                using TypeScript, React, Next.js, and Node.js. Experienced with document and relational databases
                                (MongoDB, PostgreSQL) and leveraging modern AI workflows for rapid, tested delivery.
                            </Typography>
                        </motion.div>

                        {/* Above-the-Fold Proof Signals Strip */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.45 }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 1.25,
                                    mb: 4,
                                }}
                            >
                                {proofPoints.map((point) => (
                                    <Box
                                        key={point}
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 0.8,
                                            py: 0.5,
                                            px: 1.25,
                                            borderRadius: '6px',
                                            background: 'rgba(255, 255, 255, 0.02)',
                                            border: '1px solid rgba(255, 255, 255, 0.08)',
                                        }}
                                    >
                                        <CheckCircleOutlineIcon sx={{ color: '#00FF41', fontSize: 15 }} />
                                        <Typography
                                            sx={{
                                                fontSize: '0.78rem',
                                                color: 'rgba(255, 255, 255, 0.82)',
                                                fontFamily: 'Geist Mono, monospace',
                                                letterSpacing: '0.02em',
                                            }}
                                        >
                                            {point}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        </motion.div>

                        {/* Simplified Action Hierarchy: 1 Primary + 1 Secondary */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.6 }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    gap: 2,
                                    flexWrap: 'wrap',
                                    mb: 4,
                                }}
                            >
                                <Button
                                    disableRipple
                                    onClick={scrollToProjects}
                                    variant="contained"
                                    endIcon={<ArrowForwardIcon sx={{ fontSize: 18 }} />}
                                    sx={{
                                        background: '#00FF41',
                                        color: '#000000',
                                        fontWeight: 600,
                                        fontSize: '0.9rem',
                                        px: 3,
                                        py: 1,
                                        borderRadius: '8px',
                                        transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                                        '&:hover': {
                                            background: '#39FF14',
                                            transform: 'translateY(-2px)',
                                        },
                                        '&:active': {
                                            transform: 'scale(0.98)',
                                        },
                                    }}
                                >
                                    Explore Selected Work
                                </Button>
                                <Button
                                    disableRipple
                                    component="a"
                                    href={profile?.resumeURL || "https://docs.google.com/document/d/1azXMe6AKB34DnnR3ogXqRry5aSpHL5IUCqf5qV7FqgA/edit?usp=sharing"}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    variant="outlined"
                                    endIcon={<DownloadIcon sx={{ fontSize: 18 }} />}
                                    sx={{
                                        borderColor: 'rgba(255, 255, 255, 0.2)',
                                        color: 'rgba(255, 255, 255, 0.88)',
                                        fontWeight: 500,
                                        fontSize: '0.9rem',
                                        px: 2.75,
                                        py: 1,
                                        borderRadius: '8px',
                                        transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                                        '&:hover': {
                                            borderColor: '#00FF41',
                                            color: '#00FF41',
                                            background: 'rgba(0, 255, 65, 0.04)',
                                            transform: 'translateY(-2px)',
                                        },
                                    }}
                                >
                                    Resume
                                </Button>
                            </Box>
                        </motion.div>

                        {/* Social Profile Links */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.75 }}
                        >
                            <Box sx={{ mb: 2 }}>
                                <SocialButtons />
                            </Box>
                        </motion.div>
                    </Grid>

                    {/* Right Column: Clean Architectural Telemetry Card */}
                    <Grid size={{ xs: 12, md: 5 }}>
                        <motion.div
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.3 }}
                        >
                            <Box
                                sx={{
                                    background: '#090a0f',
                                    border: '1px solid rgba(255, 255, 255, 0.08)',
                                    borderRadius: '12px',
                                    overflow: 'hidden',
                                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6)',
                                    display: { xs: 'none', md: 'block' },
                                }}
                            >
                                {/* Editor Header */}
                                <Box
                                    sx={{
                                        background: '#06070a',
                                        px: 2,
                                        py: 1.25,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1,
                                        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
                                    }}
                                >
                                    {['#ff5f57', '#febc2e', '#28c840'].map((color) => (
                                        <Box
                                            key={color}
                                            sx={{ width: 9, height: 9, borderRadius: '50%', background: color }}
                                        />
                                    ))}
                                    <Typography
                                        sx={{
                                            ml: 2,
                                            color: 'rgba(255, 255, 255, 0.45)',
                                            fontSize: '0.72rem',
                                            fontFamily: 'Geist Mono, monospace',
                                        }}
                                    >
                                        architecture.config.ts
                                    </Typography>
                                </Box>

                                {/* Code / Architecture Specs */}
                                <Box
                                    sx={{
                                        p: 2.5,
                                        fontFamily: 'Geist Mono, monospace',
                                        fontSize: '0.78rem',
                                        lineHeight: 1.85,
                                    }}
                                >
                                    {[
                                        { color: 'rgba(255,255,255,0.35)', content: '// Production Stack & Engineering Architecture' },
                                        { color: '#c792ea', content: 'export const', rest: ' engineer = {' },
                                        { color: 'rgba(255,255,255,0.55)', content: '  frontend:', rest: ' ["TypeScript", "React", "Next.js"],', restColor: '#c3e88d' },
                                        { color: 'rgba(255,255,255,0.55)', content: '  backend:', rest: ' ["Node.js", "Express", "REST APIs"],', restColor: '#c3e88d' },
                                        { color: 'rgba(255,255,255,0.55)', content: '  database:', rest: ' ["MongoDB Atlas", "PostgreSQL"],', restColor: '#c3e88d' },
                                        { color: 'rgba(255,255,255,0.55)', content: '  acceleration:', rest: ' ["Antigravity", "Copilot", "Claude", "v0"],', restColor: '#c3e88d' },
                                        { color: 'rgba(255,255,255,0.55)', content: '  testing:', rest: ' ["Vitest", "Zod Validation", "37 Specs"],', restColor: '#c3e88d' },
                                        { color: 'rgba(255,255,255,0.55)', content: '  availability:', rest: ' "Immediate (Noida / Remote)",', restColor: '#c3e88d' },
                                        { color: 'rgba(255,255,255,0.7)', content: '};' },
                                    ].map((line, i) => (
                                        <Box key={line.content} sx={{ display: 'flex', alignItems: 'baseline' }}>
                                            <Typography
                                                sx={{
                                                    color: 'rgba(255,255,255,0.18)',
                                                    mr: 2,
                                                    fontSize: '0.68rem',
                                                    minWidth: '20px',
                                                    userSelect: 'none',
                                                    textAlign: 'right',
                                                    fontFamily: 'Geist Mono, monospace',
                                                    flexShrink: 0,
                                                }}
                                            >
                                                {i + 1}
                                            </Typography>
                                            <Typography
                                                sx={{
                                                    color: line.color,
                                                    fontFamily: 'Geist Mono, monospace',
                                                    fontSize: '0.78rem',
                                                    whiteSpace: 'pre-wrap',
                                                    wordBreak: 'break-word',
                                                }}
                                            >
                                                {line.content}
                                                {line.rest && (
                                                    <span style={{ color: line.restColor || 'rgba(255,255,255,0.7)', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                                        {line.rest}
                                                    </span>
                                                )}
                                            </Typography>
                                        </Box>
                                    ))}
                                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                                        <Typography
                                            sx={{
                                                color: 'rgba(255,255,255,0.18)',
                                                mr: 2,
                                                fontSize: '0.68rem',
                                                minWidth: '20px',
                                                userSelect: 'none',
                                                textAlign: 'right',
                                                fontFamily: 'Geist Mono, monospace',
                                            }}
                                        >
                                            9
                                        </Typography>
                                        <Box
                                            sx={{
                                                width: 8,
                                                height: 14,
                                                background: '#00FF41',
                                                opacity: 0.8,
                                            }}
                                        />
                                    </Box>
                                </Box>
                            </Box>
                        </motion.div>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
};

export default HeroSection;
