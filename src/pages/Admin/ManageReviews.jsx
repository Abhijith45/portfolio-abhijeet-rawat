import React, { useState, useEffect, useMemo } from 'react';
import {
    Box,
    Typography,
    Card,
    Grid,
    Button,
    CircularProgress,
    Alert,
    IconButton,
    Chip,
    Rating,
    Checkbox,
    Pagination,
    Avatar,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import BlockIcon from '@mui/icons-material/Block';
import SelectAllIcon from '@mui/icons-material/SelectAll';
import DeselectIcon from '@mui/icons-material/Deselect';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import RateReviewIcon from '@mui/icons-material/RateReview';
import { reviewsApi } from '../../services/api';
import ConfirmDeleteDialog from '../../components/ConfirmDeleteDialog';

const ITEMS_PER_PAGE = 12;

const ManageReviews = () => {
    const [reviews, setReviews] = useState([]);
    const [pendingCount, setPendingCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [selectedIds, setSelectedIds] = useState([]);

    // Delete Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [isBatchDelete, setIsBatchDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            const res = await reviewsApi.getAll();
            if (res.data?.success) {
                setReviews(res.data.data);
                setPendingCount(res.data.pendingCount || 0);
            }
        } catch (err) {
            setError('Failed to load reviews: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    // Pagination slice
    const totalPages = Math.ceil(reviews.length / ITEMS_PER_PAGE);
    const paginatedReviews = reviews.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
    const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);

    const handlePageChange = (event, value) => {
        setPage(value);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Selection handlers
    const handleSelectAll = () => {
        if (selectedIds.length === paginatedReviews.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(paginatedReviews.map((r) => r._id));
        }
    };

    const handleToggleSelect = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleToggleApprove = async (id, currentApproved) => {
        try {
            await reviewsApi.update(id, { approved: !currentApproved });
            fetchReviews();
        } catch (err) {
            alert('Failed to update review: ' + err.message);
        }
    };

    // Single Delete Flow
    const handleOpenSingleDelete = (review) => {
        setItemToDelete(review);
        setIsBatchDelete(false);
        setDeleteModalOpen(true);
    };

    // Batch Delete Flow
    const handleOpenBatchDelete = () => {
        setIsBatchDelete(true);
        setItemToDelete(null);
        setDeleteModalOpen(true);
    };

    // Confirm Delete (Single or Batch)
    const handleConfirmDelete = async () => {
        setDeleting(true);
        try {
            if (isBatchDelete) {
                await Promise.all(selectedIds.map((id) => reviewsApi.delete(id)));
                setSelectedIds([]);
            } else if (itemToDelete) {
                await reviewsApi.delete(itemToDelete._id);
                setSelectedIds((prev) => prev.filter((id) => id !== itemToDelete._id));
            }
            setDeleteModalOpen(false);
            setItemToDelete(null);
            fetchReviews();
        } catch (err) {
            setError('Failed to delete review(s): ' + err.message);
        } finally {
            setDeleting(false);
        }
    };

    // Batch Status Update (Approve / Revoke)
    const handleBatchStatusUpdate = async (targetApproved) => {
        try {
            setLoading(true);
            await Promise.all(
                selectedIds.map((id) => reviewsApi.update(id, { approved: targetApproved }))
            );
            setSelectedIds([]);
            fetchReviews();
        } catch (err) {
            setError('Failed to update selected reviews: ' + err.message);
            setLoading(false);
        }
    };

    return (
        <Box>
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Typography
                    sx={{
                        fontFamily: 'Geist Mono, monospace',
                        fontSize: '0.75rem',
                        color: '#00FF41',
                        fontWeight: 600,
                        mb: 0.5,
                    }}
                >
                    {pendingCount > 0 ? `${pendingCount} pending approval · ${reviews.length} total reviews` : `${reviews.length} reviews total`}
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
                    Manage Reviews
                </Typography>
                <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.88rem', mt: 0.5 }}>
                    Moderate and approve testimonials from clients and collaborators.
                </Typography>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            {/* Batch Action Toolbar */}
            {reviews.length > 0 && (
                <Box
                    sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 3,
                        p: 1.8,
                        background: 'rgba(12, 13, 18, 0.72)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '12px',
                        gap: 1.5,
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Button
                            size="small"
                            variant="outlined"
                            disableRipple
                            startIcon={selectedIds.length === paginatedReviews.length ? <DeselectIcon /> : <SelectAllIcon />}
                            onClick={handleSelectAll}
                            sx={{
                                color: '#00FF41',
                                borderColor: 'rgba(0, 255, 65, 0.35)',
                                fontSize: '0.75rem',
                                fontFamily: 'Geist Mono, monospace',
                                borderRadius: '8px',
                                px: 1.5,
                                py: 0.6,
                                '&:hover': {
                                    borderColor: '#00FF41',
                                    background: 'rgba(0, 255, 65, 0.08)',
                                },
                            }}
                        >
                            {selectedIds.length === paginatedReviews.length && paginatedReviews.length > 0 ? 'Deselect Page' : 'Select Page'}
                        </Button>
                        <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontFamily: 'Geist Mono, monospace', fontSize: '0.8rem' }}>
                            {selectedIds.length} of {paginatedReviews.length} selected
                        </Typography>
                    </Box>

                    {selectedIds.length > 0 && (
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                            <Button
                                size="small"
                                variant="outlined"
                                disableRipple
                                startIcon={<CheckCircleIcon />}
                                onClick={() => handleBatchStatusUpdate(true)}
                                sx={{
                                    borderColor: 'rgba(0, 255, 65, 0.4)',
                                    color: '#00FF41',
                                    fontSize: '0.75rem',
                                    fontFamily: 'Geist Mono, monospace',
                                    borderRadius: '8px',
                                    '&:hover': { background: 'rgba(0, 255, 65, 0.1)', borderColor: '#00FF41' },
                                }}
                            >
                                Approve ({selectedIds.length})
                            </Button>
                            <Button
                                size="small"
                                variant="outlined"
                                disableRipple
                                startIcon={<BlockIcon />}
                                onClick={() => handleBatchStatusUpdate(false)}
                                sx={{
                                    borderColor: 'rgba(255, 170, 0, 0.4)',
                                    color: '#ffaa00',
                                    fontSize: '0.75rem',
                                    fontFamily: 'Geist Mono, monospace',
                                    borderRadius: '8px',
                                    '&:hover': { background: 'rgba(255, 170, 0, 0.1)', borderColor: '#ffaa00' },
                                }}
                            >
                                Revoke ({selectedIds.length})
                            </Button>
                            <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                disableRipple
                                startIcon={<DeleteIcon />}
                                onClick={handleOpenBatchDelete}
                                sx={{
                                    borderColor: 'rgba(255, 77, 79, 0.4)',
                                    color: '#ff4d4f',
                                    fontSize: '0.75rem',
                                    fontFamily: 'Geist Mono, monospace',
                                    borderRadius: '8px',
                                    '&:hover': { background: 'rgba(255, 77, 79, 0.1)', borderColor: '#ff4d4f' },
                                }}
                            >
                                Delete ({selectedIds.length})
                            </Button>
                        </Box>
                    )}
                </Box>
            )}

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                    <CircularProgress sx={{ color: '#00FF41' }} />
                </Box>
            ) : reviews.length === 0 ? (
                <Card
                    sx={{
                        background: 'rgba(12, 13, 18, 0.72)',
                        backdropFilter: 'blur(12px)',
                        border: '1px dashed rgba(255, 255, 255, 0.1)',
                        borderRadius: '12px',
                        p: 6,
                        textAlign: 'center',
                    }}
                >
                    <RateReviewIcon sx={{ fontSize: 44, color: 'rgba(255, 255, 255, 0.2)', mb: 1.5 }} />
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.5)', fontFamily: 'Geist Mono, monospace' }}>
                        No reviews submitted yet.
                    </Typography>
                </Card>
            ) : (
                <>
                    {/* 3-column grid for Reviews */}
                    <Grid container spacing={2.5}>
                        {paginatedReviews.map((r) => {
                            const isSelected = selectedIdSet.has(r._id);
                            return (
                                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={r._id}>
                                    <Card
                                        sx={{
                                            background: isSelected ? 'rgba(0, 255, 65, 0.04)' : 'rgba(12, 13, 18, 0.72)',
                                            backdropFilter: 'blur(12px)',
                                            border: `1px solid ${
                                                isSelected
                                                    ? '#00FF41'
                                                    : r.approved
                                                    ? 'rgba(0, 255, 65, 0.22)'
                                                    : 'rgba(255, 170, 0, 0.35)'
                                            }`,
                                            boxShadow: isSelected
                                                ? '0 0 16px rgba(0, 255, 65, 0.18)'
                                                : '0 4px 20px rgba(0, 0, 0, 0.25)',
                                            borderRadius: '12px',
                                            p: 2.5,
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'space-between',
                                            position: 'relative',
                                            transition: 'border-color 0.2s, box-shadow 0.2s, transform 0.2s',
                                            '&:hover': {
                                                borderColor: isSelected ? '#00FF41' : 'rgba(0, 255, 65, 0.45)',
                                                transform: 'translateY(-2px)',
                                            },
                                        }}
                                    >
                                        <Box>
                                            {/* Top Row: Checkbox, Name, Status Badge */}
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.2 }}>
                                                    <Checkbox
                                                        checked={isSelected}
                                                        onChange={() => handleToggleSelect(r._id)}
                                                        size="small"
                                                        sx={{
                                                            p: 0,
                                                            mt: 0.3,
                                                            color: 'rgba(255, 255, 255, 0.3)',
                                                            '&.Mui-checked': { color: '#00FF41' },
                                                        }}
                                                    />
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Avatar
                                                            sx={{
                                                                width: 32,
                                                                height: 32,
                                                                fontSize: '0.8rem',
                                                                fontWeight: 700,
                                                                fontFamily: 'Geist Mono, monospace',
                                                                bgcolor: 'rgba(0, 255, 65, 0.1)',
                                                                color: '#00FF41',
                                                                border: '1px solid rgba(0, 255, 65, 0.25)',
                                                            }}
                                                        >
                                                            {(r.name || 'U').charAt(0).toUpperCase()}
                                                        </Avatar>
                                                        <Box>
                                                            <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.2 }}>
                                                                {r.name}
                                                            </Typography>
                                                            <Typography sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.75rem', fontFamily: 'Geist Mono, monospace' }}>
                                                                {r.designation || r.company || 'Client'}
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                </Box>

                                                <Chip
                                                    label={r.approved ? 'Approved' : 'Pending'}
                                                    size="small"
                                                    sx={{
                                                        fontSize: '0.65rem',
                                                        fontWeight: 700,
                                                        fontFamily: 'Geist Mono, monospace',
                                                        background: r.approved ? 'rgba(0, 255, 65, 0.1)' : 'rgba(255, 170, 0, 0.1)',
                                                        color: r.approved ? '#00FF41' : '#ffaa00',
                                                        border: `1px solid ${r.approved ? 'rgba(0, 255, 65, 0.3)' : 'rgba(255, 170, 0, 0.3)'}`,
                                                        borderRadius: '6px',
                                                    }}
                                                />
                                            </Box>

                                            {/* Rating Stars & Value */}
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.8 }}>
                                                <Rating
                                                    value={r.rating || 5}
                                                    precision={0.5}
                                                    readOnly
                                                    size="small"
                                                    sx={{
                                                        color: '#00FF41',
                                                        '& .MuiRating-iconEmpty': { color: 'rgba(255, 255, 255, 0.15)' },
                                                    }}
                                                />
                                                <Typography sx={{ color: '#00FF41', fontFamily: 'Geist Mono, monospace', fontSize: '0.75rem', fontWeight: 600 }}>
                                                    {(r.rating || 5).toFixed(1)}
                                                </Typography>
                                            </Box>

                                            {/* Review Body */}
                                            <Box
                                                sx={{
                                                    p: 1.8,
                                                    borderRadius: '8px',
                                                    background: 'rgba(255, 255, 255, 0.02)',
                                                    border: '1px solid rgba(255, 255, 255, 0.05)',
                                                    mb: 2,
                                                    position: 'relative',
                                                }}
                                            >
                                                <FormatQuoteIcon sx={{ position: 'absolute', top: 6, right: 6, color: 'rgba(255, 255, 255, 0.06)', fontSize: 24 }} />
                                                <Typography sx={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: '0.85rem', lineHeight: 1.6, fontStyle: 'italic' }}>
                                                    "{r.message}"
                                                </Typography>
                                            </Box>
                                        </Box>

                                        {/* Card Footer: Date & Controls */}
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1.5, borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
                                            <Typography sx={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: '0.72rem', fontFamily: 'Geist Mono, monospace' }}>
                                                {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—'}
                                            </Typography>

                                            <Box sx={{ display: 'flex', gap: 1 }}>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    disableRipple
                                                    startIcon={r.approved ? <BlockIcon /> : <CheckCircleIcon />}
                                                    onClick={() => handleToggleApprove(r._id, r.approved)}
                                                    sx={{
                                                        borderColor: r.approved ? 'rgba(255, 170, 0, 0.35)' : 'rgba(0, 255, 65, 0.35)',
                                                        color: r.approved ? '#ffaa00' : '#00FF41',
                                                        fontSize: '0.72rem',
                                                        fontFamily: 'Geist Mono, monospace',
                                                        borderRadius: '6px',
                                                        px: 1.2,
                                                        py: 0.3,
                                                        '&:hover': {
                                                            borderColor: r.approved ? '#ffaa00' : '#00FF41',
                                                            background: r.approved ? 'rgba(255, 170, 0, 0.08)' : 'rgba(0, 255, 65, 0.08)',
                                                        },
                                                    }}
                                                >
                                                    {r.approved ? 'Revoke' : 'Approve'}
                                                </Button>
                                                <IconButton
                                                    size="small"
                                                    disableRipple
                                                    onClick={() => handleOpenSingleDelete(r)}
                                                    sx={{
                                                        color: 'rgba(255, 255, 255, 0.4)',
                                                        borderRadius: '6px',
                                                        border: '1px solid rgba(255, 255, 255, 0.06)',
                                                        '&:hover': {
                                                            color: '#ff4d4f',
                                                            borderColor: 'rgba(255, 77, 79, 0.35)',
                                                            background: 'rgba(255, 77, 79, 0.08)',
                                                        },
                                                    }}
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Box>
                                        </Box>
                                    </Card>
                                </Grid>
                            );
                        })}
                    </Grid>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                            <Pagination
                                count={totalPages}
                                page={page}
                                onChange={handlePageChange}
                                color="primary"
                                sx={{
                                    '& .MuiPaginationItem-root': {
                                        color: 'rgba(255, 255, 255, 0.7)',
                                        borderColor: 'rgba(255, 255, 255, 0.1)',
                                        fontFamily: 'Geist Mono, monospace',
                                        '&.Mui-selected': {
                                            backgroundColor: 'rgba(0, 255, 65, 0.15)',
                                            color: '#00FF41',
                                            borderColor: '#00FF41',
                                            fontWeight: 700,
                                        },
                                        '&:hover': {
                                            backgroundColor: 'rgba(0, 255, 65, 0.08)',
                                            borderColor: 'rgba(0, 255, 65, 0.4)',
                                        },
                                    },
                                }}
                            />
                        </Box>
                    )}
                </>
            )}

            {/* Delete Confirmation Modal */}
            <ConfirmDeleteDialog
                open={deleteModalOpen}
                title={isBatchDelete ? `Delete ${selectedIds.length} Reviews` : 'Delete Review'}
                description={
                    isBatchDelete
                        ? `Are you sure you want to permanently delete these ${selectedIds.length} selected reviews?`
                        : `Are you sure you want to permanently delete the review from "${itemToDelete?.name}"?`
                }
                itemName={!isBatchDelete ? itemToDelete?.name : ''}
                itemCount={isBatchDelete ? selectedIds.length : undefined}
                onConfirm={handleConfirmDelete}
                onClose={() => {
                    setDeleteModalOpen(false);
                    setItemToDelete(null);
                }}
                loading={deleting}
            />
        </Box>
    );
};

export default ManageReviews;
