const queryRepository = require('../repositories/queryRepository');
const emailUtil = require('../utils/email');
const { sendWebhookPayload } = require('../utils/logger');
const xss = require('xss');

class QueryService {
    async submitQuery(body) {
        const { name, email, message, subject } = body;
        const resolvedSubject = subject?.trim() || 'Enquiry Mail';
        const query = await queryRepository.create({
            name: xss(name.trim()),
            email: xss(email.trim()),
            message: xss(message.trim()),
            subject: xss(resolvedSubject),
            deliveryStatus: 'PENDING',
        });

        // Dispatch notification email with delivery status tracking & fallback webhook
        emailUtil.sendInquiryNotification({
            name: query.name,
            email: query.email,
            subject: query.subject,
            message: query.message,
        }).then(async () => {
            await queryRepository.updateById(query._id, {
                deliveryStatus: 'SENT',
                deliveryError: null,
            });
        }).catch(async (e) => {
            console.error('[Email] Inquiry notification failed:', e.message);
            await queryRepository.updateById(query._id, {
                deliveryStatus: 'FAILED',
                deliveryError: e.message || 'SMTP delivery failure',
            });
            // Secondary notification channel: forward to webhook logger so lead is never lost
            sendWebhookPayload({
                severity: 'WARN',
                component: 'inquiry-lead-service',
                message: `[LEAD BACKUP] Inquiry from ${query.name} (${query.email}): "${query.subject}". SMTP Error: ${e.message}`,
            }).catch(() => {});
        });

        return query;
    }

    async getAll(queryParams = {}) {
        const page = parseInt(queryParams.page, 10) || 1;
        const limit = parseInt(queryParams.limit, 10) || 20;
        const skip = (page - 1) * limit;

        const [queries, total] = await Promise.all([
            queryRepository.find({}, { sort: { createdAt: -1 }, skip, limit }),
            queryRepository.count(),
        ]);

        return {
            success: true,
            data: queries,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        };
    }

    async updateQuery(id, body) {
        const { read, replied } = body;
        const updateData = {};
        if (read !== undefined) updateData.read = Boolean(read);
        if (replied !== undefined) updateData.replied = Boolean(replied);

        const query = await queryRepository.updateById(id, updateData);
        if (!query) {
            throw new Error('Query not found');
        }
        return query;
    }

    async deleteQuery(id) {
        const query = await queryRepository.deleteById(id);
        if (!query) {
            throw new Error('Query not found');
        }
        return { success: true, message: 'Message deleted successfully' };
    }

    async retryEmail(id) {
        const query = await queryRepository.findById(id);
        if (!query) {
            throw new Error('Query not found');
        }

        try {
            await emailUtil.sendInquiryNotification({
                name: query.name,
                email: query.email,
                subject: query.subject,
                message: query.message,
            });
            return await queryRepository.updateById(id, {
                deliveryStatus: 'SENT',
                deliveryError: null,
            });
        } catch (e) {
            console.error('[Email] Retry failed:', e.message);
            return await queryRepository.updateById(id, {
                deliveryStatus: 'FAILED',
                deliveryError: e.message || 'SMTP delivery failure on retry',
            });
        }
    }
}

module.exports = new QueryService();
