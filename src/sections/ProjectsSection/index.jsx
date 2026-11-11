import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Grid, Button } from '@mui/material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ProjectCard from '../../components/ProjectCard';
import { projectsApi } from '../../services/api';
import useCacheSubscription from '../../hooks/useCacheSubscription';

const fallbackFeaturedProjects = [
    {
        _id: 'featured-fb-1',
        title: 'Cyberpunk Portfolio & Admin Engine',
        description: 'Full-stack developer portfolio and management platform built with React and Node.js.',
        techStack: ['React', 'Node.js', 'Express', 'MongoDB'],
        category: 'Full Stack',
        liveURL: 'https://abhijeet-rawat-portfolio.netlify.app',
        githubURL: 'https://github.com/Abhijith45/portfolio-abhijeet-rawat',
    },
    {
        _id: 'featured-fb-2',
        title: 'Lead Distribution CRM',
        description: 'Enterprise workflow engine automating inbound lead capture, qualification, and routing.',
        techStack: ['Node.js', 'Express', 'MongoDB', 'REST APIs'],
        category: 'Backend & API',
        liveURL: 'https://github.com/Abhijith45',
        githubURL: 'https://github.com/Abhijith45',
    },
    {
        _id: 'featured-fb-3',
        title: 'Dynamic Webhook Integration Hub',
        description: 'Serverless integration bridge processing incoming event streams and Google Sheets pipelines.',
        techStack: ['JavaScript', 'Webhooks', 'Google Apps Script', 'Node.js'],
        category: 'Automation & Scripts',
        liveURL: 'https://github.com/Abhijith45',
        githubURL: 'https://github.com/Abhijith45',
    },
];

const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1 } },
};

const cardVariants = {
    hidden: { opacity: 0, y: 25 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};

const ProjectsSection = () => {
    const [projects, setProjects] = useState(fallbackFeaturedProjects);
    const [hasMore, setHasMore] = useState(false);
    const navigate = useNavigate();

    const fetchProjects = async () => {
        try {
            const res = await projectsApi.getFeatured();
            if (res.data?.success && Array.isArray(res.data?.data) && res.data.data.length > 0) {
                setProjects(res.data.data);
                setHasMore(Boolean(res.data.hasMore));
            }
        } catch (err) {
            console.warn('Using fallback featured projects:', err.message);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    // Subscribe to cache invalidation / purge events
    useCacheSubscription('projects', fetchProjects);

    // Render projects (fallback or dynamic)
    if (!projects || projects.length === 0) {
        return null;
    }

    return (
        <Box component="section" id="projects" sx={{ py: { xs: 6, sm: 8, md: 12 }, position: 'relative' }}>
            {/* Constrained container maxWidth to 1200px matching Navbar & other sections */}
            <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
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
                        Portfolio Projects
                    </Typography>
                    <Typography
                        variant="h2"
                        align="center"
                        sx={{
                            fontSize: { xs: '1.8rem', sm: '2.4rem', md: '3rem' },
                            fontWeight: 700,
                            color: '#fff',
                            letterSpacing: '-0.025em',
                            mb: { xs: 4, md: 6 },
                            textWrap: 'balance',
                        }}
                    >
                        Featured Projects
                    </Typography>
                </motion.div>

                {/* 3-Column Responsive Grid matching Navbar width */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: '-50px' }}
                >
                    <Grid container spacing={{ xs: 2.5, sm: 3, md: 4 }}>
                        {projects.map((project) => (
                            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={project._id || project.title || project.name}>
                                <motion.div variants={cardVariants} style={{ height: '100%' }}>
                                    <ProjectCard project={project} />
                                </motion.div>
                            </Grid>
                        ))}
                    </Grid>
                </motion.div>

                {/* "View All" Button shown if more than 6 projects */}
                {hasMore && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: { xs: 5, md: 7 } }}>
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            <Button
                                disableRipple
                                onClick={() => navigate('/all-projects')}
                                endIcon={<ArrowForwardIcon />}
                                sx={{
                                    px: 3.5,
                                    py: 1.2,
                                    background: '#07080c',
                                    color: '#00FF41',
                                    border: '1px solid #00FF41',
                                    borderRadius: '6px',
                                    fontFamily: 'Geist Mono, monospace',
                                    fontSize: '0.8rem',
                                    fontWeight: 700,
                                    letterSpacing: '0.1em',
                                    textTransform: 'uppercase',
                                    boxShadow: '0 0 15px rgba(0, 255, 65, 0.15)',
                                    '&:hover': {
                                        background: '#00FF41',
                                        color: '#000',
                                        boxShadow: '0 0 25px rgba(0, 255, 65, 0.4)',
                                    },
                                    transition: 'all 0.3s ease',
                                }}
                            >
                                VIEW ALL 
                            </Button>
                        </motion.div>
                    </Box>
                )}
            </Container>
        </Box>
    );
};

export default ProjectsSection;
