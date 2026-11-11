import React, { useState, useEffect, useRef } from 'react';
import { Box, Container, Typography, Card } from '@mui/material';
import { motion, useScroll, useTransform } from 'framer-motion';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import { experiencesApi } from '../../services/api';
import useCacheSubscription from '../../hooks/useCacheSubscription';

// Fallback initial experiences if offline or during initial fetch
const fallbackExperiences = [
    {
        company: 'Tiger Education Services (Edhike)',
        role: 'JavaScript Developer',
        period: 'Feb 2025 – July 2026',
        active: false,
        location: 'Lucknow, India',
        responsibilities: [
            'Worked on internal applications, lead-generation websites, integrations and data workflows used across the business.',
            'Built and maintained features for lead collection, processing and distribution across client systems.',
            'Developed tools that connected internal workflows with client APIs, Google Sheets and other external services.',
            'Worked on web applications and internal CRM workflows for managing and distributing leads.',
            'Built automation around incoming leads, including routing logic and scheduled distribution requirements.',
            'Worked with Cloudflare, Firebase, Google Apps Script, logging systems and API integrations across multiple projects.',
        ],
        skills: ['JavaScript', 'React.js', 'Next.js', 'Node.js', 'Express', 'MongoDB', 'WebSockets'],
    },
    {
        company: 'Tiger Education Services (Edhike)',
        role: 'Web Developer Intern',
        period: 'Nov 2024 – Jan 2025',
        active: false,
        location: 'Lucknow, India',
        responsibilities: [
            'Built responsive web pages and reusable UI components.',
            'Worked with the design team to translate Figma designs into functional interfaces.',
            'Implemented frontend functionality using JavaScript, HTML, CSS and Tailwind CSS.',
            'Supported website updates, debugging and integration work across company projects.',
        ],
        skills: ['HTML5', 'CSS3', 'Tailwind CSS', 'JavaScript', 'Git', 'Responsive Design'],
    },
];

/**
 * StackedExperienceCard
 * Renders an experience item with a dedicated 2-column layout (Icon on Left, All Content on Right)
 * and scroll-locked stacking behavior.
 */
const StackedExperienceCard = ({ exp, index, total, isActive, onRegisterRef }) => {
    const cardContainerRef = useRef(null);

    // Scroll progress tracking for stacking depth
    const { scrollYProgress } = useScroll({
        target: cardContainerRef,
        offset: ['start start', 'end start'],
    });

    // Slight scale-down and opacity reduction as subsequent cards stack over this one
    const scale = useTransform(
        scrollYProgress,
        [0, 1],
        [1, Math.max(0.92, 1 - (total - index - 1) * 0.035)]
    );
    const opacity = useTransform(scrollYProgress, [0, 1], [1, 0.88]);

    const setRefs = (el) => {
        cardContainerRef.current = el;
        if (onRegisterRef) onRegisterRef(el);
    };

    const expKey = exp._id || `${exp.company}-${exp.period}`;

    return (
        <Box
            ref={setRefs}
            sx={{
                position: 'sticky',
                top: {
                    xs: `calc(75px + ${index * 18}px)`,
                    sm: `calc(90px + ${index * 24}px)`,
                    md: `calc(100px + ${index * 28}px)`,
                },
                zIndex: index + 1,
                mb: index === total - 1 ? 0 : { xs: 4, sm: 5, md: 6 },
                width: '100%',
                transformOrigin: 'top center',
            }}
        >
            <motion.div
                style={{
                    scale: total > 1 ? scale : 1,
                    opacity: total > 1 ? opacity : 1,
                }}
            >
                <Card
                    sx={{
                        width: '100%',
                        background: '#07080b',
                        border: isActive
                            ? '1px solid #00FF41'
                            : '1px solid rgba(0, 255, 65, 0.22)',
                        borderRadius: '12px',
                        p: { xs: 2.2, sm: 3.2, md: 4 },
                        position: 'relative',
                        overflow: 'hidden',
                        boxShadow: isActive
                            ? '0 -8px 30px rgba(0, 0, 0, 0.95), 0 0 25px rgba(0, 255, 65, 0.25), inset 0 0 15px rgba(0, 255, 65, 0.05)'
                            : '0 -8px 24px rgba(0, 0, 0, 0.85), 0 0 15px rgba(0, 255, 65, 0.05)',
                        transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
                    }}
                >
                    {/* Top Corner Cyberpunk HUD Brackets */}
                    <Box
                        sx={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: 20,
                            height: 20,
                            borderTop: '2px solid #00FF41',
                            borderLeft: '2px solid #00FF41',
                            pointerEvents: 'none',
                        }}
                    />
                    <Box
                        sx={{
                            position: 'absolute',
                            top: 0,
                            right: 0,
                            width: 20,
                            height: 20,
                            borderTop: '2px solid #00FF41',
                            borderRight: '2px solid #00FF41',
                            pointerEvents: 'none',
                        }}
                    />

                    {/* 2-Column Responsive Layout: Icon Left, All Content Right */}
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', sm: 'row' },
                            alignItems: 'flex-start',
                            gap: { xs: 2, sm: 3, md: 3.8 },
                            position: 'relative',
                            zIndex: 2,
                        }}
                    >
                        {/* ─── LEFT SIDE: Work Icon & Index Sequence Rail ─── */}
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: { xs: 'row', sm: 'column' },
                                alignItems: 'center',
                                gap: { xs: 1.5, sm: 1.8 },
                                flexShrink: 0,
                                width: { xs: '100%', sm: 'auto' },
                            }}
                        >
                            {/* Cyber Icon Box */}
                            <Box
                                className="exp-icon-box"
                                sx={{
                                    width: { xs: 46, sm: 54, md: 62 },
                                    height: { xs: 46, sm: 54, md: 62 },
                                    borderRadius: '10px',
                                    background: isActive
                                        ? 'rgba(0, 255, 65, 0.14)'
                                        : 'rgba(0, 255, 65, 0.06)',
                                    border: isActive
                                        ? '1px solid #00FF41'
                                        : '1px solid rgba(0, 255, 65, 0.3)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#00FF41',
                                    boxShadow: isActive
                                        ? '0 0 20px rgba(0, 255, 65, 0.45)'
                                        : '0 0 10px rgba(0, 255, 65, 0.1)',
                                    transition: 'all 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
                                }}
                            >
                                <WorkOutlineIcon sx={{ fontSize: { xs: 22, sm: 26, md: 30 } }} />
                            </Box>

                            {/* Sequence Index Indicator */}
                            <Typography
                                sx={{
                                    fontFamily: 'Geist Mono, monospace',
                                    fontSize: '0.72rem',
                                    color: '#00FF41',
                                    letterSpacing: '0.12em',
                                    fontWeight: 700,
                                }}
                            >
                                {`// 0${index + 1}`}
                            </Typography>

                            {/* Vertical Glowing Connector Rail (Desktop / Tablet) */}
                            <Box
                                sx={{
                                    display: { xs: 'none', sm: 'block' },
                                    width: '2px',
                                    flex: 1,
                                    minHeight: { sm: 60, md: 80 },
                                    background: 'linear-gradient(to bottom, rgba(0, 255, 65, 0.35), transparent)',
                                    borderRadius: '1px',
                                }}
                            />
                        </Box>

                        {/* ─── RIGHT SIDE: All Content (Header, Responsibilities, Tech) ─── */}
                        <Box sx={{ flex: 1, width: '100%', minWidth: 0 }}>
                            {/* Card Header: Role, Company, Period & Location */}
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: { xs: 'column', md: 'row' },
                                    justifyContent: 'space-between',
                                    alignItems: { xs: 'flex-start', md: 'flex-start' },
                                    gap: 1.5,
                                    pb: 1.8,
                                    borderBottom: '1px solid rgba(0, 255, 65, 0.12)',
                                }}
                            >
                                <Box sx={{ minWidth: 0, flex: 1 }}>
                                    {/* Role Title */}
                                    <Typography
                                        variant="h3"
                                        sx={{
                                            fontFamily: 'Geist, sans-serif',
                                            fontSize: { xs: '1.2rem', sm: '1.35rem', md: '1.5rem' },
                                            fontWeight: 800,
                                            color: '#ffffff',
                                            letterSpacing: '-0.02em',
                                            textTransform: 'uppercase',
                                            lineHeight: 1.25,
                                            mb: 0.5,
                                        }}
                                    >
                                        {exp.role}
                                    </Typography>

                                    {/* Company */}
                                    <Typography
                                        sx={{
                                            fontFamily: 'Geist Mono, monospace',
                                            fontSize: { xs: '0.82rem', sm: '0.88rem' },
                                            color: '#00FF41',
                                            fontWeight: 600,
                                            letterSpacing: '0.04em',
                                        }}
                                    >
                                        {`// COMPANY: ${exp.company}`}
                                    </Typography>

                                    {/* Location */}
                                    {exp.location && (
                                        <Typography
                                            sx={{
                                                fontFamily: 'Geist Mono, monospace',
                                                fontSize: '0.72rem',
                                                color: 'rgba(255, 255, 255, 0.55)',
                                                mt: 0.3,
                                            }}
                                        >
                                            LOCATION: {exp.location}
                                        </Typography>
                                    )}
                                </Box>

                                {/* Period Badge */}
                                <Box
                                    sx={{
                                        fontFamily: 'Geist Mono, monospace',
                                        fontSize: { xs: '0.72rem', sm: '0.78rem' },
                                        color: '#00FF41',
                                        background: 'rgba(0, 255, 65, 0.08)',
                                        border: '1px solid rgba(0, 255, 65, 0.35)',
                                        borderRadius: '4px',
                                        px: 1.4,
                                        py: 0.35,
                                        letterSpacing: '0.06em',
                                        fontWeight: 600,
                                        whiteSpace: 'nowrap',
                                        flexShrink: 0,
                                        alignSelf: { xs: 'flex-start', md: 'flex-start' },
                                    }}
                                >
                                    [ {exp.period} ]
                                </Box>
                            </Box>

                            {/* Responsibilities List */}
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 1.2,
                                    py: 2.2,
                                }}
                            >
                                {(exp.responsibilities || exp.description || []).map((resp, rIdx) => (
                                    <Box
                                        key={`${expKey}-resp-${rIdx}`}
                                        sx={{ display: 'flex', gap: 1.2, alignItems: 'flex-start' }}
                                    >
                                        <ChevronRightIcon
                                            sx={{
                                                color: '#00FF41',
                                                fontSize: 18,
                                                flexShrink: 0,
                                                mt: '3px',
                                            }}
                                        />
                                        <Typography
                                            sx={{
                                                fontFamily: 'Geist, sans-serif',
                                                color: 'rgba(255, 255, 255, 0.78)',
                                                fontSize: { xs: '0.84rem', sm: '0.88rem' },
                                                lineHeight: 1.62,
                                            }}
                                        >
                                            {resp}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>

                            {/* Tech Stack Chips */}
                            {exp.skills && exp.skills.length > 0 && (
                                <Box
                                    sx={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        gap: 0.8,
                                        pt: 1.8,
                                        borderTop: '1px dashed rgba(0, 255, 65, 0.15)',
                                    }}
                                >
                                    {exp.skills.map((skill) => (
                                        <Box
                                            key={`${expKey}-skill-${skill}`}
                                            sx={{
                                                fontFamily: 'Geist Mono, monospace',
                                                fontSize: '0.7rem',
                                                color: 'rgba(255, 255, 255, 0.82)',
                                                background: 'rgba(0, 255, 65, 0.05)',
                                                border: '1px solid rgba(0, 255, 65, 0.22)',
                                                borderRadius: '4px',
                                                px: 1,
                                                py: 0.3,
                                                letterSpacing: '0.03em',
                                                transition: 'all 0.2s ease',
                                                '&:hover': {
                                                    borderColor: '#00FF41',
                                                    color: '#00FF41',
                                                    background: 'rgba(0, 255, 65, 0.12)',
                                                },
                                            }}
                                        >
                                            [ {skill} ]
                                        </Box>
                                    ))}
                                </Box>
                            )}
                        </Box>
                    </Box>
                </Card>
            </motion.div>
        </Box>
    );
};

const ExperienceTimeline = () => {
    const [experiences, setExperiences] = useState(fallbackExperiences);
    const [activeCardIndex, setActiveCardIndex] = useState(-1);
    const cardRefs = useRef([]);

    // Fetch dynamic experiences from backend database
    const fetchExperiences = async () => {
        try {
            const res = await experiencesApi.getAll();
            if (res.data && res.data.data && res.data.data.length > 0) {
                setExperiences(res.data.data);
            }
        } catch (err) {
            console.warn('Using fallback experiences:', err.message);
        }
    };

    useEffect(() => {
        fetchExperiences();
    }, []);

    // Subscribe to cache invalidation / purge events
    useCacheSubscription('experiences', fetchExperiences);

    // Viewport Center Scroll Tracking: highlight closest card in center of viewport
    useEffect(() => {
        let ticking = false;

        const updateScrollHighlight = () => {
            const focalY = window.innerHeight * 0.45;
            let closestIndex = -1;
            let minDistance = Infinity;

            cardRefs.current.forEach((el, idx) => {
                if (!el) return;
                const rect = el.getBoundingClientRect();
                const cardCenter = rect.top + rect.height / 2;
                const distance = Math.abs(focalY - cardCenter);

                if (rect.top < window.innerHeight && rect.bottom > 0) {
                    if (distance < minDistance) {
                        minDistance = distance;
                        closestIndex = idx;
                    }
                }
            });

            setActiveCardIndex(closestIndex);
        };

        const onScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    updateScrollHighlight();
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });

        updateScrollHighlight();

        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [experiences]);

    return (
        <Box component="section" id="experience" sx={{ py: { xs: 6, sm: 8, md: 12 }, position: 'relative' }}>
            <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
                {/* Section Header */}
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
                        Professional Background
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
                        Work Experience
                    </Typography>
                </motion.div>

                {/* Scroll-Locked Stacking Experience Cards Container */}
                <Box
                    sx={{
                        position: 'relative',
                        maxWidth: '960px',
                        mx: 'auto',
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    {experiences.map((exp, index) => (
                        <StackedExperienceCard
                            key={exp._id || `${exp.company}-${exp.period}`}
                            exp={exp}
                            index={index}
                            total={experiences.length}
                            isActive={activeCardIndex === index}
                            onRegisterRef={(el) => (cardRefs.current[index] = el)}
                        />
                    ))}
                </Box>
            </Container>
        </Box>
    );
};

export default ExperienceTimeline;
