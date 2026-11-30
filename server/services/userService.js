const userRepository = require('../repositories/userRepository');
const serverCache = require('../utils/cacheManager');
const xss = require('xss');

const defaultUserProfile = {
    name: 'Abhijeet Rawat',
    email: 'abhijeetrawat45@gmail.com',
    mobileNumber: '+916386206026',
    resumeURL: 'https://docs.google.com/document/d/1azXMe6AKB34DnnR3ogXqRry5aSpHL5IUCqf5qV7FqgA/edit?usp=sharing',
    githubURL: 'https://github.com/Abhijith45',
    linkedInURL: 'https://www.linkedin.com/in/abhijeetrawat45',
    leetCodeURL: 'https://leetcode.com/u/abhijeetrawat45',
    HackerRankURL: 'https://www.hackerrank.com/profile/abhijeetrawat45',
};

const SAFE_URL_REGEX = /^https?:\/\/[^\s]+$/i;
const sanitizeUrl = (val, fieldName) => {
    if (!val || typeof val !== 'string') return '';
    const trimmed = val.trim();
    if (!trimmed) return '';
    if (!SAFE_URL_REGEX.test(trimmed)) {
        throw new Error(`${fieldName} must use http:// or https:// protocol`);
    }
    return trimmed;
};

class UserService {
    async getProfile() {
        const cacheKey = 'user:profile';
        const cached = serverCache.get(cacheKey);
        if (cached) {
            return { data: cached, fromCache: true };
        }

        const admin = await userRepository.findAdmin();
        if (!admin) {
            const payload = { success: true, data: defaultUserProfile };
            serverCache.set(cacheKey, payload);
            return { data: payload, fromCache: false };
        }

        const payload = {
            success: true,
            data: {
                id: admin._id,
                name: admin.name || defaultUserProfile.name,
                email: admin.email || defaultUserProfile.email,
                mobileNumber: admin.mobileNumber !== undefined ? admin.mobileNumber : defaultUserProfile.mobileNumber,
                resumeURL: admin.resumeURL !== undefined ? admin.resumeURL : defaultUserProfile.resumeURL,
                githubURL: admin.githubURL !== undefined ? admin.githubURL : defaultUserProfile.githubURL,
                linkedInURL: admin.linkedInURL !== undefined ? admin.linkedInURL : defaultUserProfile.linkedInURL,
                leetCodeURL: admin.leetCodeURL !== undefined ? admin.leetCodeURL : defaultUserProfile.leetCodeURL,
                HackerRankURL: admin.HackerRankURL !== undefined ? admin.HackerRankURL : defaultUserProfile.HackerRankURL,
            },
        };

        serverCache.set(cacheKey, payload);
        return { data: payload, fromCache: false };
    }

    async updateProfile(userId, body) {
        const {
            name,
            email,
            mobileNumber,
            resumeURL,
            githubURL,
            linkedInURL,
            leetCodeURL,
            HackerRankURL,
        } = body;

        const updateData = {};
        if (name !== undefined) updateData.name = xss(name.trim());
        if (email !== undefined) updateData.email = xss(email.trim().toLowerCase());
        if (mobileNumber !== undefined) updateData.mobileNumber = xss(mobileNumber.trim());
        if (resumeURL !== undefined) updateData.resumeURL = sanitizeUrl(resumeURL, 'resumeURL');
        if (githubURL !== undefined) updateData.githubURL = sanitizeUrl(githubURL, 'githubURL');
        if (linkedInURL !== undefined) updateData.linkedInURL = sanitizeUrl(linkedInURL, 'linkedInURL');
        if (leetCodeURL !== undefined) updateData.leetCodeURL = sanitizeUrl(leetCodeURL, 'leetCodeURL');
        if (HackerRankURL !== undefined) updateData.HackerRankURL = sanitizeUrl(HackerRankURL, 'HackerRankURL');

        const user = await userRepository.updateById(userId, updateData);
        if (!user) {
            throw new Error('User not found');
        }

        serverCache.clearPattern('user:profile');
        const newVersion = serverCache.incrementCacheVersion();

        return {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                mobileNumber: user.mobileNumber,
                resumeURL: user.resumeURL,
                githubURL: user.githubURL,
                linkedInURL: user.linkedInURL,
                leetCodeURL: user.leetCodeURL,
                HackerRankURL: user.HackerRankURL,
            },
            cacheVersion: newVersion,
        };
    }
}

module.exports = new UserService();
