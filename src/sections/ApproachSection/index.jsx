import React, { useState } from 'react';
import { Box, Container, Typography } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

const steps = [
    {
        id: '01',
        title: 'Understand',
        subtitle: 'What are we actually trying to solve?',
        description:
            'Before choosing a framework or database, I identify the actual problem, user expectations, and production constraints.',
        tags: ['Users', 'Requirements', 'Constraints'],
    },
    {
        id: '02',
        title: 'Break it down',
        subtitle: 'Turn complexity into smaller verifiable modules.',
        description:
            'Complex systems fail in unexpected ways. I deconstruct large tasks into decoupled functions, typed interfaces, and clean data contracts before writing code.',
        tags: ['Decomposition', 'Data flow', 'Contracts'],
    },
    {
        id: '03',
        title: 'Build',
        subtitle: 'Choose the simplest architecture that fits.',
        description:
            'Avoid premature optimization. Pick reliable patterns, robust schemas, and clean component hierarchies that deliver value quickly and maintain predictably.',
        tags: ['Architecture', 'Simplicity', 'Clean code'],
    },
    {
        id: '04',
        title: 'Test & debug',
        subtitle: 'Find what breaks outside the happy path.',
        description:
            'Edge cases define reliability. I test failure modes, cold starts, validation boundaries, and unauthenticated states to guarantee resilience in production.',
        tags: ['Edge cases', 'Error handling', 'Resilience'],
    },
    {
        id: '05',
        title: 'Own & iterate',
        subtitle: 'Ship it. Monitor it. Improve it.',
        description:
            'Software is living infrastructure. Engineering ownership means instrumenting error logs, measuring real-world usage, and iterating based on concrete feedback.',
        tags: ['Deployment', 'Observability', 'Iteration'],
    },
];

const ApproachSection = () => {
    // Open the first item by default
    const [selectedId, setSelectedId] = useState('');

    const handleToggle = (id) => {
        setSelectedId((prev) => (prev === id ? null : id));
    };

    return (
        <Box
            component="section"
            id="approach"
            sx={{
                py: { xs: 5, sm: 7, md: 10 },
                position: 'relative',
                background: 'transparent',
            }}
        >
            <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
                {/* Section Header */}
                <Box sx={{ mb: { xs: 3.5, md: 6 }, textAlign: 'center' }}>
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                    >
                        <Typography
                            sx={{
                                fontFamily: 'Geist Mono, monospace',
                                fontSize: '0.78rem',
                                color: '#00FF41',
                                letterSpacing: '0.15em',
                                mb: 1.5,
                                fontWeight: 500,
                                textTransform: 'uppercase',
                            }}
                        >
                            Methodology & Problem Solving
                        </Typography>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                    >
                        <Typography
                            variant="h2"
                            sx={{
                                fontFamily: 'Geist, sans-serif',
                                fontSize: { xs: '1.6rem', sm: '2.2rem', md: '2.8rem' },
                                fontWeight: 700,
                                letterSpacing: '-0.025em',
                                lineHeight: 1.15,
                                color: '#ffffff',
                            }}
                        >
                            I don't start with the code.{' '}
                            <Box
                                component="span"
                                sx={{
                                    display: { xs: 'inline', sm: 'inline' },
                                    color: '#00FF41',
                                }}
                            >
                                I start with the problem.
                            </Box>
                        </Typography>
                    </motion.div>
                </Box>

                {/* Cyberpunk Accordion Container */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                >
                    <Box
                        sx={{
                            background: '#090a0f',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            borderRadius: '12px',
                            overflow: 'hidden',
                        }}
                    >
                        {steps.map((step, idx) => {
                            const isExpanded = selectedId === step.id;
                            const isLast = idx === steps.length - 1;

                            return (
                                <Box
                                    key={step.id}
                                    sx={{
                                        borderBottom: isLast ? 'none' : '1px solid rgba(0, 255, 65, 0.12)',
                                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                        background: isExpanded
                                            ? 'rgba(0, 255, 65, 0.035)'
                                            : 'transparent',
                                        position: 'relative',
                                        '&::before': {
                                            content: '""',
                                            position: 'absolute',
                                            left: 0,
                                            top: 0,
                                            bottom: 0,
                                            width: '3px',
                                            background: '#00FF41',
                                            opacity: isExpanded ? 1 : 0,
                                            boxShadow: isExpanded ? '0 0 12px #00FF41' : 'none',
                                            transition: 'opacity 0.25s ease',
                                        },
                                    }}
                                >
                                    {/* Header Row — Entire Row Clickable for Accessible Accordion */}
                                    <Box
                                        onClick={() => handleToggle(step.id)}
                                        role="button"
                                        tabIndex={0}
                                        aria-expanded={isExpanded}
                                        aria-label={isExpanded ? `Collapse step ${step.id}` : `Expand step ${step.id}`}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                handleToggle(step.id);
                                            }
                                        }}
                                        sx={{
                                            py: { xs: 2.5, sm: 3, md: 3.5 },
                                            px: { xs: 2, sm: 3.5, md: 4.5 },
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            userSelect: 'none',
                                            gap: 2,
                                            cursor: 'pointer',
                                            outline: 'none',
                                            '&:hover .accordion-step-title': {
                                                color: '#00FF41',
                                            },
                                            '&:hover .accordion-toggle-btn': {
                                                borderColor: '#00FF41',
                                                color: '#00FF41',
                                                background: 'rgba(0, 255, 65, 0.12)',
                                                boxShadow: '0 0 15px rgba(0, 255, 65, 0.35)',
                                            },
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 2, sm: 3, md: 4 }, flex: 1, minWidth: 0 }}>
                                            {/* Step ID */}
                                            <Typography
                                                sx={{
                                                    fontFamily: 'Geist Mono, monospace',
                                                    fontSize: { xs: '0.85rem', sm: '1rem', md: '1.1rem' },
                                                    fontWeight: 700,
                                                    color: isExpanded ? '#00FF41' : 'rgba(255, 255, 255, 0.4)',
                                                    letterSpacing: '0.05em',
                                                    transition: 'color 0.25s ease',
                                                    flexShrink: 0,
                                                }}
                                            >
                                                {step.id}
                                            </Typography>

                                            {/* Title & Subtitle Stack */}
                                            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: { xs: 'flex-start', md: 'baseline' }, gap: { xs: 0.5, md: 3 }, flex: 1, minWidth: 0 }}>
                                                <Typography
                                                    className="accordion-step-title"
                                                    sx={{
                                                        fontFamily: 'Geist, sans-serif',
                                                        fontSize: { xs: '1rem', sm: '1.15rem', md: '1.25rem' },
                                                        fontWeight: 800,
                                                        letterSpacing: '0.04em',
                                                        color: isExpanded ? '#ffffff' : 'rgba(255, 255, 255, 0.85)',
                                                        textTransform: 'uppercase',
                                                        transition: 'color 0.25s ease',
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    {step.title}
                                                </Typography>

                                                <Typography
                                                    sx={{
                                                        fontFamily: 'Geist Mono, monospace',
                                                        fontSize: { xs: '0.78rem', sm: '0.85rem' },
                                                        color: 'rgba(255, 255, 255, 0.55)',
                                                        lineHeight: 1.4,
                                                    }}
                                                >
                                                    {step.subtitle}
                                                </Typography>
                                            </Box>
                                        </Box>

                                        {/* Toggle Bracketed Icon Button [ + ] / [ − ] */}
                                        <Box
                                            className="accordion-toggle-btn"
                                            component="span"
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 0.5,
                                                fontFamily: 'Geist Mono, monospace',
                                                fontSize: { xs: '0.8rem', sm: '0.9rem' },
                                                fontWeight: 700,
                                                color: isExpanded ? '#00FF41' : 'rgba(255, 255, 255, 0.55)',
                                                border: `1px solid ${isExpanded ? '#00FF41' : 'rgba(255, 255, 255, 0.18)'}`,
                                                borderRadius: '6px',
                                                px: { xs: 1.2, sm: 1.6 },
                                                py: 0.6,
                                                background: isExpanded ? 'rgba(0, 255, 65, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                                                boxShadow: isExpanded ? '0 0 12px rgba(0, 255, 65, 0.25)' : 'none',
                                                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                                                flexShrink: 0,
                                            }}
                                        >
                                            <Typography component="span" sx={{ fontSize: 'inherit', fontFamily: 'inherit', lineHeight: 1 }}>[</Typography>
                                            {isExpanded ? (
                                                <RemoveIcon sx={{ fontSize: { xs: 15, sm: 17 } }} />
                                            ) : (
                                                <AddIcon sx={{ fontSize: { xs: 15, sm: 17 } }} />
                                            )}
                                            <Typography component="span" sx={{ fontSize: 'inherit', fontFamily: 'inherit', lineHeight: 1 }}>]</Typography>
                                        </Box>
                                    </Box>

                                    {/* Expandable Revealed Content */}
                                    <AnimatePresence initial={false}>
                                        {isExpanded && (
                                            <motion.div
                                                key="content"
                                                layout
                                                initial={{ opacity: 0, scaleY: 0.95 }}
                                                animate={{
                                                    opacity: 1,
                                                    scaleY: 1,
                                                    transition: {
                                                        scaleY: { duration: 0.25, ease: [0.04, 0.62, 0.23, 0.98] },
                                                        opacity: { duration: 0.2, delay: 0.05 },
                                                    },
                                                }}
                                                exit={{
                                                    opacity: 0,
                                                    scaleY: 0.95,
                                                    transition: {
                                                        scaleY: { duration: 0.2, ease: 'easeInOut' },
                                                        opacity: { duration: 0.15 },
                                                    },
                                                }}
                                                style={{ overflow: 'hidden', transformOrigin: 'top' }}
                                            >
                                                <Box
                                                    sx={{
                                                        pt: 0,
                                                        pb: { xs: 3, sm: 3.5 },
                                                        px: { xs: 2, sm: 3.5, md: 4.5 },
                                                        pl: { xs: 2, sm: 'calc(3.5rem + 16px)', md: 'calc(4.5rem + 24px)' },
                                                    }}
                                                >
                                                    {/* Breadcrumb / Tagline */}
                                                    <Typography
                                                        sx={{
                                                            fontFamily: 'Geist Mono, monospace',
                                                            fontSize: { xs: '0.75rem', sm: '0.82rem' },
                                                            color: '#00FF41',
                                                            letterSpacing: '0.1em',
                                                            mb: 1.5,
                                                            fontWeight: 600,
                                                        }}
                                                    >
                                                        {step.id} / {step.title}
                                                    </Typography>

                                                    {/* Paragraph Description */}
                                                    <Typography
                                                        sx={{
                                                            fontFamily: 'Geist, sans-serif',
                                                            fontSize: { xs: '0.9rem', sm: '0.98rem' },
                                                            color: 'rgba(255, 255, 255, 0.82)',
                                                            lineHeight: 1.7,
                                                            maxWidth: '750px',
                                                            mb: 2.5,
                                                        }}
                                                    >
                                                        {step.description}
                                                    </Typography>

                                                    {/* Bracketed Cyberpunk Tags [ USERS ] [ REQUIREMENTS ] [ CONSTRAINTS ] */}
                                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 1, sm: 1.5 } }}>
                                                        {step.tags.map((tag, tagIdx) => (
                                                            <Box
                                                                key={tagIdx}
                                                                sx={{
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    fontFamily: 'Geist Mono, monospace',
                                                                    fontSize: { xs: '0.68rem', sm: '0.75rem' },
                                                                    fontWeight: 600,
                                                                    letterSpacing: '0.08em',
                                                                    color: '#00FF41',
                                                                    background: 'rgba(0, 255, 65, 0.05)',
                                                                    border: '1px solid rgba(0, 255, 65, 0.25)',
                                                                    borderRadius: '4px',
                                                                    px: 1.5,
                                                                    py: 0.6,
                                                                    transition: 'all 0.2s ease',
                                                                    '&:hover': {
                                                                        borderColor: '#00FF41',
                                                                        background: 'rgba(0, 255, 65, 0.12)',
                                                                        boxShadow: '0 0 12px rgba(0, 255, 65, 0.3)',
                                                                        transform: 'translateY(-1px)',
                                                                    },
                                                                }}
                                                            >
                                                                [ {tag} ]
                                                            </Box>
                                                        ))}
                                                    </Box>
                                                </Box>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </Box>
                            );
                        })}
                    </Box>
                </motion.div>
            </Container>
        </Box>
    );
};

export default ApproachSection;
