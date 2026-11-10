import React, { useState } from 'react';
import { Box, Container, Typography, Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { motion } from 'framer-motion';

const faqItems = [
    {
        question: 'Are you available for immediate full-time employment?',
        answer: 'Yes. I am available to join immediately with zero notice period. I can step directly into active sprint cycles and contribute production code from day one.',
    },
    {
        question: 'What is your preferred work arrangement and location?',
        answer: 'I am based in Noida, India. I am open to on-site or hybrid roles across Noida, Gurugram, and Delhi NCR, as well as full-time remote opportunities nationwide.',
    },
    {
        question: 'What technologies and frameworks do you work with?',
        answer: 'I work with the JavaScript and TypeScript ecosystems: React and Next.js on the frontend, Node.js and Express on the backend, and both document (MongoDB Atlas, local MongoDB) and relational (PostgreSQL) databases for persistence.',
    },
    {
        question: 'How do you approach software reliability, security, and performance?',
        answer: 'I build with defensive engineering principles: synchronized client and server validation (Zod + Express-Validator), authentication rate limiting, SWR caching with persistent configuration versioning, and automated unit test suites using Vitest and Happy-DOM.',
    },
    {
        question: 'How do you leverage modern AI tools (Antigravity, Copilot, Claude) in your workflow?',
        answer: 'I treat AI tools as disciplined productivity multipliers. I design data structures, state logic, and system architecture myself, and leverage tools like Antigravity, GitHub Copilot, Claude, and v0 for rapid UI prototyping, unit test generation, boundary condition audits, and boilerplate elimination.',
    },
    {
        question: 'What is your background in mobile application development?',
        answer: 'I have foundational experience with cross-platform mobile development, focusing on adapting React component patterns to mobile viewports, state management, and reliable REST API synchronization.',
    },
];

const FAQSection = () => {
    const [expanded, setExpanded] = useState('panel-0');

    const handleChange = (panel) => (event, isExpanded) => {
        setExpanded(isExpanded ? panel : false);
    };

    return (
        <Box
            component="section"
            id="faq"
            sx={{
                py: { xs: 8, sm: 10, md: 12 },
                position: 'relative',
                background: '#050505',
            }}
        >
            <Container maxWidth="md" sx={{ px: { xs: 2.5, sm: 3, md: 4 } }}>
                {/* Section Header */}
                <Box sx={{ mb: { xs: 4, md: 6 } }}>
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
                            Hiring & Collaboration FAQ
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
                            Frequently Asked Questions
                        </Typography>
                        <Typography
                            sx={{
                                color: 'rgba(255, 255, 255, 0.65)',
                                fontSize: { xs: '0.9rem', md: '1rem' },
                                mt: 1,
                                maxWidth: '600px',
                            }}
                        >
                            Key technical details and hiring answers regarding availability, domain experience, and working style.
                        </Typography>
                    </motion.div>
                </Box>

                {/* FAQ Accordion List */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {faqItems.map((item, index) => {
                        const panelId = `panel-${index}`;
                        const isCurrentExpanded = expanded === panelId;

                        return (
                            <motion.div
                                key={item.question}
                                initial={{ opacity: 0, y: 15 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: index * 0.08 }}
                            >
                                <Accordion
                                    expanded={isCurrentExpanded}
                                    onChange={handleChange(panelId)}
                                    disableGutters
                                    elevation={0}
                                    sx={{
                                        background: isCurrentExpanded ? '#0a0f17' : '#080808',
                                        border: isCurrentExpanded
                                            ? '1px solid rgba(0, 255, 65, 0.35)'
                                            : '1px solid rgba(255, 255, 255, 0.08)',
                                        borderRadius: '10px !important',
                                        transition: 'all 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
                                        '&:before': { display: 'none' },
                                        overflow: 'hidden',
                                    }}
                                >
                                    <AccordionSummary
                                        expandIcon={
                                            <ExpandMoreIcon
                                                sx={{
                                                    color: isCurrentExpanded ? '#00FF41' : 'rgba(255, 255, 255, 0.5)',
                                                    transition: 'transform 0.3s ease',
                                                }}
                                            />
                                        }
                                        sx={{
                                            px: { xs: 2.5, md: 3 },
                                            py: 1,
                                            '&:hover': {
                                                background: 'rgba(0, 255, 65, 0.04)',
                                            },
                                        }}
                                    >
                                        <Typography
                                            sx={{
                                                fontFamily: 'Geist, sans-serif',
                                                fontSize: { xs: '0.95rem', md: '1.05rem' },
                                                fontWeight: 600,
                                                color: isCurrentExpanded ? '#00FF41' : '#ffffff',
                                                letterSpacing: '-0.01em',
                                            }}
                                        >
                                            {item.question}
                                        </Typography>
                                    </AccordionSummary>
                                    <AccordionDetails sx={{ px: { xs: 2.5, md: 3 }, pb: 2.5, pt: 0 }}>
                                        <Typography
                                            sx={{
                                                fontFamily: 'Geist, sans-serif',
                                                fontSize: { xs: '0.88rem', md: '0.94rem' },
                                                color: 'rgba(255, 255, 255, 0.82)',
                                                lineHeight: 1.7,
                                                textWrap: 'pretty',
                                            }}
                                        >
                                            {item.answer}
                                        </Typography>
                                    </AccordionDetails>
                                </Accordion>
                            </motion.div>
                        );
                    })}
                </Box>
            </Container>
        </Box>
    );
};

export default FAQSection;
