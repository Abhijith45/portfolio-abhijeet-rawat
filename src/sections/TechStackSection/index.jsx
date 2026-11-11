import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Grid, CircularProgress, Button } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { technologiesApi } from '../../services/api';
import TechIcon from '../../components/TechIcon';
import useCacheSubscription from '../../hooks/useCacheSubscription';

const categories = [
    'Frontend & UI',
    'Backend & Runtime',
    'Databases & Storage',
    'AI & Modern Tooling',
    'DevOps & Tools',
    'Mobile (Foundational)',
];

const fallbackTechByCategory = {
    'Frontend & UI': [
        { name: 'TypeScript', icon: 'typescript' },
        { name: 'JavaScript', icon: 'javascript' },
        { name: 'React', icon: 'react' },
        { name: 'Next.js', icon: 'nextjs' },
        { name: 'HTML5', icon: 'html5' },
        { name: 'CSS3', icon: 'css3' },
        { name: 'Material UI', icon: 'mui' },
        { name: 'Tailwind CSS', icon: 'tailwind' },
        { name: 'Framer Motion', icon: 'framer' },
        { name: 'Redux', icon: 'redux' },
    ],
    'Backend & Runtime': [
        { name: 'Node.js', icon: 'nodejs' },
        { name: 'Express.js', icon: 'express' },
        { name: 'REST APIs', icon: 'fastapi' },
        { name: 'JWT Auth', icon: 'jwt' },
    ],
    'Databases & Storage': [
        { name: 'MongoDB Atlas', icon: 'mongodb' },
        { name: 'MongoDB (Local)', icon: 'mongodb' },
        { name: 'PostgreSQL', icon: 'postgresql' },
        { name: 'Mongoose', icon: 'mongoose' },
        { name: 'MySQL', icon: 'mysql' },
        { name: 'Cloudinary', icon: 'cloudinary' },
    ],
    'AI & Modern Tooling': [
        { name: 'Antigravity', icon: 'antigravity' },
        { name: 'GitHub Copilot', icon: 'copilot' },
        { name: 'Claude', icon: 'claude' },
        { name: 'ChatGPT', icon: 'chatgpt' },
        { name: 'v0 (Vercel)', icon: 'vercel' },
        { name: 'VS Code', icon: 'vscode' },
    ],
    'DevOps & Tools': [
        { name: 'Git', icon: 'git' },
        { name: 'GitHub', icon: 'github' },
        { name: 'Vite', icon: 'vite' },
        { name: 'Postman', icon: 'postman' },
        { name: 'Netlify', icon: 'netlify' },
        { name: 'Render', icon: 'render' },
        { name: 'npm', icon: 'npm' },
    ],
    'Mobile (Foundational)': [
        { name: 'React Native', icon: 'react native' },
        { name: 'Cross-Platform UI', icon: 'react' },
        { name: 'Mobile API Sync', icon: 'fastapi' },
    ],
};

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.08,
            delayChildren: 0.1,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 35 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.45,
            ease: [0.22, 1, 0.36, 1],
        },
    },
};

const TechStackSection = () => {
    const [selectedCategory, setSelectedCategory] = useState(categories[0]);
    const [techByCategory, setTechByCategory] = useState(fallbackTechByCategory);
    // Display fallback items immediately on 0ms load while refreshing in background
    const [loading, setLoading] = useState(false);

    const fetchTech = async () => {
        try {
            const res = await technologiesApi.getAll();
            if (res.data?.success && res.data?.data?.length > 0) {
                const grouped = {};
                categories.forEach((cat) => (grouped[cat] = []));

                res.data.data.forEach((item) => {
                    const cat = item.category || 'Frontend & UI';
                    if (!grouped[cat]) grouped[cat] = [];
                    grouped[cat].push({
                        name: item.name,
                        icon: item.icon || item.name.toLowerCase(),
                    });
                });
                setTechByCategory(grouped);
            }
        } catch (err) {
            console.warn('Using fallback tech items:', err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTech();
    }, []);

    // Subscribe to cache invalidation / purge events
    useCacheSubscription('technologies', fetchTech);

    const currentItems = techByCategory[selectedCategory] || [];

    return (
        <Box component="section" id="skills" sx={{ py: { xs: 6, sm: 8, md: 12 }, position: 'relative' }}>
            <span id="tech-stack" style={{ position: 'absolute', top: 0 }} />
            <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3 } }}>
                {/* Header */}
                <motion.div initial={{ opacity: 0, y: -10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                    <Typography
                        align="center"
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
                        Technologies & Tools
                    </Typography>
                    <Typography
                        variant="h2"
                        align="center"
                        sx={{
                            fontSize: { xs: '1.8rem', sm: '2.4rem', md: '3rem' },
                            fontWeight: 700,
                            color: '#fff',
                            letterSpacing: '-0.025em',
                            mb: { xs: 3, md: 4 },
                            textWrap: 'balance',
                        }}
                    >
                        Technical Skills
                    </Typography>
                </motion.div>

                {/* Category Pill Buttons matching attached UI */}
                <Box
                    sx={{
                        display: 'flex',
                        flexWrap: { xs: 'nowrap', sm: 'wrap' },
                        overflowX: { xs: 'auto', sm: 'visible' },
                        justifyContent: { xs: 'flex-start', sm: 'center' },
                        gap: { xs: 1, sm: 1.5 },
                        mb: { xs: 2.5, md: 3 },
                        px: { xs: 1, sm: 0 },
                        py: { xs: 0.5, sm: 0 },
                        scrollbarWidth: 'none',
                        '&::-webkit-scrollbar': { display: 'none' },
                        WebkitOverflowScrolling: 'touch',
                    }}
                >
                    {categories.map((cat) => {
                        const isSelected = selectedCategory === cat;
                        return (
                            <Button
                                disableRipple
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                sx={{
                                    px: { xs: 1.8, sm: 2.6 },
                                    py: { xs: 0.8, sm: 1 },
                                    borderRadius: '8px',
                                    fontFamily: 'Geist, sans-serif',
                                    fontSize: { xs: '0.75rem', sm: '0.82rem' },
                                    fontWeight: 600,
                                    letterSpacing: '0.03em',
                                    textTransform: 'none',
                                    whiteSpace: 'nowrap',
                                    flexShrink: 0,
                                    color: isSelected ? '#00FF41' : 'rgba(255,255,255,0.7)',
                                    background: isSelected ? 'rgba(0,255,65,0.06)' : '#090a0f',
                                    border: isSelected ? '1px solid rgba(0, 255, 65, 0.4)' : '1px solid rgba(255,255,255,0.1)',
                                    boxShadow: 'none',
                                    transition: 'all 0.2s ease-in-out',
                                    '&:hover': {
                                        background: isSelected ? 'rgba(0,255,65,0.1)' : 'rgba(255,255,255,0.04)',
                                        border: isSelected ? '1px solid #00FF41' : '1px solid rgba(255,255,255,0.2)',
                                        color: '#fff',
                                    },
                                }}
                            >
                                {cat}
                            </Button>
                        );
                    })}
                </Box>

                {/* Tech Icons Wall Showcase matching screenshot */}
                <Box
                    sx={{
                        p: { xs: 2, sm: 2.5, md: 3 },
                        overflow: 'hidden',
                    }}
                >
                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                            <CircularProgress sx={{ color: '#00FF41' }} />
                        </Box>
                    ) : (
                        /* react-doctor-disable-next-line motion-animate-presence-must-outlive-child */
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={selectedCategory}
                                variants={containerVariants}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.15 }}
                                exit={{ opacity: 0, y: -15, transition: { duration: 0.25 } }}
                            >
                                <Grid container spacing={{ xs: 3, sm: 4, md: 4 }} justifyContent="center">
                                    {currentItems.map((item) => (
                                        <Grid
                                            size={{ xs: 6, sm: 4, md: 3, lg: 2 }}
                                            key={item.name}
                                            sx={{
                                                display: 'flex',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <motion.div
                                                variants={itemVariants}
                                                whileHover={{ y: -4 }}
                                                style={{ width: '100%', maxWidth: '140px' }}
                                            >
                                                <Box
                                                    sx={{
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        p: { xs: 1, sm: 1.5 },
                                                        borderRadius: '10px',
                                                        border: '1px solid transparent',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.3s ease',
                                                        '&:hover': {
                                                            background: 'rgba(255,255,255,0.03)',
                                                            border: '1px solid rgba(0,255,65,0.2)',
                                                            '& .tech-icon-img': {
                                                                filter: 'drop-shadow(0 0 10px rgba(0,255,65,0.58)) brightness(1.2)',
                                                                transform: 'scale(1.08)',
                                                            },
                                                            '& .tech-icon-label': {
                                                                color: '#00FF41',
                                                            },
                                                        },
                                                    }}
                                                >
                                                    <Box
                                                        className="tech-icon-img"
                                                        sx={{
                                                            width: { xs: 40, sm: 48, md: 56 },
                                                            height: { xs: 40, sm: 48, md: 56 },
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            mb: 1.5,
                                                            transition: 'all 0.3s ease',
                                                        }}
                                                    >
                                                        <TechIcon name={item.name} icon={item.icon} size={38} />
                                                    </Box>
                                                    <Typography
                                                        className="tech-icon-label"
                                                        sx={{
                                                            color: 'rgba(255,255,255,0.75)',
                                                            fontFamily: 'Geist, sans-serif',
                                                            fontSize: { xs: '0.78rem', sm: '0.85rem' },
                                                            fontWeight: 500,
                                                            textAlign: 'center',
                                                            transition: 'color 0.25s ease',
                                                        }}
                                                    >
                                                        {item.name}
                                                    </Typography>
                                                </Box>
                                            </motion.div>
                                        </Grid>
                                    ))}
                                </Grid>
                            </motion.div>
                        </AnimatePresence>
                    )}
                </Box>
            </Container>
        </Box>
    );
};

export default TechStackSection;
