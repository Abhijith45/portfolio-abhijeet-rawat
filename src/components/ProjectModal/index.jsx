import React from 'react';
import {
    Dialog,
    DialogContent,
    Box,
    Typography,
    IconButton,
    Chip,
    Tooltip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import GitHubIcon from '@mui/icons-material/GitHub';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

/**
 * ProjectModal - Mac OS Window styled project detail modal.
 *
 * Optimized UX:
 * - Minimized header & content padding.
 * - Reduced Mac control dots size (8px).
 * - Left side: Sticky preview image + Status telemetry + Tech Stack chips.
 * - Right side: Title, links, description, and architectural overview with custom cyberpunk scrollbar.
 * - Desktop max-width locked to 'md' (900px).
 */
const ProjectModal = ({ open, onClose, project }) => {
    if (!project) return null;

    const {
        title,
        description,
        techStack = [],
        githubURL,
        github,
        liveURL,
        demo,
        imageURL,
        image,
        longDescription,
        engineeringOverview,
        overview,
    } = project;

    const resolvedGithub = githubURL || github || '';
    const resolvedLive = liveURL || demo || '';
    const resolvedImage = imageURL || image || '';
    const detailedDescription = description || longDescription || '';
    const architecturalNote =
        engineeringOverview ||
        overview ||
        (project.title === 'Vertex LMS'
            ? 'A personal engineering project exploring how learning content can be structured, searched and navigated more effectively.'
            : project.title === 'SyncWA'
            ? 'Extending a WhatsApp CRM into a broader lead-management platform with authentication, multi-client administration and CRM workflows.'
            : 'Engineered with a focus on scalable architecture, clean separation of concerns, and resilient real-world performance.');

    return (
        <Dialog
            open={open}
            onClose={(event, reason) => {
                if (reason === 'backdropClick') return;
                if (onClose) onClose(event, reason);
            }}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    background: '#040508',
                    border: '1px solid rgba(0, 255, 65, 0.3)',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    boxShadow: '0 25px 70px rgba(0, 0, 0, 0.9), 0 0 35px rgba(0, 255, 65, 0.15)',
                    backdropFilter: 'blur(16px)',
                    m: { xs: 1.5, sm: 2, md: 3 },
                    maxWidth: { xs: 'calc(100% - 24px)', md: '1100px' },
                    maxHeight: { xs: 'calc(100vh - 24px)', md: '86vh' },
                    display: 'flex',
                    flexDirection: 'column',
                },
            }}
        >
            {/* Mac OS Window Header Bar (Minimized padding & dots) */}
            <Box
                sx={{
                    px: { xs: 1.5, sm: 2 },
                    py: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: '#0a0d14',
                    borderBottom: '1px solid rgba(0, 255, 65, 0.15)',
                    flexShrink: 0,
                }}
            >
                {/* Minimized Classic Mac 3 Control Dots */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                    <Box
                        onClick={onClose}
                        role="button"
                        aria-label="Close window dot"
                        sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            background: '#ff5f56',
                            cursor: 'pointer',
                            transition: 'transform 0.15s ease',
                            '&:hover': { transform: 'scale(1.25)' },
                        }}
                    />
                    <Box
                        sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            background: '#ffbd2e',
                        }}
                    />
                    <Box
                        sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            background: '#27c93f',
                        }}
                    />
                </Box>

                {/* Window Terminal Header Title */}
                <Typography
                    sx={{
                        fontFamily: 'Geist Mono, monospace',
                        fontSize: '0.72rem',
                        color: 'rgba(255, 255, 255, 0.45)',
                        letterSpacing: '0.08em',
                        userSelect: 'none',
                    }}
                >
                    project_details.sh
                </Typography>

                {/* Minimized Close Button */}
                <IconButton
                    size="small"
                    disableRipple
                    onClick={onClose}
                    aria-label="Close modal"
                    sx={{
                        color: 'rgba(255, 255, 255, 0.5)',
                        p: 0.25,
                        '&:hover': { color: '#00FF41', background: 'rgba(0, 255, 65, 0.08)' },
                    }}
                >
                    <CloseIcon sx={{ fontSize: 16 }} />
                </IconButton>
            </Box>

            {/* Modal Body: 2-Column Split Layout */}
            <DialogContent
                sx={{
                    p: { xs: 1.5, sm: 2, md: 2.5 },
                    overflow: 'hidden',
                    display: 'flex',
                    flex: 1,
                    minHeight: 0,
                }}
            >
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', md: '1.05fr 1.25fr' },
                        gap: { xs: 1.5, md: 2 },
                        alignItems: 'start',
                        width: '100%',
                        height: '100%',
                        overflowY: { xs: 'auto', md: 'hidden' },
                    }}
                >
                    {/* LEFT COLUMN: Project Image + Status + Tech Stack (Sticky on desktop) */}
                    <Box
                        sx={{
                            position: { xs: 'static', md: 'sticky' },
                            top: 0,
                            alignSelf: 'start',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 1.5,
                        }}
                    >
                        {/* Image Frame with HUD Accents */}
                        <Box
                            sx={{
                                position: 'relative',
                                width: '100%',
                                borderRadius: '8px',
                                overflow: 'hidden',
                                border: '1px solid rgba(0, 255, 65, 0.25)',
                                background: '#020305',
                                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.7)',
                            }}
                        >
                            {/* HUD Corner Reticles */}
                            <Box
                                sx={{
                                    position: 'absolute',
                                    top: 6,
                                    left: 6,
                                    width: 10,
                                    height: 10,
                                    borderTop: '2px solid #00FF41',
                                    borderLeft: '2px solid #00FF41',
                                    zIndex: 3,
                                    pointerEvents: 'none',
                                }}
                            />
                            <Box
                                sx={{
                                    position: 'absolute',
                                    top: 6,
                                    right: 6,
                                    width: 10,
                                    height: 10,
                                    borderTop: '2px solid #00FF41',
                                    borderRight: '2px solid #00FF41',
                                    zIndex: 3,
                                    pointerEvents: 'none',
                                }}
                            />
                            <Box
                                sx={{
                                    position: 'absolute',
                                    bottom: 6,
                                    left: 6,
                                    width: 10,
                                    height: 10,
                                    borderBottom: '2px solid #00FF41',
                                    borderLeft: '2px solid #00FF41',
                                    zIndex: 3,
                                    pointerEvents: 'none',
                                }}
                            />
                            <Box
                                sx={{
                                    position: 'absolute',
                                    bottom: 6,
                                    right: 6,
                                    width: 10,
                                    height: 10,
                                    borderBottom: '2px solid #00FF41',
                                    borderRight: '2px solid #00FF41',
                                    zIndex: 3,
                                    pointerEvents: 'none',
                                }}
                            />

                            {/* Image Component - Full Width & Fluid Height */}
                            {resolvedImage ? (
                                <Box
                                    component="img"
                                    src={resolvedImage}
                                    alt={title}
                                    loading="lazy"
                                    decoding="async"
                                    sx={{
                                        width: '100%',
                                        height: 'auto',
                                        maxHeight: { xs: '260px', sm: '320px', md: '340px' },
                                        display: 'block',
                                        objectFit: 'cover',
                                        objectPosition: 'top center',
                                        transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                                        '&:hover': {
                                            transform: 'scale(1.02)',
                                        },
                                    }}
                                />
                            ) : (
                                <Box
                                    sx={{
                                        width: '100%',
                                        height: 200,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'rgba(0, 255, 65, 0.4)',
                                        fontFamily: 'Geist Mono, monospace',
                                        fontSize: '0.8rem',
                                        background: 'rgba(0, 255, 65, 0.02)',
                                    }}
                                >
                                    [NO_IMAGE_AVAILABLE]
                                </Box>
                            )}
                        </Box>

                        {/* Tech Stack Chips (Displayed on Left Side Below Image) */}
                        {techStack && techStack.length > 0 && (
                            <Box
                                sx={{
                                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                                    pt: 1.5,
                                }}
                            >
                                <Typography
                                    sx={{
                                        fontFamily: 'Geist Mono, monospace',
                                        fontSize: '0.7rem',
                                        color: '#00FF41',
                                        letterSpacing: '0.12em',
                                        mb: 1,
                                        fontWeight: 600,
                                    }}
                                >
                                    {'// BUILT WITH:'}
                                </Typography>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                                    {techStack.map((tech) => (
                                        <Chip
                                            key={typeof tech === 'string' ? tech : (tech._id || tech.name)}
                                            label={typeof tech === 'string' ? tech : tech.name}
                                            size="small"
                                            sx={{
                                                backgroundColor: 'rgba(0, 255, 65, 0.05)',
                                                border: '1px solid rgba(0, 255, 65, 0.2)',
                                                color: '#00FF41',
                                                fontSize: '0.7rem',
                                                fontFamily: 'Geist Mono, monospace',
                                                fontWeight: 500,
                                                borderRadius: '4px',
                                                height: 22,
                                                transition: 'all 0.2s ease',
                                                '&:hover': {
                                                    backgroundColor: 'rgba(0, 255, 65, 0.12)',
                                                    borderColor: '#00FF41',
                                                    boxShadow: '0 0 10px rgba(0, 255, 65, 0.25)',
                                                },
                                            }}
                                        />
                                    ))}
                                </Box>
                            </Box>
                        )}
                    </Box>

                    {/* RIGHT COLUMN: Project Details & Meta (Scrollable on overflow with custom scrollbar) */}
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 2,
                            overflowY: { xs: 'visible', md: 'auto' },
                            maxHeight: { xs: 'none', md: 'calc(86vh - 75px)' },
                            pr: { xs: 0, md: 1 },
                            '&::-webkit-scrollbar': {
                                width: '5px',
                            },
                            '&::-webkit-scrollbar-track': {
                                background: 'rgba(255, 255, 255, 0.03)',
                                borderRadius: '3px',
                            },
                            '&::-webkit-scrollbar-thumb': {
                                background: 'rgba(0, 255, 65, 0.3)',
                                borderRadius: '3px',
                                '&:hover': {
                                    background: '#00FF41',
                                    boxShadow: '0 0 8px #00FF41',
                                },
                            },
                        }}
                    >
                        {/* Title & Links Row */}
                        <Box>
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    justifyContent: 'space-between',
                                    gap: 1.5,
                                    flexWrap: 'wrap',
                                    mb: 1.2,
                                }}
                            >
                                <Typography
                                    variant="h4"
                                    sx={{
                                        fontFamily: 'Geist, sans-serif',
                                        fontSize: { xs: '1.35rem', sm: '1.6rem', md: '1.8rem' },
                                        fontWeight: 800,
                                        color: '#ffffff',
                                        letterSpacing: '-0.02em',
                                    }}
                                >
                                    {title}
                                </Typography>

                                {/* Links: GitHub & Live External */}
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                                    {resolvedGithub && (
                                        <Tooltip title="View GitHub Repository" arrow placement="top">
                                            <IconButton
                                                component="a"
                                                href={resolvedGithub}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                size="small"
                                                disableRipple
                                                sx={{
                                                    color: '#ffffff',
                                                    border: '1px solid rgba(0, 255, 65, 0.25)',
                                                    borderRadius: '6px',
                                                    p: 0.7,
                                                    background: 'rgba(0, 255, 65, 0.04)',
                                                    transition: 'all 0.25s ease',
                                                    '&:hover': {
                                                        color: '#00FF41',
                                                        borderColor: '#00FF41',
                                                        background: 'rgba(0, 255, 65, 0.12)',
                                                        boxShadow: '0 0 14px rgba(0, 255, 65, 0.35)',
                                                        transform: 'translateY(-2px)',
                                                    },
                                                }}
                                            >
                                                <GitHubIcon sx={{ fontSize: 17 }} />
                                            </IconButton>
                                        </Tooltip>
                                    )}

                                    {resolvedLive && resolvedLive !== '#' && (
                                        <Tooltip title="Open Live Deployment" arrow placement="top">
                                            <IconButton
                                                component="a"
                                                href={resolvedLive}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                size="small"
                                                disableRipple
                                                sx={{
                                                    color: '#ffffff',
                                                    border: '1px solid rgba(0, 255, 65, 0.25)',
                                                    borderRadius: '6px',
                                                    p: 0.7,
                                                    background: 'rgba(0, 255, 65, 0.04)',
                                                    transition: 'all 0.25s ease',
                                                    '&:hover': {
                                                        color: '#00FF41',
                                                        borderColor: '#00FF41',
                                                        background: 'rgba(0, 255, 65, 0.12)',
                                                        boxShadow: '0 0 14px rgba(0, 255, 65, 0.35)',
                                                        transform: 'translateY(-2px)',
                                                    },
                                                }}
                                            >
                                                <OpenInNewIcon sx={{ fontSize: 17 }} />
                                            </IconButton>
                                        </Tooltip>
                                    )}
                                </Box>
                            </Box>

                            {/* Summary Description */}
                            <Typography
                                sx={{
                                    fontFamily: 'Geist, sans-serif',
                                    fontSize: { xs: '0.88rem', sm: '0.94rem' },
                                    color: 'rgba(255, 255, 255, 0.85)',
                                    lineHeight: 1.62,
                                }}
                            >
                                {detailedDescription}
                            </Typography>
                        </Box>

                        {/* Architectural Overview / Engineering Focus */}
                        <Box
                            sx={{
                                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                                pt: 1.8,
                            }}
                        >
                            <Typography
                                sx={{
                                    fontFamily: 'Geist Mono, monospace',
                                    fontSize: '0.7rem',
                                    color: '#00FF41',
                                    letterSpacing: '0.12em',
                                    mb: 1,
                                    fontWeight: 600,
                                }}
                            >
                                {'// ENGINEERING_OVERVIEW:'}
                            </Typography>
                            <Box
                                sx={{
                                    p: 1.6,
                                    background: 'rgba(0, 255, 65, 0.025)',
                                    border: '1px solid rgba(0, 255, 65, 0.15)',
                                    borderRadius: '6px',
                                }}
                            >
                                <Typography
                                    sx={{
                                        fontFamily: 'Geist, sans-serif',
                                        fontSize: { xs: '0.84rem', sm: '0.875rem' },
                                        color: 'rgba(255, 255, 255, 0.72)',
                                        lineHeight: 1.65,
                                    }}
                                >
                                    {architecturalNote}
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </DialogContent>
        </Dialog>
    );
};

export default ProjectModal;
