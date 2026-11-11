import React, { useState } from 'react';
import {
    AppBar,
    Toolbar,
    Box,
    Button,
    IconButton,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    useScrollTrigger,
    useTheme,
    useMediaQuery,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import portfolioFavicon from '../../assets/portfolio_favicon.png';

const navItems = [
    { label: 'Work', path: '/work' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
];

const Navbar = () => {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const scrolled = useScrollTrigger({
        disableHysteresis: true,
        threshold: 20,
    });

    const handleNavClick = (item) => {
        setDrawerOpen(false);
        navigate(item.path);
    };

    const isItemActive = (item) => location.pathname === item.path;

    return (
        <>
            <AppBar
                component="header"
                position="fixed"
                elevation={0}
                sx={{
                    top: { xs: 8, md: 16 },
                    left: 0,
                    right: 0,
                    maxWidth: '1136px',
                    width: { xs: 'calc(100% - 24px)', md: 'calc(100% - 48px)' },
                    mx: 'auto',
                    borderRadius: '12px',
                    background: scrolled ? 'rgba(5, 5, 5, 0.88)' : 'rgba(5, 5, 5, 0.65)',
                    backdropFilter: 'blur(16px)',
                    border: '1px solid rgba(0, 255, 65, 0.22)',
                    boxShadow: scrolled
                        ? '0 12px 30px rgba(0, 0, 0, 0.8), 0 0 20px rgba(0, 255, 65, 0.08)'
                        : '0 8px 24px rgba(0, 0, 0, 0.4)',
                    transition: 'all 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
                    zIndex: 1200,
                }}
            >
                <Toolbar
                    sx={{
                        py: 0.5,
                        px: { xs: 2, md: 3 },
                        minHeight: { xs: 56, sm: 64 },
                        display: 'flex',
                        alignItems: 'center',
                    }}
                >
                    {/* Left: Logo */}
                    <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <Box
                                onClick={() => {
                                    if (location.pathname !== '/') {
                                        navigate('/');
                                    } else {
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }
                                }}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    cursor: 'pointer',
                                    width: 'fit-content',
                                }}
                            >
                                <Box
                                    component="img"
                                    src={portfolioFavicon}
                                    alt="Abhijeet Rawat logo"
                                    sx={{
                                        width: { xs: 34, sm: 40, md: 46 },
                                        height: 'auto',
                                        maxWidth: '100%',
                                        objectFit: 'contain',
                                        display: 'block',
                                    }}
                                />
                            </Box>
                        </motion.div>
                    </Box>

                    {/* Center: Desktop Nav */}
                    {!isMobile && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.15 }}
                            >
                                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                    {navItems.map((item) => (
                                        <Button
                                            variant="text"
                                            disableRipple
                                            key={item.label}
                                            onClick={() => handleNavClick(item)}
                                            sx={{
                                                color: isItemActive(item) ? '#00FF41' : 'rgba(255,255,255,0.7)',
                                                fontFamily: 'Geist, sans-serif',
                                                fontSize: '0.85rem',
                                                fontWeight: isItemActive(item) ? 700 : 500,
                                                letterSpacing: '0.05em',
                                                px: 2,
                                                py: 0.75,
                                                borderRadius: '8px',
                                                position: 'relative',
                                                transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
                                                background: isItemActive(item) ? 'rgba(0, 255, 65, 0.08)' : 'transparent',
                                                '&:hover': {
                                                    color: '#ffffff',
                                                    background: 'rgba(0, 255, 65, 0.12)',
                                                },
                                                textTransform: 'uppercase',
                                            }}
                                        >
                                            {item.label}
                                        </Button>
                                    ))}
                                </Box>
                            </motion.div>
                        </Box>
                    )}

                    {/* Right: Desktop CTA "Hire me" OR Mobile Menu Icon */}
                    <Box
                        sx={{
                            flex: { xs: 'none', md: 1 },
                            display: 'flex',
                            justifyContent: 'flex-end',
                            alignItems: 'center',
                        }}
                    >
                        {!isMobile ? (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.5, delay: 0.2 }}
                            >
                                <Button
                                    variant="contained"
                                    disableRipple
                                    startIcon={<BusinessCenterIcon sx={{ fontSize: 18 }} />}
                                    onClick={() => navigate('/contact')}
                                    sx={{
                                        background: '#00FF41',
                                        color: '#050505',
                                        fontFamily: 'Geist, sans-serif',
                                        fontWeight: 700,
                                        fontSize: '0.82rem',
                                        letterSpacing: '0.04em',
                                        textTransform: 'none',
                                        px: 2.2,
                                        py: 0.75,
                                        borderRadius: '8px',
                                        boxShadow: '0 0 14px rgba(0, 255, 65, 0.35)',
                                        transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                                        '&:hover': {
                                            background: '#00e63a',
                                            boxShadow: '0 0 22px rgba(0, 255, 65, 0.65)',
                                            transform: 'translateY(-1px)',
                                        },
                                    }}
                                >
                                    Hire me
                                </Button>
                            </motion.div>
                        ) : (
                            <IconButton
                                disableRipple
                                onClick={() => setDrawerOpen(true)}
                                aria-label="Open mobile navigation menu"
                                sx={{
                                    color: '#00FF41',
                                    p: 1,
                                    minWidth: 44,
                                    minHeight: 44,
                                }}
                            >
                                <MenuIcon />
                            </IconButton>
                        )}
                    </Box>
                </Toolbar>
            </AppBar>

            {/* Mobile Drawer */}
            <Drawer
                anchor="right"
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                PaperProps={{
                    sx: {
                        width: 280,
                        background: '#050505',
                        borderLeft: '1px solid rgba(0,255,65,0.15)',
                    },
                }}
            >
                <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', height: '100%' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
                        <IconButton
                            disableRipple
                            onClick={() => setDrawerOpen(false)}
                            aria-label="Close navigation menu"
                            sx={{
                                color: '#fff',
                                p: 1,
                                minWidth: 44,
                                minHeight: 44,
                            }}
                        >
                            <CloseIcon />
                        </IconButton>
                    </Box>
                    <List sx={{ flex: 1 }}>
                        {navItems.map((item) => (
                            <ListItem key={item.label} disablePadding>
                                <ListItemButton
                                    disableRipple
                                    onClick={() => handleNavClick(item)}
                                    sx={{
                                        py: 1.5,
                                        borderBottom: '1px solid rgba(255,255,255,0.05)',
                                        '&:hover': { background: 'rgba(0,255,65,0.05)' },
                                    }}
                                >
                                    <ListItemText
                                        primary={item.label}
                                        primaryTypographyProps={{
                                            fontFamily: 'Geist, sans-serif',
                                            fontWeight: isItemActive(item) ? 700 : 500,
                                            color: isItemActive(item) ? '#00FF41' : '#fff',
                                            letterSpacing: '0.1em',
                                            textTransform: 'uppercase',
                                        }}
                                    />
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>

                    {/* Mobile Drawer Hire me CTA */}
                    <Box sx={{ mt: 'auto', pt: 3 }}>
                        <Button
                            fullWidth
                            variant="contained"
                            disableRipple
                            startIcon={<BusinessCenterIcon sx={{ fontSize: 18 }} />}
                            onClick={() => {
                                setDrawerOpen(false);
                                navigate('/contact');
                            }}
                            sx={{
                                background: '#00FF41',
                                color: '#050505',
                                fontFamily: 'Geist, sans-serif',
                                fontWeight: 700,
                                fontSize: '0.85rem',
                                letterSpacing: '0.04em',
                                textTransform: 'none',
                                py: 1.1,
                                borderRadius: '8px',
                                boxShadow: '0 0 14px rgba(0, 255, 65, 0.35)',
                                '&:hover': {
                                    background: '#00e63a',
                                },
                            }}
                        >
                            Hire me
                        </Button>
                    </Box>
                </Box>
            </Drawer>

            {/* Spacer */}
            <Toolbar />
        </>
    );
};

export default Navbar;
