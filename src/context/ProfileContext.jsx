import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { userApi } from '../services/api';
import useCacheSubscription from '../hooks/useCacheSubscription';

const defaultProfile = {
    name: 'Abhijeet Rawat',
    email: 'abhijeetrawat45@gmail.com',
    mobileNumber: '+916386206026',
    resumeURL: 'https://docs.google.com/document/d/1azXMe6AKB34DnnR3ogXqRry5aSpHL5IUCqf5qV7FqgA/edit?usp=sharing',
    githubURL: 'https://github.com/Abhijith45',
    linkedInURL: 'https://www.linkedin.com/in/abhijeetrawat45',
    leetCodeURL: 'https://leetcode.com/u/abhijeetrawat45',
    HackerRankURL: 'https://www.hackerrank.com/profile/abhijeetrawat45',
};

const ProfileContext = createContext({
    profile: defaultProfile,
    loading: false,
    refreshProfile: () => Promise.resolve(),
    updateProfile: () => Promise.resolve(),
});

export const ProfileProvider = ({ children }) => {
    const [profile, setProfile] = useState(defaultProfile);
    const [loading, setLoading] = useState(true);

    const fetchProfile = useCallback(async () => {
        try {
            setLoading(true);
            const res = await userApi.getProfile();
            if (res.data?.data) {
                setProfile((prev) => ({
                    ...prev,
                    ...res.data.data,
                }));
            }
        } catch (err) {
            console.warn('Using default profile data:', err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    // Subscribe to cache invalidation / purge events for profile
    useCacheSubscription('profile', fetchProfile);

    const updateProfile = useCallback(async (updateData) => {
        const res = await userApi.updateProfile(updateData);
        if (res.data?.success && res.data?.data) {
            setProfile((prev) => ({
                ...prev,
                ...res.data.data,
            }));
        }
        return res.data;
    }, []);

    const contextValue = React.useMemo(
        () => ({
            profile,
            loading,
            refreshProfile: fetchProfile,
            updateProfile,
        }),
        [profile, loading, fetchProfile, updateProfile]
    );

    return (
        <ProfileContext.Provider value={contextValue}>
            {children}
        </ProfileContext.Provider>
    );
};

export const useProfile = () => useContext(ProfileContext);
