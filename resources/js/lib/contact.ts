export type ContactTopic = 'general' | 'suggestion' | 'correction' | 'other';

export type ContactFormData = {
    name: string;
    email: string;
    type: ContactTopic;
    message: string;
    consent: boolean;
    website: string;
};

export type ContactFieldErrors = Partial<Record<'name' | 'email' | 'type' | 'message' | 'consent', string>>;

export const CONTACT_RULES = {
    nameMax: 100,
    emailMax: 150,
    messageMin: 10,
    messageMax: 5000,
} as const;

export function parseContactTopic(value: string | null): ContactTopic {
    return value === 'correction' || value === 'suggestion' || value === 'other' ? value : 'general';
}

export function topicHelper(topic: ContactTopic): string | null {
    return topic === 'correction'
        ? 'Include the article title or link and the sentence that needs correcting.'
        : null;
}

export function validateContactField(field: keyof ContactFormData, value: ContactFormData[keyof ContactFormData]): string | undefined {
    if (field === 'name') {
        const name = typeof value === 'string' ? value.trim() : '';
        if (!name) return 'Enter your name.';
        if (name.length > CONTACT_RULES.nameMax) return `Use ${CONTACT_RULES.nameMax} characters or fewer.`;
    }
    if (field === 'email') {
        const email = typeof value === 'string' ? value.trim() : '';
        if (!email) return 'Enter your email.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > CONTACT_RULES.emailMax) {
            return 'Enter a valid email address.';
        }
    }
    if (field === 'message') {
        const message = typeof value === 'string' ? value : '';
        const length = message.trim().length;
        if (!length) return 'Enter a message.';
        if (length < CONTACT_RULES.messageMin) return `Enter at least ${CONTACT_RULES.messageMin} characters.`;
        if (length > CONTACT_RULES.messageMax) return `Use ${CONTACT_RULES.messageMax} characters or fewer.`;
    }
    if (field === 'consent' && value !== true) return 'Agree to the privacy notice before sending.';
    return undefined;
}
