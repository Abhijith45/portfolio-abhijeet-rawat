import React, { useState, useEffect, useRef } from 'react';
import { Box, Container, Typography, Button, Grid, Stack } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LaunchIcon from '@mui/icons-material/Launch';
import EmailIcon from '@mui/icons-material/Email';
import SocialButtons from '../../components/SocialButtons';
import { useProfile } from '../../context/ProfileContext';

const CHIP_TEXTS = ['Open to Work', 'Available for Freelancing'];

const HeroSection = () => {
    const navigate = useNavigate();
    const { profile } = useProfile();

    // Typewriter effect states for the status chip
    const textIndexRef = useRef(0);
    const [displayedText, setDisplayedText] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const fullText = CHIP_TEXTS[textIndexRef.current];
        let timer;

        if (!isDeleting) {
            // Typing characters
            if (displayedText.length < fullText.length) {
                timer = setTimeout(() => {
                    setDisplayedText(fullText.slice(0, displayedText.length + 1));
                }, 85);
            } else {
                // Pause before deleting
                timer = setTimeout(() => {
                    setIsDeleting(true);
                }, 2200);
            }
        } else {
            // Deleting characters
            if (displayedText.length > 0) {
                timer = setTimeout(() => {
                    setDisplayedText(fullText.slice(0, displayedText.length - 1));
                }, 40);
            } else {
                // Switch to the next text and begin typing
                textIndexRef.current = (textIndexRef.current + 1) % CHIP_TEXTS.length;
                setIsDeleting(false);
            }
        }

        return () => clearTimeout(timer);
    }, [displayedText, isDeleting]);

    const navigateToWork = () => {
        navigate('/work');
    };

    return (
        <Box
            component="section"
            id="hero"
            sx={{
                minHeight: { xs: 'auto', md: 'calc(100vh - 80px)' },
                display: 'flex',
                alignItems: 'center',
                pt: { xs: 9, sm: 8, md: 6 },
                pb: { xs: 6, md: 8 },
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            {/* Clean subtle ambient backdrop */}
            {/* <Box
                sx={{
                    position: 'absolute',
                    top: '15%',
                    right: '5%',
                    width: '350px',
                    height: '350px',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.02) 0%, transparent 70%)',
                    pointerEvents: 'none',
                }}
            /> */}

            <Container maxWidth="lg" sx={{ px: { xs: 2.5, sm: 3, md: 4 } }}>
                <Grid container spacing={{ xs: 4, md: 5 }} alignItems="center">
                    {/* Left Column: Constrained to 680px max-width per landing-page-design B5 */}
                    <Grid size={{ xs: 12, md: 7 }} sx={{ maxWidth: '680px' }}>
                        {/* Status Chip with Dynamic Collapsing Typewriter Effect */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <Box
                                sx={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 0.5,
                                    py: 0.6,
                                    px: 1.5,
                                    mb: 2.5,
                                    borderRadius: '6px',
                                    background: 'rgba(255, 255, 255, 0.03)',
                                    border: '1px solid #00FF41',
                                    minHeight: '28px',
                                    width: 'fit-content',
                                    transition: 'all 0.15s ease',
                                }}
                            >
                                <Typography
                                    sx={{
                                        fontFamily: 'Geist Mono, monospace',
                                        fontSize: '0.75rem',
                                        color: '#00FF41',
                                        letterSpacing: '0.04em',
                                        fontWeight: 500,
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {displayedText}
                                </Typography>
                                <Box
                                    component="span"
                                    sx={{
                                        display: 'inline-block',
                                        width: '6px',
                                        height: '12px',
                                        background: '#00FF41',
                                        animation: 'pulseCursor 0.9s infinite',
                                        '@keyframes pulseCursor': {
                                            '0%, 100%': { opacity: 1 },
                                            '50%': { opacity: 0 },
                                        },
                                    }}
                                />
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
                                        sm: '3.2rem',
                                        md: '3.6rem',
                                        lg: '4rem',
                                    },
                                    fontWeight: 700,
                                    lineHeight: 1.1,
                                    letterSpacing: '-0.03em',
                                    color: '#ffffff',
                                    mb: 2,
                                    textWrap: 'balance',
                                }}
                            >
                                Hi, I am
                                <br />
                                Abhijeet Rawat.
                                <br />
                                <Box
                                    component="span"
                                    sx={{
                                        display: 'inline-block',
                                        mt: 0.5,
                                        borderRadius: '4px',
                                        background: '#00FF41',
                                        color: '#000000',
                                        '&::selection': {
                                            background: '#050505',
                                            color: '#00FF41',
                                        },
                                    }}
                                >
                                    Full-Stack Developer.
                                </Box>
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
                                    fontSize: { xs: '0.95rem', md: '1.075rem' },
                                    lineHeight: 1.45,
                                    maxWidth: '620px',
                                    mb: 3.5,
                                    textWrap: 'pretty',
                                }}
                            >
                                I build web applications, backend services, and practical business tools using JavaScript, React, Next.js, and Node.js. 
                                My experience includes CRM workflows, database-driven applications, REST APIs, and third-party integrations.
                            </Typography>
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
                                    onClick={navigateToWork}
                                    variant="contained"
                                    endIcon={<LaunchIcon sx={{ fontSize: 18 }} />}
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
                                    Explore My Work
                                </Button>
                                <Button
                                    disableRipple
                                    component="a"
                                    href={profile?.resumeURL || "https://docs.google.com/document/d/1azXMe6AKB34DnnR3ogXqRry5aSpHL5IUCqf5qV7FqgA/edit?usp=sharing"}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    variant="outlined"
                                    endIcon={<LaunchIcon sx={{ fontSize: 18 }} />}
                                    sx={{
                                        borderColor: 'rgba(255, 255, 255, 0.2)',
                                        color: 'rgba(255, 255, 255, 0.88)',
                                        fontWeight: 500,
                                        background:'#050505',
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
                        
                        {/* Other Roles */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <Stack direction={"row"} columnGap={1} rowGap={1} flexWrap={'wrap'} sx={{mb:2.5}}>
                            {["React Developer", "Node.js Developer","Software Developer","MERN Stack Developer", "Web Developer"].map((item)=>(
                                <Box
                                    key={item}
                                    sx={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 1,
                                        py: 0.6,
                                        px: 1.5,
                                        borderRadius: '6px',
                                        background: 'rgba(255, 255, 255, 0.03)',
                                        border: '1px solid #00FF41',
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            fontFamily: 'Geist Mono, monospace',
                                            fontSize: '0.75rem',
                                            color: '#00FF41',
                                            letterSpacing: '0.04em',
                                            fontWeight: 500,
                                        }}
                                    >
                                        {item}
                                    </Typography>
                                </Box>
                            ))}
                            </Stack>
                        </motion.div>

                        {/* Social Profile Links & Direct Contact Email */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.75 }}
                        >
                            <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2 } }}>
                                <SocialButtons />
                                <Box
                                    component="a"
                                    href={`mailto:${profile?.email || 'abhijeetrawat45@gmail.com'}?subject=Portfolio%20Inquiry`}
                                    sx={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 0.9,
                                        color: '#ffffff',
                                        textDecoration: 'none',
                                        fontSize: '0.8rem',
                                        fontFamily: 'Geist Mono, monospace',
                                        fontWeight: 600,
                                        letterSpacing: '0.02em',
                                        px: 1.4,
                                        py: 0.7,
                                        borderRadius: '6px',
                                        background: 'rgba(0, 255, 65, 0.04)',
                                        border: '1px solid rgba(0, 255, 65, 0.25)',
                                        transition: 'all 0.25s ease',
                                        '&:hover': {
                                            color: '#00FF41',
                                            borderColor: '#00FF41',
                                            background: 'rgba(0, 255, 65, 0.1)',
                                            boxShadow: '0 0 12px rgba(0, 255, 65, 0.25)',
                                        },
                                    }}
                                >
                                    <EmailIcon sx={{ fontSize: 17, color: '#00FF41' }} />
                                    {profile?.email || 'abhijeetrawat45@gmail.com'}
                                </Box>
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
                                        px: 1,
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
                                        p: 2,
                                        fontFamily: 'Geist Mono, monospace',
                                        fontSize: '0.78rem',
                                        lineHeight: 1.7,
                                    }}
                                >
                                    {[
                                        {
                                            id: 'code-row-1',
                                            lineNum: 1,
                                            indent: 0,
                                            tokens: [
                                                { text: '// Engineering Profile', color: 'rgba(255,255,255,0.35)' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-2',
                                            lineNum: 2,
                                            indent: 0,
                                            tokens: [
                                                { text: 'export const ', color: '#c792ea' },
                                                { text: 'engineer', color: '#82aaff' },
                                                { text: ' = {', color: 'rgba(255,255,255,0.7)' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-3',
                                            lineNum: 3,
                                            indent: 1,
                                            tokens: [
                                                { text: 'language: ', color: '#ffcb6b' },
                                                { text: '["JavaScript", "TypeScript", "HTML",', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-4',
                                            lineNum: null,
                                            indent: 1,
                                            tokens: [
                                                { text: '"CSS", "SQL"],', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-5',
                                            lineNum: 4,
                                            indent: 1,
                                            tokens: [
                                                { text: 'frontend: ', color: '#ffcb6b' },
                                                { text: '["React.js", "Next.js", "React Native', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-6',
                                            lineNum: null,
                                            indent: 1,
                                            tokens: [
                                                { text: '(Expo)", "Redux Toolkit", "Zustand"],', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-7',
                                            lineNum: 5,
                                            indent: 1,
                                            tokens: [
                                                { text: 'styling: ', color: '#ffcb6b' },
                                                { text: '["Tailwind", "MUI", "ShadcnUI"],', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-8',
                                            lineNum: 6,
                                            indent: 1,
                                            tokens: [
                                                { text: 'backend: ', color: '#ffcb6b' },
                                                { text: '["Node.js", "Express", "REST APIs",', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-9',
                                            lineNum: null,
                                            indent: 1,
                                            tokens: [
                                                { text: '"Webhook", "Prisma"],', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-10',
                                            lineNum: 7,
                                            indent: 1,
                                            tokens: [
                                                { text: 'database: ', color: '#ffcb6b' },
                                                { text: '["PostgreSQL", "MongoDB",', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-11',
                                            lineNum: null,
                                            indent: 1,
                                            tokens: [
                                                { text: '"Firestore", "Sanity"],', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-12',
                                            lineNum: 8,
                                            indent: 1,
                                            tokens: [
                                                { text: 'integrations: ', color: '#ffcb6b' },
                                                { text: '["Google APIs", "Cloudinary",', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-13',
                                            lineNum: null,
                                            indent: 1,
                                            tokens: [
                                                { text: '"Stripe", "Clerk", "Firebase"],', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-14',
                                            lineNum: 9,
                                            indent: 1,
                                            tokens: [
                                                { text: 'deployment: ', color: '#ffcb6b' },
                                                { text: '["Git & Github", "Vercel", "Netlify",', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-15',
                                            lineNum: null,
                                            indent: 1,
                                            tokens: [
                                                { text: '"Render", "Supabase", "Neon", "Mongodb Atlas",', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-16',
                                            lineNum: null,
                                            indent: 1,
                                            tokens: [
                                                { text: '"Cloudflare", "Github Actions"],', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-17',
                                            lineNum: 10,
                                            indent: 1,
                                            tokens: [
                                                { text: 'ai-development: ', color: '#ffcb6b' },
                                                { text: '["Antigravity", "Google AI', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-18',
                                            lineNum: null,
                                            indent: 1,
                                            tokens: [
                                                { text: 'Studio", "Lovable", "Emergent", "v0"],', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-19',
                                            lineNum: 11,
                                            indent: 1,
                                            tokens: [
                                                { text: 'availability: ', color: '#ffcb6b' },
                                                { text: '"Immediate Joiner",', color: '#c3e88d' },
                                            ],
                                        },
                                        {
                                            id: 'code-row-20',
                                            lineNum: 12,
                                            indent: 0,
                                            tokens: [
                                                { text: '};', color: 'rgba(255,255,255,0.7)' },
                                            ],
                                        },
                                    ].map((row) => (
                                        <Box
                                            key={row.id}
                                            sx={{ display: 'flex', alignItems: 'baseline' }}
                                        >
                                            <Typography
                                                sx={{
                                                    color: 'rgba(255,255,255,0.22)',
                                                    mr: 2,
                                                    fontSize: '0.72rem',
                                                    minWidth: '22px',
                                                    userSelect: 'none',
                                                    textAlign: 'right',
                                                    fontFamily: 'Geist Mono, monospace',
                                                    flexShrink: 0,
                                                }}
                                            >
                                                {row.lineNum !== null ? row.lineNum : ''}
                                            </Typography>
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    flexWrap: 'wrap',
                                                    pl: row.indent * 2,
                                                    fontFamily: 'Geist Mono, monospace',
                                                    fontSize: '0.78rem',
                                                    whiteSpace: 'pre',
                                                }}
                                            >
                                                {row.tokens.map((token, tIdx) => (
                                                    <span key={tIdx} style={{ color: token.color }}>
                                                        {token.text}
                                                    </span>
                                                ))}
                                            </Box>
                                        </Box>
                                    ))}
                                    {/* Cursor line */}
                                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                                        <Typography
                                            sx={{
                                                color: 'rgba(255,255,255,0.22)',
                                                mr: 2,
                                                fontSize: '0.72rem',
                                                minWidth: '22px',
                                                userSelect: 'none',
                                                textAlign: 'right',
                                                fontFamily: 'Geist Mono, monospace',
                                            }}
                                        >
                                            {/* Blank line number or empty */}
                                        </Typography>
                                        <Box
                                            component="span"
                                            sx={{
                                                display: 'inline-block',
                                                width: 8,
                                                height: 15,
                                                background: '#00FF41',
                                                animation: 'editorCursorPulse 1s infinite',
                                                '@keyframes editorCursorPulse': {
                                                    '0%, 100%': { opacity: 1 },
                                                    '50%': { opacity: 0 },
                                                },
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
