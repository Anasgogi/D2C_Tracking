// Valid status values
const STATUSES = {
    SUBMITTED: 'SUBMITTED',
    UNDER_REVIEW: 'UNDER_REVIEW',
    SHORTLISTED: 'SHORTLISTED',
    ACCEPTED: 'ACCEPTED',
    REJECTED: 'REJECTED'
};

// Valid status transitions
const VALID_TRANSITIONS = {
    [STATUSES.SUBMITTED]: [STATUSES.UNDER_REVIEW],
    [STATUSES.UNDER_REVIEW]: [STATUSES.SHORTLISTED, STATUSES.REJECTED],
    [STATUSES.SHORTLISTED]: [STATUSES.ACCEPTED, STATUSES.REJECTED],
    [STATUSES.ACCEPTED]: [],
    [STATUSES.REJECTED]: []
};

const CATEGORIES = [
    'Skincare', 'Fashion', 'Food & Beverage', 'Health & Wellness',
    'Beauty', 'Electronics', 'Home & Living', 'Sports', 'Other'
];

module.exports = {
    STATUSES,
    VALID_TRANSITIONS,
    CATEGORIES,

    validateBrandData: (data) => {
        const errors = [];
        
        if (!data.brand_name || typeof data.brand_name !== 'string' || data.brand_name.trim() === '') {
            errors.push('brand_name is required');
        }
        
        if (!data.founder_name || typeof data.founder_name !== 'string' || data.founder_name.trim() === '') {
            errors.push('founder_name is required');
        }
        
        if (!data.category || typeof data.category !== 'string' || data.category.trim() === '') {
            errors.push('category is required');
        } else if (!CATEGORIES.includes(data.category)) {
            errors.push(`category must be one of: ${CATEGORIES.join(', ')}`);
        }
        
        if (data.monthly_revenue !== undefined) {
            if (typeof data.monthly_revenue !== 'number' || data.monthly_revenue < 0) {
                errors.push('monthly_revenue must be a number >= 0');
            }
        }
        
        if (data.website && typeof data.website !== 'string') {
            errors.push('website must be a string');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    },

    validateStatusTransition: (currentStatus, newStatus) => {
        const validTransitions = VALID_TRANSITIONS[currentStatus];
        
        if (!validTransitions) {
            return { valid: false, message: 'Invalid current status' };
        }
        
        if (!validTransitions.includes(newStatus)) {
            return { valid: false, message: 'Invalid status transition' };
        }
        
        return { valid: true };
    },

    validateNoteContent: (content) => {
        if (!content || typeof content !== 'string' || content.trim() === '') {
            return { valid: false, message: 'Note cannot be empty' };
        }
        return { valid: true };
    },

    validateStatus: (status) => {
        if (!status || !Object.values(STATUSES).includes(status)) {
            return { valid: false, message: `status must be one of: ${Object.values(STATUSES).join(', ')}` };
        }
        return { valid: true };
    }
};