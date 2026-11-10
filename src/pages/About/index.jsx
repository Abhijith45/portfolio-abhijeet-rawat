import React from 'react';
import { Box, Container, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import useSEO from '../../hooks/useSEO';
import ExperienceTimeline from '../../sections/ExperienceTimeline';
import EducationSection from '../../sections/EducationSection';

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
            <Box component="section" sx={{ pt: { xs: 12, md: 14 }, pb: 4 }}>
                <Container maxWidth="lg">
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

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                    >
                        <Typography
                            variant="h1"
                            sx={{
                                fontSize: { xs: '2.8rem', md: '4.2rem' },
                                fontWeight: 700,
                                lineHeight: 1.05,
                                letterSpacing: '-0.03em',
                                mb: 5,
                                textWrap: 'balance',
                            }}
                        >
                            About{' '}
                            <Box component="span" sx={{ color: '#00FF41' }}>
                                Me
                            </Box>
                        </Typography>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                    >
                        {[
                            "I approach software engineering with a product-first mindset: write clean, maintainable code that solves the user's problem without introducing unnecessary complexity.",
                            "My foundation is in the modern JavaScript and TypeScript ecosystem—building responsive web applications and high-converting landing pages with React and Next.js, architecting resilient REST APIs in Node.js and Express, and designing structured data models across MongoDB Atlas, local MongoDB, and PostgreSQL.",
                            "Where many developers treat AI and code generation as a novelty, I treat it as a disciplined engineering multiplier. I leverage tools like Antigravity, VS Code Copilot, Codex, Claude, ChatGPT, v0, and Lovable to rapidly prototype interfaces, audit edge cases, and automate repetitive boilerplate—freeing up mental bandwidth for architecture, data integrity, and user experience.",
                            "Beyond web applications, I have also begun exploring cross-platform mobile development, applying React component patterns to native mobile views and API integrations.",
                            "I take end-to-end ownership of what I build, write defensive code backed by automated tests, and care deeply about getting better with every system I ship."
                        ].map((para, index) => (
                            <Typography
                                key={para.slice(0, 32)}
                                sx={{
                                    color: 'rgba(255,255,255,0.86)',
                                    fontSize: index === 0 ? { xs: '1.05rem', md: '1.4rem' } : { xs: '0.95rem', md: '1.05rem' },
                                    lineHeight: index === 0 ? 1.4 : 1.65,
                                    maxWidth: { xs: '100%', sm: '85%', md: '78%' },
                                    mb: index === 0 ? 5 : 2.5,
                                    fontWeight: index === 0 ? 600 : 400,
                                    textWrap: 'pretty',
                                }}
                            >
                                {para}
                            </Typography>
                        ))}
                    </motion.div>
                </Container>
            </Box>

            {/* Experience Timeline */}
            <ExperienceTimeline />

            {/* Education Section */}
            <EducationSection />
        </main>
    );
};

export default About;
