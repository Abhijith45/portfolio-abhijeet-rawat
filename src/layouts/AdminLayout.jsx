import React, { useState } from 'react';
import {
    Box,
    Drawer,
    AppBar,
    Toolbar,
    List,
    Typography,
    Divider,
    IconButton,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Snackbar,
    Alert,
    CircularProgress,
    Tooltip,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import CodeIcon from '@mui/icons-material/Code';
import MessageIcon from '@mui/icons-material/Message';
import RateReviewIcon from '@mui/icons-material/RateReview';
import DescriptionIcon from '@mui/icons-material/Description';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import TimelineIcon from '@mui/icons-material/Timeline';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminApi, apiCache } from '../services/api';
import portfolioFavicon from '../assets/portfolio_favicon.png';

const drawerWidth = 260;

const menuItems = [
    { text: 'Overview', icon: <DashboardIcon />, path: '/admin/dashboard' },
    { text: 'Projects', icon: <WorkOutlineIcon />, path: '/admin/projects' },
    { text: 'Experiences', icon: <TimelineIcon />, path: '/admin/experiences' },
    { text: 'Technologies', icon: <CodeIcon />, path: '/admin/technologies' },
    { text: 'Queries', icon: <MessageIcon />, path: '/admin/queries' },
    { text: 'Reviews', icon: <RateReviewIcon />, path: '/admin/reviews' },
    { text: 'Profile & Links', icon: <DescriptionIcon />, path: '/admin/resume' },
];

const AdminLayout = () => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [purgeDialogOpen, setPurgeDialogOpen] = useState(false);
    const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
    const [isPurging, setIsPurging] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const handleLogout = async () => {
        setLogoutDialogOpen(false);
        await logout();
        navigate('/admin/login');
    };

    const handlePurgeCacheConfirm = async () => {
        try {
            setIsPurging(true);
            const res = await adminApi.purgeCache();

            // Purge local storage and in-memory caches
            apiCache.purgeAll();

            setSnackbar({
                open: true,
                message: res.data?.message || 'Cache purged globally! Fresh data will load from the database.',
                severity: 'success',
            });
            setPurgeDialogOpen(false);
        } catch (err) {
            setSnackbar({
                open: true,
                message: 'Failed to purge cache: ' + (err.response?.data?.message || err.message),
                severity: 'error',
            });
        } finally {
            setIsPurging(false);
        }
    };

    const currentRouteLabel = menuItems.find((m) => m.path === location.pathname)?.text || 'Console';

    const drawer = (
        <Box
            sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                background: 'rgba(8, 9, 12, 0.96)',
                backdropFilter: 'blur(16px)',
                borderRight: '1px solid rgba(0, 255, 65, 0.14)',
            }}
        >
            {/* Header Brand */}
            <Box
                onClick={() => navigate('/admin/dashboard')}
                sx={{
                    p: 2.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    cursor: 'pointer',
                    transition: 'background 0.2s ease',
                    '&:hover': {
                        background: 'rgba(0, 255, 65, 0.04)',
                    },
                }}
            >
                <Box
                    component="img"
                    src={portfolioFavicon}
                    alt="Abhijeet Rawat Logo"
                    sx={{
                        width: 38,
                        height: 38,
                        objectFit: 'contain',
                        display: 'block',
                        filter: 'drop-shadow(0 0 8px rgba(0, 255, 65, 0.35))',
                    }}
                />
                <Box>
                    <Typography
                        sx={{
                            fontFamily: 'Geist, sans-serif',
                            fontSize: '0.9rem',
                            fontWeight: 700,
                            letterSpacing: '0.04em',
                            color: '#ffffff',
                            lineHeight: 1.2,
                        }}
                    >
                        ABHIJEET RAWAT
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mt: 0.4 }}>
                        <Box
                            sx={{
                                width: 6,
                                height: 6,
                                borderRadius: '50%',
                                background: '#00FF41',
                                boxShadow: '0 0 6px #00FF41',
                            }}
                        />
                        <Typography
                            sx={{
                                fontFamily: 'Geist Mono, monospace',
                                fontSize: '0.68rem',
                                color: '#00FF41',
                                fontWeight: 600,
                            }}
                        >
                            Admin • Online
                        </Typography>
                    </Box>
                </Box>
            </Box>

            <Divider sx={{ borderColor: 'rgba(0, 255, 65, 0.12)' }} />

            {/* Navigation Menu */}
            <List sx={{ px: 1.5, py: 2, flex: 1 }}>
                <Typography
                    sx={{
                        px: 1.5,
                        pb: 1,
                        fontFamily: 'Geist Mono, monospace',
                        fontSize: '0.68rem',
                        color: 'rgba(255, 255, 255, 0.4)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                    }}
                >
                    Menu
                </Typography>
                {menuItems.map((item) => {
                    const active = location.pathname === item.path;
                    return (
                        <ListItem key={item.text} disablePadding sx={{ mb: 0.6 }}>
                            <ListItemButton
                                disableRipple
                                onClick={() => {
                                    navigate(item.path);
                                    if (isMobile) setMobileOpen(false);
                                }}
                                sx={{
                                    borderRadius: '8px',
                                    py: 1,
                                    px: 1.5,
                                    position: 'relative',
                                    background: active ? 'rgba(0, 255, 65, 0.08)' : 'transparent',
                                    border: active ? '1px solid rgba(0, 255, 65, 0.28)' : '1px solid transparent',
                                    transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
                                    '&:hover': {
                                        background: active ? 'rgba(0, 255, 65, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                                        border: active ? '1px solid rgba(0, 255, 65, 0.4)' : '1px solid rgba(255, 255, 255, 0.06)',
                                    },
                                }}
                            >
                                {active && (
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            left: 0,
                                            top: '18%',
                                            bottom: '18%',
                                            width: 3,
                                            borderRadius: '0 3px 3px 0',
                                            background: '#00FF41',
                                            boxShadow: '0 0 8px rgba(0, 255, 65, 0.8)',
                                        }}
                                    />
                                )}
                                <ListItemIcon
                                    sx={{
                                        color: active ? '#00FF41' : 'rgba(255, 255, 255, 0.55)',
                                        minWidth: 34,
                                        '& svg': { fontSize: '1.15rem' },
                                    }}
                                >
                                    {item.icon}
                                </ListItemIcon>
                                <ListItemText
                                    primary={item.text}
                                    primaryTypographyProps={{
                                        fontFamily: 'Geist, sans-serif',
                                        fontSize: '0.84rem',
                                        fontWeight: active ? 600 : 500,
                                        color: active ? '#00FF41' : 'rgba(255, 255, 255, 0.78)',
                                        letterSpacing: '0.02em',
                                    }}
                                />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>

            <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.08)' }} />

            {/* Bottom Actions Utility */}
            <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box
                    sx={{
                        p: 1.5,
                        borderRadius: '8px',
                        background: 'rgba(255, 255, 255, 0.02)',
                        border: '1px solid rgba(255, 255, 255, 0.06)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 1,
                    }}
                >
                    <Button
                        fullWidth
                        disableRipple
                        variant="outlined"
                        size="small"
                        startIcon={<FlashOnIcon sx={{ color: '#00FF41', fontSize: '1rem' }} />}
                        onClick={() => setPurgeDialogOpen(true)}
                        sx={{
                            color: '#00FF41',
                            borderColor: 'rgba(0, 255, 65, 0.3)',
                            fontSize: '0.74rem',
                            fontFamily: 'Geist Mono, monospace',
                            fontWeight: 600,
                            letterSpacing: '0.03em',
                            textTransform: 'none',
                            py: 0.6,
                            borderRadius: '6px',
                            background: 'rgba(0, 255, 65, 0.03)',
                            '&:hover': {
                                borderColor: '#00FF41',
                                background: 'rgba(0, 255, 65, 0.1)',
                            },
                        }}
                    >
                        Purge System Cache
                    </Button>
                    <Button
                        fullWidth
                        disableRipple
                        variant="text"
                        size="small"
                        startIcon={<OpenInNewIcon sx={{ fontSize: '0.95rem' }} />}
                        onClick={() => window.open('/', '_blank')}
                        sx={{
                            color: 'rgba(255, 255, 255, 0.7)',
                            fontSize: '0.75rem',
                            fontFamily: 'Geist, sans-serif',
                            fontWeight: 500,
                            textTransform: 'none',
                            justifyContent: 'flex-start',
                            py: 0.5,
                            borderRadius: '6px',
                            '&:hover': {
                                color: '#00FF41',
                                background: 'rgba(0, 255, 65, 0.05)',
                            },
                        }}
                    >
                        Live Public Site
                    </Button>
                    <Button
                        fullWidth
                        disableRipple
                        variant="text"
                        size="small"
                        startIcon={<LogoutIcon sx={{ fontSize: '0.95rem' }} />}
                        onClick={() => setLogoutDialogOpen(true)}
                        sx={{
                            color: '#ff6b6b',
                            fontSize: '0.75rem',
                            fontFamily: 'Geist, sans-serif',
                            fontWeight: 500,
                            textTransform: 'none',
                            justifyContent: 'flex-start',
                            py: 0.5,
                            borderRadius: '6px',
                            '&:hover': {
                                color: '#ff4d4f',
                                background: 'rgba(255, 77, 79, 0.08)',
                            },
                        }}
                    >
                        Sign Out
                    </Button>
                </Box>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', background: 'transparent' }}>
            {/* Topbar */}
            <AppBar
                position="fixed"
                elevation={0}
                sx={{
                    width: { md: `calc(100% - ${drawerWidth}px)` },
                    ml: { md: `${drawerWidth}px` },
                    background: 'rgba(8, 9, 12, 0.88)',
                    backdropFilter: 'blur(16px)',
                    borderBottom: '1px solid rgba(0, 255, 65, 0.12)',
                }}
            >
                <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 3 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <IconButton
                            disableRipple
                            color="inherit"
                            edge="start"
                            onClick={handleDrawerToggle}
                            sx={{ display: { md: 'none' }, color: '#00FF41' }}
                            aria-label="Toggle mobile drawer"
                        >
                            <MenuIcon />
                        </IconButton>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography
                                sx={{
                                    fontFamily: 'Geist Mono, monospace',
                                    fontSize: '0.72rem',
                                    color: 'rgba(255, 255, 255, 0.45)',
                                }}
                            >
                                Admin /
                            </Typography>
                            <Typography
                                sx={{
                                    fontFamily: 'Geist, sans-serif',
                                    fontSize: '0.88rem',
                                    fontWeight: 700,
                                    color: '#ffffff',
                                    letterSpacing: '0.02em',
                                }}
                            >
                                {currentRouteLabel}
                            </Typography>
                        </Box>
                    </Box>

                    {/* Right User Status & Cache Purge */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box
                            sx={{
                                display: { xs: 'none', sm: 'flex' },
                                alignItems: 'center',
                                gap: 1,
                                px: 1.5,
                                py: 0.5,
                                borderRadius: '20px',
                                background: 'rgba(255, 255, 255, 0.03)',
                                border: '1px solid rgba(255, 255, 255, 0.08)',
                            }}
                        >
                            <Box
                                sx={{
                                    width: 6,
                                    height: 6,
                                    borderRadius: '50%',
                                    background: '#00FF41',
                                    boxShadow: '0 0 6px #00FF41',
                                }}
                            />
                            <Typography
                                sx={{
                                    fontFamily: 'Geist Mono, monospace',
                                    fontSize: '0.75rem',
                                    color: 'rgba(255, 255, 255, 0.75)',
                                }}
                            >
                                {user?.email || 'admin@portfolio.dev'}
                            </Typography>
                        </Box>

                        <Tooltip title="Purge all server memory and browser caches globally" arrow>
                            <Button
                                disableRipple
                                variant="outlined"
                                size="small"
                                startIcon={<FlashOnIcon sx={{ color: '#00FF41', fontSize: '1rem' }} />}
                                onClick={() => setPurgeDialogOpen(true)}
                                sx={{
                                    color: '#00FF41',
                                    borderColor: 'rgba(0, 255, 65, 0.3)',
                                    fontSize: '0.76rem',
                                    fontFamily: 'Geist Mono, monospace',
                                    fontWeight: 600,
                                    px: 1.6,
                                    py: 0.55,
                                    borderRadius: '6px',
                                    textTransform: 'none',
                                    background: 'rgba(0, 255, 65, 0.04)',
                                    '&:hover': {
                                        borderColor: '#00FF41',
                                        background: 'rgba(0, 255, 65, 0.1)',
                                        boxShadow: '0 0 12px rgba(0, 255, 65, 0.25)',
                                    },
                                }}
                            >
                                Purge Cache
                            </Button>
                        </Tooltip>
                    </Box>
                </Toolbar>
            </AppBar>

            <Box
                component="nav"
                sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
            >
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{ keepMounted: true }}
                    sx={{
                        display: { xs: 'block', md: 'none' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                    }}
                >
                    {drawer}
                </Drawer>
                <Drawer
                    variant="permanent"
                    sx={{
                        display: { xs: 'none', md: 'block' },
                        '& .MuiDrawer-paper': {
                            boxSizing: 'border-box',
                            width: drawerWidth,
                            borderRight: '1px solid rgba(0,255,65,0.1)',
                        },
                    }}
                    open
                >
                    {drawer}
                </Drawer>
            </Box>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: { xs: 2, sm: 3, md: 4 },
                    width: { md: `calc(100% - ${drawerWidth}px)` },
                    mt: '64px',
                    color: '#fff',
                }}
            >
                <Outlet />
            </Box>

            {/* Purge Cache Confirmation Dialog */}
            <Dialog
                open={purgeDialogOpen}
                onClose={() => !isPurging && setPurgeDialogOpen(false)}
                PaperProps={{
                    sx: {
                        background: '#07090e',
                        border: '1px solid rgba(0,255,65,0.3)',
                        color: '#fff',
                        borderRadius: '8px',
                    },
                }}
            >
                <DialogTitle sx={{ fontFamily: 'Geist, sans-serif', fontWeight: 800 }}>
                    ⚡ Purge System &amp; Database Caches?
                </DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.88rem', lineHeight: 1.6 }}>
                        This will flush all server in-memory database caches and bump the global cache version.
                        All website visitors will automatically receive fresh data from the database on their next visit.
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ p: 2.5 }}>
                    <Button
                        onClick={() => setPurgeDialogOpen(false)}
                        disabled={isPurging}
                        sx={{ color: 'rgba(255,255,255,0.6)' }}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handlePurgeCacheConfirm}
                        disabled={isPurging}
                        startIcon={isPurging ? <CircularProgress size={16} sx={{ color: '#000' }} /> : <FlashOnIcon />}
                        sx={{
                            background: '#00FF41',
                            color: '#000',
                            fontWeight: 700,
                            fontFamily: 'Geist Mono, monospace',
                            '&:hover': { background: '#39FF14' },
                        }}
                    >
                        {isPurging ? 'Purging...' : 'Confirm Purge'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Logout Confirmation Dialog */}
            <Dialog
                open={logoutDialogOpen}
                onClose={() => setLogoutDialogOpen(false)}
                PaperProps={{
                    sx: {
                        background: '#07090e',
                        border: '1px solid rgba(255,77,79,0.3)',
                        color: '#fff',
                        borderRadius: '8px',
                    },
                }}
            >
                <DialogTitle sx={{ fontFamily: 'Geist, sans-serif', fontWeight: 800, color: '#ff6b6b' }}>
                    Confirm Sign Out
                </DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.88rem', lineHeight: 1.6 }}>
                        Are you sure you want to end your current session and sign out from the Admin Control Panel?
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ p: 2.5 }}>
                    <Button
                        onClick={() => setLogoutDialogOpen(false)}
                        sx={{ color: 'rgba(255,255,255,0.6)' }}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleLogout}
                        startIcon={<LogoutIcon />}
                        sx={{
                            background: '#ff4d4f',
                            color: '#fff',
                            fontWeight: 700,
                            '&:hover': { background: '#ff7875' },
                        }}
                    >
                        Sign Out
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Notification Toast */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={5000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                    severity={snackbar.severity}
                    sx={{
                        fontFamily: 'Geist Mono, monospace',
                        fontSize: '0.8rem',
                        background: snackbar.severity === 'success' ? '#0a1a0f' : '#2a0d0d',
                        border: `1px solid ${snackbar.severity === 'success' ? '#00FF41' : '#ff4444'}`,
                        color: '#fff',
                    }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default AdminLayout;
