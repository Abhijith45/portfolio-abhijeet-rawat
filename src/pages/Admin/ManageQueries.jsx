import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    Grid,
    Chip,
    Button,
    CircularProgress,
    Alert,
    IconButton,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    Checkbox,
    Pagination,
    Paper,
    Tooltip,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EmailIcon from '@mui/icons-material/Email';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import { queriesApi } from '../../services/api';
import ConfirmDeleteDialog from '../../components/ConfirmDeleteDialog';

const ITEMS_PER_PAGE = 12;

const ManageQueries = () => {
    const [queries, setQueries] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('');
    const [error, setError] = useState('');

    // Multi-Selection & Pagination State
    const [selectedIds, setSelectedIds] = useState([]);
    const [page, setPage] = useState(1);
    const [deleteDialog, setDeleteDialog] = useState({
        open: false,
        id: null,
        title: '',
        isBatch: false,
        loading: false,
    });

    const fetchQueries = useCallback(async (isMountedRef = { current: true }) => {
        try {
            setLoading(true);
            const res = await queriesApi.getAll(filterStatus ? { status: filterStatus } : {});
            if (isMountedRef.current && res.data?.success) {
                setQueries(res.data.data);
                setUnreadCount(res.data.unreadCount);
            }
        } catch (err) {
            if (isMountedRef.current) setError('Failed to load queries: ' + err.message);
        } finally {
            setLoading(false);
        }
    }, [filterStatus]);

    useEffect(() => {
        const isMountedRef = { current: true };
        setPage(1);
        setSelectedIds([]);
        fetchQueries(isMountedRef);
        return () => {
            isMountedRef.current = false;
        };
    }, [fetchQueries]);

    const handleStatusChange = async (id, newStatus) => {
        try {
            await queriesApi.update(id, { status: newStatus });
            fetchQueries();
        } catch (err) {
            alert('Failed to update status: ' + err.message);
        }
    };

    // Batch Mark as Read
    const handleBatchMarkAsRead = async () => {
        if (selectedIds.length === 0) return;
        try {
            await Promise.all(selectedIds.map((id) => queriesApi.update(id, { status: 'read' })));
            setSelectedIds([]);
            fetchQueries();
        } catch (err) {
            alert('Failed to update selected inquiries: ' + err.message);
        }
    };

    // Single Delete Dialog Triggers
    const handleOpenSingleDelete = (id, name) => {
        setDeleteDialog({
            open: true,
            id,
            title: `Inquiry from ${name}`,
            isBatch: false,
            loading: false,
        });
    };

    // Batch Delete Trigger
    const handleOpenBatchDelete = () => {
        if (selectedIds.length === 0) return;
        setDeleteDialog({
            open: true,
            id: null,
            title: `${selectedIds.length} Selected Inquiries`,
            isBatch: true,
            loading: false,
        });
    };

    const handleConfirmDelete = async () => {
        setDeleteDialog((prev) => ({ ...prev, loading: true }));
        try {
            if (deleteDialog.isBatch) {
                await Promise.all(selectedIds.map((id) => queriesApi.delete(id)));
                setSelectedIds([]);
            } else if (deleteDialog.id) {
                await queriesApi.delete(deleteDialog.id);
                setSelectedIds((prev) => prev.filter((item) => item !== deleteDialog.id));
            }
            setDeleteDialog({ open: false, id: null, title: '', isBatch: false, loading: false });
            fetchQueries();
        } catch (err) {
            alert('Failed to delete: ' + err.message);
            setDeleteDialog((prev) => ({ ...prev, loading: false }));
        }
    };

    // Multi-select handlers
    const toggleSelect = (id) => {
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    };

    const totalPages = Math.ceil(queries.length / ITEMS_PER_PAGE) || 1;
    const paginatedQueries = queries.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
    const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);
    const isAllPageSelected = paginatedQueries.length > 0 && paginatedQueries.every((q) => selectedIdSet.has(q._id));

    const handleSelectAllPage = () => {
        if (isAllPageSelected) {
            const pageIds = new Set(paginatedQueries.map((q) => q._id));
            setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
        } else {
            const pageIds = paginatedQueries.map((q) => q._id);
            setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
        }
    };

    const handleRetryEmail = async (id) => {
        try {
            await queriesApi.retryEmail(id);
            fetchQueries();
        } catch (err) {
            console.error('Failed to retry email notification:', err);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'unread':
                return { bg: 'rgba(255, 170, 0, 0.12)', color: '#ffaa00', border: 'rgba(255, 170, 0, 0.35)' };
            case 'read':
                return { bg: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', border: 'rgba(56, 189, 248, 0.35)' };
            case 'replied':
                return { bg: 'rgba(0, 255, 65, 0.12)', color: '#00FF41', border: 'rgba(0, 255, 65, 0.35)' };
            default:
                return { bg: 'rgba(255, 255, 255, 0.08)', color: '#ffffff', border: 'rgba(255, 255, 255, 0.18)' };
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3.5, flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Typography
                        sx={{
                            fontFamily: 'Geist Mono, monospace',
                            fontSize: '0.75rem',
                            color: '#00FF41',
                            fontWeight: 600,
                            mb: 0.5,
                        }}
                    >
                        {unreadCount > 0 ? `${unreadCount} unread · ${queries.length} total messages` : `${queries.length} messages total`}
                    </Typography>
                    <Typography
                        variant="h4"
                        sx={{
                            fontWeight: 700,
                            color: '#ffffff',
                            letterSpacing: '-0.02em',
                            fontSize: { xs: '1.8rem', sm: '2.2rem' },
                        }}
                    >
                        Contact Messages
                    </Typography>
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.88rem', mt: 0.5 }}>
                        Messages received through your portfolio contact form.
                    </Typography>
                </Box>

                <FormControl size="small" sx={{ width: 180 }}>
                    <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.6)', fontFamily: 'Geist, sans-serif', fontSize: '0.85rem' }}>
                        Filter Status
                    </InputLabel>
                    <Select
                        value={filterStatus}
                        label="Filter Status"
                        onChange={(e) => setFilterStatus(e.target.value)}
                        sx={{
                            color: '#fff',
                            fontFamily: 'Geist, sans-serif',
                            fontSize: '0.85rem',
                            borderRadius: '8px',
                            background: 'rgba(12, 13, 18, 0.72)',
                            backdropFilter: 'blur(12px)',
                            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255, 255, 255, 0.12)' },
                            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 255, 65, 0.4)' },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#00FF41' },
                        }}
                    >
                        <MenuItem value="">All Inquiries</MenuItem>
                        <MenuItem value="unread">Unread Only</MenuItem>
                        <MenuItem value="read">Read Only</MenuItem>
                        <MenuItem value="replied">Replied Only</MenuItem>
                    </Select>
                </FormControl>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 3, borderRadius: '8px' }}>{error}</Alert>}

            {/* Batch Action Toolbar */}
            {selectedIds.length > 0 && (
                <Paper
                    sx={{
                        mb: 3,
                        p: 1.8,
                        background: 'rgba(12, 13, 18, 0.88)',
                        backdropFilter: 'blur(16px)',
                        border: '1px solid rgba(0, 255, 65, 0.3)',
                        borderRadius: '10px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 2,
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                        <Typography sx={{ color: '#00FF41', fontWeight: 700, fontFamily: 'Geist Mono, monospace', fontSize: '0.8rem', letterSpacing: '0.04em' }}>
                            {selectedIds.length} OF {queries.length} SELECTED
                        </Typography>
                        <Button
                            disableRipple
                            size="small"
                            onClick={handleSelectAllPage}
                            sx={{
                                color: 'rgba(255, 255, 255, 0.8)',
                                fontSize: '0.74rem',
                                borderColor: 'rgba(255, 255, 255, 0.16)',
                                textTransform: 'none',
                                borderRadius: '6px',
                                '&:hover': { borderColor: '#00FF41', color: '#00FF41' },
                            }}
                            variant="outlined"
                        >
                            {isAllPageSelected ? 'Deselect Page' : 'Select Page'}
                        </Button>
                        <Button
                            disableRipple
                            size="small"
                            onClick={() => setSelectedIds([])}
                            sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.74rem', textTransform: 'none' }}
                        >
                            Clear Selection
                        </Button>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                        <Button
                            disableRipple
                            variant="outlined"
                            size="small"
                            startIcon={<MarkEmailReadIcon />}
                            onClick={handleBatchMarkAsRead}
                            sx={{
                                borderColor: 'rgba(0, 255, 65, 0.4)',
                                color: '#00FF41',
                                fontWeight: 700,
                                fontSize: '0.78rem',
                                textTransform: 'none',
                                borderRadius: '6px',
                                background: 'rgba(0, 255, 65, 0.04)',
                                '&:hover': { borderColor: '#00FF41', background: 'rgba(0, 255, 65, 0.12)' },
                            }}
                        >
                            Mark as Read ({selectedIds.length})
                        </Button>
                        <Button
                            disableRipple
                            variant="contained"
                            size="small"
                            startIcon={<DeleteIcon />}
                            onClick={handleOpenBatchDelete}
                            sx={{
                                background: '#ff4d4f',
                                color: '#fff',
                                fontWeight: 700,
                                fontSize: '0.78rem',
                                textTransform: 'none',
                                borderRadius: '6px',
                                '&:hover': { background: '#ff7875' },
                            }}
                        >
                            Delete Selected ({selectedIds.length})
                        </Button>
                    </Box>
                </Paper>
            )}

            {loading ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 12, gap: 2 }}>
                    <CircularProgress sx={{ color: '#00FF41' }} />
                    <Typography sx={{ fontFamily: 'Geist Mono, monospace', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
                        Loading inquiries...
                    </Typography>
                </Box>
            ) : queries.length === 0 ? (
                <Paper
                    sx={{
                        background: 'rgba(12, 13, 18, 0.65)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        p: 6,
                        textAlign: 'center',
                        borderRadius: '12px',
                    }}
                >
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.5)', fontFamily: 'Geist, sans-serif' }}>
                        No messages received yet.
                    </Typography>
                </Paper>
            ) : (
                <>
                    {/* 2-Column Responsive Grid on Desktop */}
                    <Grid container spacing={2.5}>
                        {paginatedQueries.map((q) => {
                            const style = getStatusColor(q.status);
                            const isSelected = selectedIdSet.has(q._id);

                            return (
                                <Grid size={{ xs: 12, md: 6 }} key={q._id}>
                                    <Card
                                        sx={{
                                            background: 'rgba(12, 13, 18, 0.72)',
                                            backdropFilter: 'blur(12px)',
                                            border: isSelected
                                                ? '1px solid #00FF41'
                                                : `1px solid ${q.status === 'unread' ? 'rgba(0, 255, 65, 0.35)' : 'rgba(255, 255, 255, 0.08)'}`,
                                            boxShadow: isSelected
                                                ? '0 0 18px rgba(0, 255, 65, 0.25)'
                                                : q.status === 'unread'
                                                ? '0 0 14px rgba(0, 255, 65, 0.08)'
                                                : 'none',
                                            borderRadius: '12px',
                                            p: 3,
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'space-between',
                                            transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
                                            '&:hover': {
                                                borderColor: isSelected ? '#00FF41' : 'rgba(0, 255, 65, 0.35)',
                                            },
                                        }}
                                    >
                                        <Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.2 }}>
                                                    <Checkbox
                                                        disableRipple
                                                        checked={isSelected}
                                                        onChange={() => toggleSelect(q._id)}
                                                        size="small"
                                                        sx={{
                                                            p: 0,
                                                            mt: 0.2,
                                                            color: 'rgba(255, 255, 255, 0.4)',
                                                            '&.Mui-checked': { color: '#00FF41' },
                                                        }}
                                                    />
                                                    <Box>
                                                        <Typography
                                                            variant="h6"
                                                            sx={{
                                                                color: '#ffffff',
                                                                fontWeight: 700,
                                                                fontSize: '1rem',
                                                                fontFamily: 'Geist, sans-serif',
                                                                letterSpacing: '-0.01em',
                                                            }}
                                                        >
                                                            {q.name}
                                                        </Typography>
                                                        <Typography
                                                            sx={{
                                                                color: '#00FF41',
                                                                fontSize: '0.8rem',
                                                                fontFamily: 'Geist Mono, monospace',
                                                                mt: 0.2,
                                                            }}
                                                        >
                                                            {q.email}
                                                        </Typography>
                                                    </Box>
                                                </Box>

                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    {q.deliveryStatus === 'FAILED' && (
                                                        <Tooltip title={`Notification email failed: ${q.deliveryError || 'SMTP error'}. Click to retry.`} arrow>
                                                            <Chip
                                                                label="EMAIL FAILED"
                                                                size="small"
                                                                onClick={() => handleRetryEmail(q._id)}
                                                                sx={{
                                                                    background: 'rgba(255, 77, 79, 0.15)',
                                                                    color: '#ff4d4f',
                                                                    border: '1px solid rgba(255, 77, 79, 0.35)',
                                                                    fontWeight: 700,
                                                                    fontSize: '0.64rem',
                                                                    fontFamily: 'Geist Mono, monospace',
                                                                    cursor: 'pointer',
                                                                    '&:hover': { background: 'rgba(255, 77, 79, 0.25)' },
                                                                }}
                                                            />
                                                        </Tooltip>
                                                    )}
                                                    {q.deliveryStatus === 'SENT' && (
                                                        <Chip
                                                            label="EMAILED"
                                                            size="small"
                                                            sx={{
                                                                background: 'rgba(0, 255, 65, 0.08)',
                                                                color: '#00FF41',
                                                                border: '1px solid rgba(0, 255, 65, 0.25)',
                                                                fontWeight: 700,
                                                                fontSize: '0.64rem',
                                                                fontFamily: 'Geist Mono, monospace',
                                                            }}
                                                        />
                                                    )}
                                                    <Chip
                                                        label={q.status.toUpperCase()}
                                                        size="small"
                                                        sx={{
                                                            background: style.bg,
                                                            color: style.color,
                                                            border: `1px solid ${style.border}`,
                                                            fontWeight: 700,
                                                            fontSize: '0.66rem',
                                                            fontFamily: 'Geist Mono, monospace',
                                                            letterSpacing: '0.04em',
                                                        }}
                                                    />
                                                    <IconButton
                                                        disableRipple
                                                        size="small"
                                                        onClick={() => handleOpenSingleDelete(q._id, q.name)}
                                                        sx={{ color: 'rgba(255, 255, 255, 0.4)', '&:hover': { color: '#ff6b6b' } }}
                                                        aria-label="Delete inquiry"
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </Box>
                                            </Box>

                                            <Typography
                                                sx={{
                                                    color: 'rgba(255, 255, 255, 0.82)',
                                                    fontSize: '0.88rem',
                                                    lineHeight: 1.65,
                                                    fontFamily: 'Geist, sans-serif',
                                                    my: 2,
                                                }}
                                            >
                                                "{q.message}"
                                            </Typography>

                                            {Array.isArray(q.notes) && q.notes.length > 0 && (
                                                <Box
                                                    sx={{
                                                        my: 1.5,
                                                        p: 1.5,
                                                        borderRadius: '6px',
                                                        background: 'rgba(255, 255, 255, 0.02)',
                                                        border: '1px dashed rgba(0, 255, 65, 0.25)',
                                                    }}
                                                >
                                                    <Typography sx={{ color: '#00FF41', fontSize: '0.74rem', fontFamily: 'Geist Mono, monospace', mb: 0.5 }}>
                                                        {`Notes (${q.notes.length}):`}
                                                    </Typography>
                                                    {q.notes.map((note, nIdx) => (
                                                        <Typography
                                                            key={nIdx}
                                                            sx={{
                                                                color: 'rgba(255, 255, 255, 0.75)',
                                                                fontSize: '0.8rem',
                                                                pl: 1,
                                                                borderLeft: '2px solid #00FF41',
                                                                mb: 0.5,
                                                            }}
                                                        >
                                                            {note}
                                                        </Typography>
                                                    ))}
                                                </Box>
                                            )}
                                        </Box>

                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1.5, borderTop: '1px solid rgba(255,255,255,0.05)', flexWrap: 'wrap', gap: 1 }}>
                                            <Typography sx={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.75rem' }}>
                                                Received: {new Date(q.createdAt).toLocaleString()}
                                            </Typography>

                                            <Box sx={{ display: 'flex', gap: 1 }}>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    href={`mailto:${q.email}?subject=Re:%20Portfolio%20Inquiry`}
                                                    startIcon={<EmailIcon />}
                                                    onClick={() => handleStatusChange(q._id, 'replied')}
                                                    sx={{ borderColor: 'rgba(0,255,65,0.4)', color: '#00FF41', fontSize: '0.75rem' }}
                                                >
                                                    Reply via Email
                                                </Button>

                                                {q.status === 'unread' && (
                                                    <Button
                                                        size="small"
                                                        onClick={() => handleStatusChange(q._id, 'read')}
                                                        sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem' }}
                                                    >
                                                        Mark as Read
                                                    </Button>
                                                )}
                                            </Box>
                                        </Box>
                                    </Card>
                                </Grid>
                            );
                        })}
                    </Grid>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 4, flexWrap: 'wrap', gap: 2 }}>
                            <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', fontFamily: 'Geist Mono, monospace' }}>
                                Showing {(page - 1) * ITEMS_PER_PAGE + 1}–{Math.min(page * ITEMS_PER_PAGE, queries.length)} of {queries.length} inquiries
                            </Typography>
                            <Pagination
                                count={totalPages}
                                page={page}
                                onChange={(e, val) => {
                                    setPage(val);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                sx={{
                                    '& .MuiPaginationItem-root': {
                                        color: 'rgba(255,255,255,0.7)',
                                        borderColor: 'rgba(255,255,255,0.15)',
                                        '&.Mui-selected': {
                                            background: 'rgba(0,255,65,0.15)',
                                            color: '#00FF41',
                                            border: '1px solid #00FF41',
                                            fontWeight: 700,
                                        },
                                        '&:hover': {
                                            background: 'rgba(0,255,65,0.08)',
                                        },
                                    },
                                }}
                            />
                        </Box>
                    )}
                </>
            )}

            {/* Confirmation Delete Dialog */}
            <ConfirmDeleteDialog
                open={deleteDialog.open}
                onClose={() => setDeleteDialog({ open: false, id: null, title: '', isBatch: false, loading: false })}
                onConfirm={handleConfirmDelete}
                title={deleteDialog.isBatch ? 'Delete Selected Inquiries?' : 'Delete Contact Inquiry?'}
                itemName={!deleteDialog.isBatch ? deleteDialog.title : undefined}
                itemCount={deleteDialog.isBatch ? selectedIds.length : undefined}
                loading={deleteDialog.loading}
            />
        </Box>
    );
};

export default ManageQueries;

