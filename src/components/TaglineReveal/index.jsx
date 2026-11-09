import React, { useRef } from 'react';
import { Box, Container, Typography } from '@mui/material';
import { motion, useScroll, useTransform } from 'framer-motion';

const taglineWords = [
    'I', 'bridge', 'ambiguous', 'business', 'problems',
    'with', 'high-performance,', 'fault-tolerant', 'software',
    'and', 'clean', 'production', 'architectures.'
];

const Word = ({ word, progress, range }) => {
    const opacity = useTransform(progress, range, [0.25, 1]);
    const color = useTransform(
        progress,
        range,
        [
            'rgba(255, 255, 255, 0.25)',
            word.includes('fault-tolerant') || word.includes('architectures')
                ? '#00FF41'
                : '#ffffff'
        ]
    );

    return (
        <motion.span
            style={{
                opacity,
                color,
                display: 'inline-block',
                marginRight: '0.35em',
                transition: 'color 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
        >
            {word}
        </motion.span>
    );
};

const TaglineReveal = () => {
    const containerRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start 0.85', 'end 0.45'],
    });

    return (
        <Box
            component="section"
            ref={containerRef}
            sx={{
                py: { xs: 8, sm: 10, md: 14 },
                background: '#050505',
                position: 'relative',
                borderTop: '1px solid rgba(0, 255, 65, 0.08)',
                borderBottom: '1px solid rgba(0, 255, 65, 0.08)',
            }}
        >
            <Container maxWidth="md" sx={{ px: { xs: 2.5, sm: 3, md: 4 } }}>
                <Typography
                    sx={{
                        fontFamily: 'Geist Mono, monospace',
                        fontSize: '0.78rem',
                        color: '#00FF41',
                        letterSpacing: '0.15em',
                        mb: 2,
                        textTransform: 'uppercase',
                        fontWeight: 500,
                    }}
                >
                    Engineering Philosophy
                </Typography>

                <Typography
                    variant="h2"
                    component="div"
                    sx={{
                        fontSize: { xs: '1.75rem', sm: '2.4rem', md: '3.1rem' },
                        fontWeight: 700,
                        lineHeight: 1.25,
                        letterSpacing: '-0.025em',
                        maxWidth: '820px',
                        textWrap: 'balance',
                    }}
                >
                    {taglineWords.map((word, i) => {
                        const start = i / taglineWords.length;
                        const end = start + 1 / taglineWords.length;
                        return (
                            <Word
                                key={`${word}-${i}`}
                                word={word}
                                progress={scrollYProgress}
                                range={[start, end]}
                            />
                        );
                    })}
                </Typography>
            </Container>
        </Box>
    );
};

export default TaglineReveal;
