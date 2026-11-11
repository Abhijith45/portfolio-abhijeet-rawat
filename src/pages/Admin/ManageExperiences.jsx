import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    TextField,
    Button,
    Alert,
    CircularProgress,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Pagination,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { experiencesApi } from '../../services/api';
import ConfirmDeleteDialog from '../../components/ConfirmDeleteDialog';

const ITEMS_PER_PAGE = 12;

const initialForm = {
    company: '',
    role: '',
    period: '',
    location: '',
    responsibilities: '',
    skills: '',
    order: 0,
};

const ManageExperiences = () => {
    const [experiences, setExperiences] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(initialForm);
    const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
    const [page, setPage] = useState(1);

    // Delete Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const fetchExperiences = async () => {
        try {
            setLoading(true);
            const res = await experiencesApi.getAll();
            if (res.data?.success && res.data?.data) {
                setExperiences(res.data.data);
            }
        } catch (err) {
            setStatusMsg({ type: 'error', text: 'Failed to load experiences: ' + err.message });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExperiences();
    }, []);

    // Pagination slice
    const totalPages = Math.ceil(experiences.length / ITEMS_PER_PAGE);
    const paginatedExperiences = experiences.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

    const handlePageChange = (event, value) => {
        setPage(value);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleOpenAdd = () => {
        setEditingId(null);
        const maxOrder = Math.max(0, ...experiences.map((e) => Number(e.order) || 0));
        setFormData({ ...initialForm, order: maxOrder + 1 });
        setOpenDialog(true);
    };

    const handleOpenEdit = (item) => {
        setEditingId(item._id);
        setFormData({
            company: item.company || '',
            role: item.role || '',
            period: item.period || '',
            location: item.location || '',
            responsibilities: Array.isArray(item.responsibilities)
                ? item.responsibilities.join('\n')
                : item.responsibilities || '',
            skills: Array.isArray(item.skills)
                ? item.skills.join(', ')
                : item.skills || '',
            order: item.order !== undefined ? item.order : 1,
        });
        setOpenDialog(true);
    };

    const handleOpenDelete = (item) => {
        setItemToDelete(item);
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!itemToDelete) return;
        setDeleting(true);
        try {
            await experiencesApi.delete(itemToDelete._id);
            setStatusMsg({ type: 'success', text: 'Experience deleted successfully!' });
            setDeleteModalOpen(false);
            setItemToDelete(null);
            fetchExperiences();
        } catch (err) {
            setStatusMsg({ type: 'error', text: 'Failed to delete: ' + err.message });
        } finally {
            setDeleting(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setStatusMsg({ type: '', text: '' });

        const payload = {
            ...formData,
            responsibilities: formData.responsibilities
                .split('\n')
                .map((r) => r.trim())
                .filter(Boolean),
            skills: formData.skills
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            order: Number(formData.order) || 0,
        };

        try {
            if (editingId) {
                await experiencesApi.update(editingId, payload);
                setStatusMsg({ type: 'success', text: 'Experience updated successfully!' });
            } else {
                await experiencesApi.create(payload);
                setStatusMsg({ type: 'success', text: 'Experience created successfully!' });
            }
            setOpenDialog(false);
            fetchExperiences();
        } catch (err) {
            setStatusMsg({ type: 'error', text: err.message || 'Operation failed' });
        } finally {
            setSaving(false);
        }
    };

    const conflictingExperience = experiences.find(
        (e) => (!editingId || e._id !== editingId) && Number(e.order) === Number(formData.order)
    );

    return (
        <Box>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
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
                        {`${experiences.length} career milestones recorded`}
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
                        Manage Work Experiences
                    </Typography>
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.88rem', mt: 0.5 }}>
                        Manage work history, company roles, and key achievements.
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    disableRipple
                    startIcon={<AddIcon />}
                    onClick={handleOpenAdd}
                    sx={{
                        background: '#00FF41',
                        color: '#000',
                        fontWeight: 700,
                        fontFamily: 'Geist Mono, monospace',
                        fontSize: '0.8rem',
                        letterSpacing: '0.04em',
                        px: 2.5,
                        py: 1,
                        borderRadius: '8px',
                        boxShadow: '0 0 15px rgba(0, 255, 65, 0.25)',
                        '&:hover': {
                            background: '#39FF14',
                            boxShadow: '0 0 20px rgba(0, 255, 65, 0.45)',
                        },
                    }}
                >
                    Add Experience
                </Button>
            </Box>

            {statusMsg.text && (
                <Alert severity={statusMsg.type} sx={{ mb: 3 }} onClose={() => setStatusMsg({ type: '', text: '' })}>
                    {statusMsg.text}
                </Alert>
            )}

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                    <CircularProgress sx={{ color: '#00FF41' }} />
                </Box>
            ) : (
                <>
                    <TableContainer
                        component={Paper}
                        sx={{
                            background: 'rgba(12, 13, 18, 0.72)',
                            backdropFilter: 'blur(12px)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            borderRadius: '12px',
                            overflowX: 'auto',
                            WebkitOverflowScrolling: 'touch',
                            '&::-webkit-scrollbar': { height: 6 },
                            '&::-webkit-scrollbar-thumb': {
                                background: 'rgba(0, 255, 65, 0.25)',
                                borderRadius: 3,
                            },
                        }}
                    >
                        <Table sx={{ minWidth: 620 }}>
                            <TableHead sx={{ background: 'rgba(0, 0, 0, 0.45)', borderBottom: '1px solid rgba(0, 255, 65, 0.2)' }}>
                                <TableRow>
                                    <TableCell sx={{ color: '#00FF41', fontFamily: 'Geist Mono, monospace', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.08em', width: 70 }}>
                                        #
                                    </TableCell>
                                    <TableCell sx={{ color: '#00FF41', fontFamily: 'Geist Mono, monospace', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.08em' }}>
                                        Company & Location
                                    </TableCell>
                                    <TableCell sx={{ color: '#00FF41', fontFamily: 'Geist Mono, monospace', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.08em' }}>
                                        Role
                                    </TableCell>
                                    <TableCell sx={{ color: '#00FF41', fontFamily: 'Geist Mono, monospace', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.08em' }}>
                                        Period
                                    </TableCell>
                                    <TableCell sx={{ color: '#00FF41', fontFamily: 'Geist Mono, monospace', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.08em' }}>
                                        Skills & Tech
                                    </TableCell>
                                    <TableCell sx={{ color: '#00FF41', fontFamily: 'Geist Mono, monospace', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.08em' }} align="right">
                                        Actions
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {experiences.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center" sx={{ color: 'rgba(255,255,255,0.5)', py: 6, fontFamily: 'Geist Mono, monospace' }}>
                                            No experiences recorded yet. Click "Add Experience" to create one.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    paginatedExperiences.map((exp) => (
                                        <TableRow
                                            key={exp._id || exp.company}
                                            sx={{
                                                borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                                                transition: 'background 0.2s',
                                                '&:hover': { background: 'rgba(0, 255, 65, 0.03)' },
                                            }}
                                        >
                                            <TableCell sx={{ color: '#00FF41', fontFamily: 'Geist Mono, monospace', fontWeight: 700, fontSize: '0.85rem' }}>
                                                <Box
                                                    sx={{
                                                        display: 'inline-block',
                                                        px: 1,
                                                        py: 0.3,
                                                        borderRadius: '4px',
                                                        background: 'rgba(0, 255, 65, 0.08)',
                                                        border: '1px solid rgba(0, 255, 65, 0.2)',
                                                    }}
                                                >
                                                    #{exp.order || 1}
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '0.92rem' }}>
                                                    {exp.company}
                                                </Typography>
                                                {exp.location && (
                                                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.45)', fontSize: '0.75rem', fontFamily: 'Geist Mono, monospace' }}>
                                                        {exp.location}
                                                    </Typography>
                                                )}
                                            </TableCell>
                                            <TableCell sx={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: '0.88rem' }}>
                                                {exp.role}
                                            </TableCell>
                                            <TableCell>
                                                <Box
                                                    sx={{
                                                        display: 'inline-block',
                                                        color: '#00FF41',
                                                        fontFamily: 'Geist Mono, monospace',
                                                        fontSize: '0.78rem',
                                                        px: 1.2,
                                                        py: 0.4,
                                                        borderRadius: '6px',
                                                        background: 'rgba(0, 255, 65, 0.06)',
                                                        border: '1px solid rgba(0, 255, 65, 0.18)',
                                                    }}
                                                >
                                                    {exp.period}
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6, maxWidth: 320 }}>
                                                    {(exp.skills || []).slice(0, 4).map((s) => (
                                                        <Chip
                                                            key={s}
                                                            label={s}
                                                            size="small"
                                                            sx={{
                                                                fontSize: '0.65rem',
                                                                fontFamily: 'Geist Mono, monospace',
                                                                background: 'rgba(255, 255, 255, 0.04)',
                                                                color: 'rgba(255, 255, 255, 0.85)',
                                                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                                                borderRadius: '4px',
                                                            }}
                                                        />
                                                    ))}
                                                    {(exp.skills || []).length > 4 && (
                                                        <Typography sx={{ color: 'rgba(255, 255, 255, 0.45)', fontSize: '0.7rem', alignSelf: 'center', fontFamily: 'Geist Mono, monospace' }}>
                                                            +{exp.skills.length - 4} more
                                                        </Typography>
                                                    )}
                                                </Box>
                                            </TableCell>
                                            <TableCell align="right">
                                                <Box sx={{ display: 'inline-flex', gap: 1 }}>
                                                    <IconButton
                                                        disableRipple
                                                        size="small"
                                                        onClick={() => handleOpenEdit(exp)}
                                                        sx={{
                                                            color: '#00FF41',
                                                            border: '1px solid rgba(0, 255, 65, 0.25)',
                                                            borderRadius: '6px',
                                                            background: 'rgba(0, 255, 65, 0.04)',
                                                            '&:hover': {
                                                                background: 'rgba(0, 255, 65, 0.15)',
                                                                borderColor: '#00FF41',
                                                            },
                                                        }}
                                                    >
                                                        <EditIcon fontSize="small" />
                                                    </IconButton>
                                                    <IconButton
                                                        disableRipple
                                                        size="small"
                                                        onClick={() => handleOpenDelete(exp)}
                                                        sx={{
                                                            color: '#ff4d4f',
                                                            border: '1px solid rgba(255, 77, 79, 0.25)',
                                                            borderRadius: '6px',
                                                            background: 'rgba(255, 77, 79, 0.04)',
                                                            '&:hover': {
                                                                background: 'rgba(255, 77, 79, 0.15)',
                                                                borderColor: '#ff4d4f',
                                                            },
                                                        }}
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>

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

            {/* Add / Edit Dialog */}
            <Dialog
                open={openDialog}
                onClose={() => !saving && setOpenDialog(false)}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: {
                        background: 'rgba(10, 11, 15, 0.96)',
                        backdropFilter: 'blur(16px)',
                        border: '1px solid rgba(0, 255, 65, 0.3)',
                        borderRadius: '14px',
                    },
                }}
            >
                <DialogTitle sx={{ color: '#fff', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', pb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#fff' }}>
                        {editingId ? 'Edit Work Experience' : 'Add New Work Experience'}
                    </Typography>
                </DialogTitle>
                <Box component="form" onSubmit={handleSubmit}>
                    <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 3 }}>
                        <TextField
                            label="Company Name"
                            value={formData.company}
                            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                            required
                            fullWidth
                            size="small"
                        />
                        <TextField
                            label="Role / Title"
                            value={formData.role}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                            required
                            fullWidth
                            size="small"
                        />
                        <Box sx={{ display: 'flex', gap: 2, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
                            <TextField
                                label="Period (e.g. Feb 2025 – Present)"
                                value={formData.period}
                                onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                                required
                                fullWidth
                                size="small"
                            />
                            <TextField
                                label="Location (e.g. Remote / Noida, India)"
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                fullWidth
                                size="small"
                            />
                            <TextField
                                label="Sort Order"
                                type="number"
                                value={formData.order}
                                onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                                size="small"
                                sx={{ minWidth: { xs: '100%', sm: 150 } }}
                                helperText={
                                    conflictingExperience
                                        ? `⚠️ #${formData.order} held by "${conflictingExperience.company}". Will shift.`
                                        : formData.order
                                        ? `✓ Available`
                                        : ''
                                }
                                FormHelperTextProps={{
                                    sx: {
                                        color: conflictingExperience ? '#ffb74d' : '#00FF41',
                                        fontFamily: 'Geist Mono, monospace',
                                        fontSize: '0.68rem',
                                    },
                                }}
                            />
                        </Box>
                        <TextField
                            label="Responsibilities (One per line)"
                            value={formData.responsibilities}
                            onChange={(e) => setFormData({ ...formData, responsibilities: e.target.value })}
                            multiline
                            rows={5}
                            required
                            fullWidth
                            helperText="Enter each key achievement or responsibility on a new line"
                        />
                        <TextField
                            label="Tech Stack / Skills (Comma-separated)"
                            value={formData.skills}
                            onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                            fullWidth
                            size="small"
                            helperText="e.g. JavaScript, React.js, Node.js, Express, MongoDB"
                        />
                    </DialogContent>
                    <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(255, 255, 255, 0.1)', gap: 1 }}>
                        <Button
                            disableRipple
                            onClick={() => setOpenDialog(false)}
                            sx={{
                                color: 'rgba(255, 255, 255, 0.7)',
                                '&:hover': { color: '#fff', background: 'rgba(255, 255, 255, 0.05)' },
                            }}
                            disabled={saving}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={saving}
                            disableRipple
                            sx={{
                                background: '#00FF41',
                                color: '#000',
                                fontWeight: 700,
                                px: 2.5,
                                '&:hover': { background: '#39FF14' },
                            }}
                        >
                            {saving ? 'Saving...' : editingId ? 'Update Experience' : 'Create Experience'}
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>

            {/* Confirm Delete Dialog */}
            <ConfirmDeleteDialog
                open={deleteModalOpen}
                title="Delete Work Experience"
                description="Are you sure you want to permanently delete this work experience entry?"
                itemName={itemToDelete ? `${itemToDelete.role} at ${itemToDelete.company}` : ''}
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

export default ManageExperiences;
