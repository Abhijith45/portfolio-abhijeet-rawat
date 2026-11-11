import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    Card,
    Grid,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    IconButton,
    MenuItem,
    CircularProgress,
    Alert,
    Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { technologiesApi } from '../../services/api';
import TechIcon from '../../components/TechIcon';
import ConfirmDeleteDialog from '../../components/ConfirmDeleteDialog';

const categories = [
    'Frontend & UI',
    'Backend & Runtime',
    'Database & Cache',
    'DevOps, Cloud & Storage',
    'Version Control & Dev Tools',
];

const ManageTech = () => {
    const [technologies, setTechnologies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [editingTech, setEditingTech] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        category: 'Frontend & UI',
        icon: '',
        proficiency: 'Proficient',
        order: 1,
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    // Delete Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const fetchTech = async () => {
        try {
            setLoading(true);
            const res = await technologiesApi.getAll();
            if (res.data?.success) {
                setTechnologies(res.data.data);
            }
        } catch (err) {
            setError('Failed to load technologies: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTech();
    }, []);

    const getCategoryMaxOrder = (cat) => {
        const catTechs = technologies.filter((t) => t.category === cat);
        return Math.max(0, ...catTechs.map((t) => Number(t.order) || 0));
    };

    const handleOpenDialog = (tech = null) => {
        if (tech) {
            setEditingTech(tech);
            setFormData({
                name: tech.name,
                category: tech.category,
                icon: tech.icon || '',
                proficiency: tech.proficiency || 'Proficient',
                order: tech.order !== undefined ? tech.order : 1,
            });
        } else {
            setEditingTech(null);
            const defaultCat = 'Frontend & UI';
            setFormData({
                name: '',
                category: defaultCat,
                icon: '',
                proficiency: 'Proficient',
                order: getCategoryMaxOrder(defaultCat) + 1,
            });
        }
        setError('');
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingTech(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            if (editingTech) {
                await technologiesApi.update(editingTech._id, formData);
            } else {
                await technologiesApi.create(formData);
            }
            handleCloseDialog();
            fetchTech();
        } catch (err) {
            setError(err.message || 'Action failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleOpenDelete = (tech) => {
        setItemToDelete(tech);
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!itemToDelete) return;
        setDeleting(true);
        try {
            await technologiesApi.delete(itemToDelete._id);
            setDeleteModalOpen(false);
            setItemToDelete(null);
            fetchTech();
        } catch (err) {
            setError('Failed to delete technology: ' + err.message);
        } finally {
            setDeleting(false);
        }
    };

    // Group by category
    const groupedTech = categories.reduce((acc, cat) => {
        acc[cat] = technologies.filter((t) => t.category === cat);
        return acc;
    }, {});

    const conflictingTech = technologies.find(
        (t) => (!editingTech || t._id !== editingTech._id) &&
               t.category === formData.category &&
               Number(t.order) === Number(formData.order)
    );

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
                        {`${technologies.length} technologies total`}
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
                        Manage Technologies
                    </Typography>
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.88rem', mt: 0.5 }}>
                        Organize skills, frameworks, and tools displayed on your portfolio.
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    disableRipple
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                    sx={{
                        background: '#00FF41',
                        color: '#050505',
                        fontWeight: 700,
                        fontFamily: 'Geist, sans-serif',
                        fontSize: '0.82rem',
                        letterSpacing: '0.03em',
                        px: 2.4,
                        py: 0.9,
                        borderRadius: '8px',
                        boxShadow: '0 0 16px rgba(0, 255, 65, 0.3)',
                        textTransform: 'none',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            background: '#00e63a',
                            boxShadow: '0 0 24px rgba(0, 255, 65, 0.5)',
                            transform: 'translateY(-1px)',
                        },
                    }}
                >
                    Add Technology
                </Button>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 3, borderRadius: '8px' }}>{error}</Alert>}

            {loading ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 12, gap: 2 }}>
                    <CircularProgress sx={{ color: '#00FF41' }} />
                    <Typography sx={{ fontFamily: 'Geist Mono, monospace', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
                        Loading tech stack...
                    </Typography>
                </Box>
            ) : (
                <Grid container spacing={3}>
                    {categories.map((cat) => (
                        <Grid size={{ xs: 12, md: 6 }} key={cat}>
                            <Card
                                sx={{
                                    background: 'rgba(12, 13, 18, 0.72)',
                                    backdropFilter: 'blur(12px)',
                                    border: '1px solid rgba(255, 255, 255, 0.08)',
                                    borderRadius: '12px',
                                    p: 3,
                                    height: '100%',
                                    transition: 'all 0.2s ease',
                                    '&:hover': {
                                        borderColor: 'rgba(0, 255, 65, 0.25)',
                                    },
                                }}
                            >
                                <Typography
                                    sx={{
                                        fontFamily: 'Geist Mono, monospace',
                                        fontSize: '0.78rem',
                                        color: '#00FF41',
                                        mb: 2.5,
                                        pb: 1.2,
                                        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                                        fontWeight: 600,
                                    }}
                                >
                                    {cat.charAt(0).toUpperCase() + cat.slice(1)} ({groupedTech[cat]?.length || 0})
                                </Typography>

                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
                                    {groupedTech[cat]?.length === 0 ? (
                                        <Typography sx={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: '0.84rem', py: 2, textAlign: 'center' }}>
                                            No skills added in this category.
                                        </Typography>
                                    ) : (
                                        groupedTech[cat]?.map((tech) => (
                                            <Box
                                                key={tech._id}
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    p: 1.5,
                                                    borderRadius: '8px',
                                                    background: 'rgba(255, 255, 255, 0.02)',
                                                    border: '1px solid rgba(255, 255, 255, 0.06)',
                                                    transition: 'all 0.2s ease',
                                                    '&:hover': {
                                                        borderColor: 'rgba(0, 255, 65, 0.25)',
                                                        background: 'rgba(0, 255, 65, 0.03)',
                                                    },
                                                }}
                                            >
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                    <Box sx={{ width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <TechIcon name={tech.name} icon={tech.icon} size={20} />
                                                    </Box>
                                                    <Typography sx={{ color: '#fff', fontSize: '0.88rem', fontWeight: 500 }}>
                                                        {tech.name}
                                                    </Typography>
                                                    <Chip
                                                        label={`#${tech.order || 1}`}
                                                        size="small"
                                                        sx={{
                                                            height: 18,
                                                            fontSize: '0.62rem',
                                                            background: 'rgba(0,255,65,0.06)',
                                                            color: '#00FF41',
                                                            border: '1px solid rgba(0,255,65,0.2)',
                                                            fontFamily: 'Geist Mono, monospace',
                                                        }}
                                                    />
                                                    {tech.icon && (
                                                        <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem', fontFamily: 'Geist Mono, monospace' }}>
                                                            ({tech.icon})
                                                        </Typography>
                                                    )}
                                                </Box>
                                                <Box>
                                                    <IconButton
                                                        size="small"
                                                        disableRipple
                                                        onClick={() => handleOpenDialog(tech)}
                                                        sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#00FF41' } }}
                                                    >
                                                        <EditIcon fontSize="small" />
                                                    </IconButton>
                                                    <IconButton
                                                        size="small"
                                                        disableRipple
                                                        onClick={() => handleOpenDelete(tech)}
                                                        sx={{ color: 'rgba(255,255,255,0.4)', '&:hover': { color: '#ff6b6b' } }}
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </Box>
                                            </Box>
                                        ))
                                    )}
                                </Box>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            {/* Add / Edit Dialog */}
            <Dialog
                open={openDialog}
                onClose={handleCloseDialog}
                maxWidth="xs"
                fullWidth
                PaperProps={{ sx: { background: '#0a0a0a', border: '1px solid rgba(0,255,65,0.2)', color: '#fff' } }}
            >
                <DialogTitle sx={{ fontFamily: 'Geist, sans-serif', fontWeight: 700 }}>
                    {editingTech ? 'Edit Technology' : 'Add New Technology'}
                </DialogTitle>
                <Box component="form" onSubmit={handleSubmit}>
                    <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Technology Name"
                            placeholder="e.g. Nest.js, Next.js, GraphQL"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                            fullWidth
                            size="small"
                        />
                        <TextField
                            select
                            label="Category"
                            value={formData.category}
                            onChange={(e) => {
                                const newCat = e.target.value;
                                setFormData({
                                    ...formData,
                                    category: newCat,
                                    order: editingTech ? formData.order : getCategoryMaxOrder(newCat) + 1,
                                });
                            }}
                            fullWidth
                            size="small"
                        >
                            {categories.map((c) => (
                                <MenuItem key={c} value={c}>
                                    {c}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            label="Icon Slug or Image URL (Optional)"
                            placeholder="e.g. nestjs, nextdotjs, or CDN URL"
                            value={formData.icon}
                            onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                            fullWidth
                            size="small"
                            helperText="Leave empty to auto-match name via CDN"
                        />
                        <TextField
                            label="Display Order"
                            type="number"
                            value={formData.order}
                            onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                            size="small"
                            helperText={
                                conflictingTech
                                    ? `Order #${formData.order} in '${formData.category}' is assigned to "${conflictingTech.name}". Saving will shift existing items down.`
                                    : `Category position (Lower appears first).`
                            }
                            FormHelperTextProps={{
                                sx: { color: conflictingTech ? '#ffb703' : 'rgba(255,255,255,0.5)', fontSize: '0.72rem' }
                            }}
                        />
                    </DialogContent>
                    <DialogActions sx={{ p: 2 }}>
                        <Button disableRipple onClick={handleCloseDialog} sx={{ color: 'rgba(255,255,255,0.6)' }}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={submitting}
                            disableRipple
                            sx={{ background: '#00FF41', color: '#000', fontWeight: 700 }}
                        >
                            {submitting ? 'Saving...' : editingTech ? 'Update' : 'Add'}
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>

            {/* Confirm Delete Dialog */}
            <ConfirmDeleteDialog
                open={deleteModalOpen}
                title="Delete Technology"
                message="Are you sure you want to permanently delete this technology skill?"
                itemTitle={itemToDelete?.name || ''}
                onConfirm={handleConfirmDelete}
                onCancel={() => {
                    setDeleteModalOpen(false);
                    setItemToDelete(null);
                }}
                loading={deleting}
            />
        </Box>
    );
};

export default ManageTech;
