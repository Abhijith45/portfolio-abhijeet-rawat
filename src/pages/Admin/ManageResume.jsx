import React, { useState, useEffect, useMemo } from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    TextField,
    Button,
    Alert,
    CircularProgress,
    Divider,
    Grid,
    Chip,
    Stack,
} from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import SaveIcon from '@mui/icons-material/Save';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import LockIcon from '@mui/icons-material/Lock';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import { userApi } from '../../services/api';
import { useProfile } from '../../context/ProfileContext';

const ManageResume = () => {
    const { refreshProfile } = useProfile();
    const [initialData, setInitialData] = useState({
        name: '',
        email: '',
        mobileNumber: '',
        resumeURL: '',
        githubURL: '',
        linkedInURL: '',
        leetCodeURL: '',
        HackerRankURL: '',
    });

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [mobileNumber, setMobileNumber] = useState('');
    const [resumeURL, setResumeURL] = useState('');
    const [githubURL, setGithubURL] = useState('');
    const [linkedInURL, setLinkedInURL] = useState('');
    const [leetCodeURL, setLeetCodeURL] = useState('');
    const [HackerRankURL, setHackerRankURL] = useState('');

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

    const fetchDetails = async () => {
        try {
            setLoading(true);
            const res = await userApi.getProfile();
            if (res.data?.success && res.data?.data) {
                const data = res.data.data;
                const loaded = {
                    name: data.name || '',
                    email: data.email || '',
                    mobileNumber: data.mobileNumber || '',
                    resumeURL: data.resumeURL || '',
                    githubURL: data.githubURL || '',
                    linkedInURL: data.linkedInURL || '',
                    leetCodeURL: data.leetCodeURL || '',
                    HackerRankURL: data.HackerRankURL || '',
                };
                setInitialData(loaded);
                setName(loaded.name);
                setEmail(loaded.email);
                setMobileNumber(loaded.mobileNumber);
                setResumeURL(loaded.resumeURL);
                setGithubURL(loaded.githubURL);
                setLinkedInURL(loaded.linkedInURL);
                setLeetCodeURL(loaded.leetCodeURL);
                setHackerRankURL(loaded.HackerRankURL);
            }
        } catch (err) {
            setStatusMsg({ type: 'error', text: 'Failed to load profile details: ' + err.message });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDetails();
    }, []);

    // Check if form is dirty (unsaved edits)
    const isDirty = useMemo(() => {
        return (
            name !== initialData.name ||
            mobileNumber !== initialData.mobileNumber ||
            resumeURL !== initialData.resumeURL ||
            githubURL !== initialData.githubURL ||
            linkedInURL !== initialData.linkedInURL ||
            leetCodeURL !== initialData.leetCodeURL ||
            HackerRankURL !== initialData.HackerRankURL
        );
    }, [name, mobileNumber, resumeURL, githubURL, linkedInURL, leetCodeURL, HackerRankURL, initialData]);

    // Warn user before leaving browser tab if there are unsaved changes
    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (isEditing && isDirty) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isEditing, isDirty]);

    const handleCancelEdit = () => {
        if (isDirty) {
            const confirmDiscard = window.confirm('You have unsaved changes. Discard and return to view mode?');
            if (!confirmDiscard) return;
        }
        // Revert form values to initial loaded data
        setName(initialData.name);
        setMobileNumber(initialData.mobileNumber);
        setResumeURL(initialData.resumeURL);
        setGithubURL(initialData.githubURL);
        setLinkedInURL(initialData.linkedInURL);
        setLeetCodeURL(initialData.leetCodeURL);
        setHackerRankURL(initialData.HackerRankURL);
        setIsEditing(false);
        setStatusMsg({ type: '', text: '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setStatusMsg({ type: '', text: '' });

        try {
            const res = await userApi.updateProfile({
                name,
                mobileNumber,
                resumeURL,
                githubURL,
                linkedInURL,
                leetCodeURL,
                HackerRankURL,
            });
            if (res.data?.success) {
                const updated = {
                    ...initialData,
                    name,
                    mobileNumber,
                    resumeURL,
                    githubURL,
                    linkedInURL,
                    leetCodeURL,
                    HackerRankURL,
                };
                setInitialData(updated);
                setIsEditing(false);
                await refreshProfile();
                setStatusMsg({ type: 'success', text: 'Profile and social links updated successfully!' });
            }
        } catch (err) {
            setStatusMsg({ type: 'error', text: err.message || 'Failed to update profile' });
        } finally {
            setSaving(false);
        }
    };

    return (
        <Box maxWidth="lg">
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', mb: 0.5 }}>
                        Profile & Social Links
                    </Typography>
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.88rem' }}>
                        Manage contact channels, resume link, and social profiles.
                    </Typography>
                </Box>

                {!loading && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        {isEditing ? (
                            <Chip
                                label={isDirty ? 'Unsaved changes' : 'Editing'}
                                size="small"
                                sx={{
                                    background: isDirty ? 'rgba(255,170,0,0.15)' : 'rgba(0,255,65,0.15)',
                                    color: isDirty ? '#ffaa00' : '#00FF41',
                                    border: `1px solid ${isDirty ? '#ffaa00' : '#00FF41'}`,
                                    fontWeight: 600,
                                    fontFamily: 'Geist Mono, monospace',
                                    fontSize: '0.72rem',
                                    borderRadius: '6px',
                                }}
                            />
                        ) : (
                            <Button
                                variant="contained"
                                disableRipple
                                startIcon={<EditIcon />}
                                onClick={() => setIsEditing(true)}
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
                                Edit Profile
                            </Button>
                        )}
                    </Box>
                )}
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
                <Card
                    sx={{
                        background: 'rgba(12, 13, 18, 0.72)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '14px',
                        p: { xs: 2.5, sm: 3.5 },
                        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.3)',
                    }}
                >
                    <CardContent sx={{ p: 0 }}>
                        {/* Account Email Badge (Immutable) */}
                        <Box
                            sx={{
                                mb: 3,
                                p: 2,
                                background: 'rgba(0, 0, 0, 0.45)',
                                border: '1px solid rgba(255, 255, 255, 0.08)',
                                borderRadius: '10px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                flexWrap: 'wrap',
                                gap: 1.5,
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Box
                                    sx={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: '8px',
                                        background: 'rgba(255, 255, 255, 0.04)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <LockIcon sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: 18 }} />
                                </Box>
                                <Box>
                                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.72rem', fontFamily: 'Geist Mono, monospace' }}>
                                        REGISTERED ACCOUNT EMAIL:
                                    </Typography>
                                    <Typography sx={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>
                                        {email || 'No email registered'}
                                    </Typography>
                                </Box>
                            </Box>
                            <Chip
                                label="Read-only"
                                size="small"
                                sx={{
                                    fontSize: '0.65rem',
                                    fontFamily: 'Geist Mono, monospace',
                                    fontWeight: 700,
                                    color: 'rgba(255, 255, 255, 0.6)',
                                    background: 'rgba(255, 255, 255, 0.06)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    borderRadius: '4px',
                                }}
                            />
                        </Box>

                        {/* Current Resume Banner */}
                        {resumeURL && (
                            <Box
                                sx={{
                                    mb: 4,
                                    p: 2.2,
                                    background: 'rgba(0, 255, 65, 0.03)',
                                    border: '1px solid rgba(0, 255, 65, 0.18)',
                                    borderRadius: '10px',
                                }}
                            >
                                <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.72rem', fontFamily: 'Geist Mono, monospace', mb: 0.5 }}>
                                    ACTIVE RESUME LINK:
                                </Typography>
                                <Typography sx={{ color: '#00FF41', fontWeight: 600, wordBreak: 'break-all', fontSize: '0.88rem', fontFamily: 'Geist Mono, monospace' }}>
                                    {resumeURL}
                                </Typography>
                                <Button
                                    size="small"
                                    component="a"
                                    disableRipple
                                    href={resumeURL}
                                    target="_blank"
                                    startIcon={<OpenInNewIcon fontSize="small" />}
                                    sx={{
                                        mt: 1.5,
                                        color: '#00FF41',
                                        fontSize: '0.75rem',
                                        fontFamily: 'Geist Mono, monospace',
                                        border: '1px solid rgba(0, 255, 65, 0.25)',
                                        borderRadius: '6px',
                                        px: 1.5,
                                        py: 0.5,
                                        background: 'rgba(0, 255, 65, 0.04)',
                                        '&:hover': {
                                            background: 'rgba(0, 255, 65, 0.12)',
                                            borderColor: '#00FF41',
                                        },
                                    }}
                                >
                                    Test Resume Link
                                </Button>
                            </Box>
                        )}

                        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
                            {/* Section 01: Personal Details */}
                            <Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                    <PersonOutlineIcon sx={{ color: '#00FF41', fontSize: 18 }} />
                                    <Typography sx={{ color: '#00FF41', fontFamily: 'Geist Mono, monospace', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.04em' }}>
                                        Personal & Contact Info
                                    </Typography>
                                </Box>
                                <Grid container spacing={2.5}>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            label="Full Name"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            disabled={!isEditing}
                                            required
                                            fullWidth
                                            size="small"
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            label="Mobile / WhatsApp Number (with country code)"
                                            value={mobileNumber}
                                            onChange={(e) => setMobileNumber(e.target.value)}
                                            disabled={!isEditing}
                                            fullWidth
                                            size="small"
                                            placeholder="+919876543210"
                                            helperText="If empty, the WhatsApp floating icon is hidden from public portfolio"
                                        />
                                    </Grid>
                                </Grid>
                            </Box>

                            <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.06)' }} />

                            {/* Section 02: Resume Asset */}
                            <Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                    <DescriptionOutlinedIcon sx={{ color: '#00FF41', fontSize: 18 }} />
                                    <Typography sx={{ color: '#00FF41', fontFamily: 'Geist Mono, monospace', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.04em' }}>
                                        Resume Document
                                    </Typography>
                                </Box>
                                <TextField
                                    label="Resume Document URL (Google Drive / Direct PDF)"
                                    value={resumeURL}
                                    onChange={(e) => setResumeURL(e.target.value)}
                                    disabled={!isEditing}
                                    fullWidth
                                    size="small"
                                    placeholder="https://drive.google.com/..."
                                    helperText="Direct public URL for download & preview buttons across the portfolio"
                                />
                            </Box>

                            <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.06)' }} />

                            {/* Section 03: Social & Coding Profiles */}
                            <Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                    <ShareOutlinedIcon sx={{ color: '#00FF41', fontSize: 18 }} />
                                    <Typography sx={{ color: '#00FF41', fontFamily: 'Geist Mono, monospace', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.04em' }}>
                                        Social & Developer Profiles
                                    </Typography>
                                </Box>
                                <Grid container spacing={2.5}>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            label="GitHub Profile URL"
                                            value={githubURL}
                                            onChange={(e) => setGithubURL(e.target.value)}
                                            disabled={!isEditing}
                                            fullWidth
                                            size="small"
                                            placeholder="https://github.com/username"
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            label="LinkedIn Profile URL"
                                            value={linkedInURL}
                                            onChange={(e) => setLinkedInURL(e.target.value)}
                                            disabled={!isEditing}
                                            fullWidth
                                            size="small"
                                            placeholder="https://linkedin.com/in/username"
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            label="LeetCode Profile URL"
                                            value={leetCodeURL}
                                            onChange={(e) => setLeetCodeURL(e.target.value)}
                                            disabled={!isEditing}
                                            fullWidth
                                            size="small"
                                            placeholder="https://leetcode.com/username"
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            label="HackerRank Profile URL"
                                            value={HackerRankURL}
                                            onChange={(e) => setHackerRankURL(e.target.value)}
                                            disabled={!isEditing}
                                            fullWidth
                                            size="small"
                                            placeholder="https://hackerrank.com/username"
                                        />
                                    </Grid>
                                </Grid>
                            </Box>

                            {isEditing && (
                                <>
                                    <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.08)', my: 1 }} />
                                    <Stack direction="row" spacing={2}>
                                        <Button
                                            type="submit"
                                            variant="contained"
                                            disableRipple
                                            disabled={saving || !isDirty}
                                            startIcon={saving ? <CircularProgress size={16} /> : <SaveIcon />}
                                            sx={{
                                                background: '#00FF41',
                                                color: '#000',
                                                fontWeight: 700,
                                                fontFamily: 'Geist Mono, monospace',
                                                fontSize: '0.8rem',
                                                px: 3,
                                                py: 1,
                                                borderRadius: '8px',
                                                boxShadow: '0 0 15px rgba(0, 255, 65, 0.25)',
                                                '&:hover': { background: '#39FF14', boxShadow: '0 0 20px rgba(0, 255, 65, 0.45)' },
                                                '&:disabled': { background: 'rgba(0, 255, 65, 0.25)', color: 'rgba(0, 0, 0, 0.5)' },
                                            }}
                                        >
                                            {saving ? 'Saving...' : 'Save Changes'}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outlined"
                                            disableRipple
                                            onClick={handleCancelEdit}
                                            disabled={saving}
                                            startIcon={<CloseIcon />}
                                            sx={{
                                                color: 'rgba(255, 255, 255, 0.7)',
                                                borderColor: 'rgba(255, 255, 255, 0.2)',
                                                borderRadius: '8px',
                                                fontFamily: 'Geist Mono, monospace',
                                                fontSize: '0.8rem',
                                                px: 2.5,
                                                '&:hover': {
                                                    borderColor: 'rgba(255, 255, 255, 0.5)',
                                                    background: 'rgba(255, 255, 255, 0.05)',
                                                },
                                            }}
                                        >
                                            Cancel
                                        </Button>
                                    </Stack>
                                </>
                            )}
                        </Box>
                    </CardContent>
                </Card>
            )}
        </Box>
    );
};

export default ManageResume;

