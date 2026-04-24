const crypto = require('crypto');

function isValidDeviceId(id) {
    return typeof id === 'string' && id.length > 0 && id.length <= 255;
}

function isValidPhoneNumber(phone) {
    return typeof phone === 'string' && /^\+?[\d\s\-()]{1,20}$/.test(phone);
}

function isValidToken(token) {
    return typeof token === 'string' && token.length > 0 && token.length <= 500;
}

function isValidCode(code) {
    return typeof code === 'string' && /^\d{6}$/.test(code);
}

describe('Input Validation', () => {
    describe('isValidDeviceId', () => {
        test('should return true for valid device ID', () => {
            expect(isValidDeviceId('device-123')).toBe(true);
            expect(isValidDeviceId('a'.repeat(255))).toBe(true);
        });

        test('should return false for invalid device ID', () => {
            expect(isValidDeviceId('')).toBe(false);
            expect(isValidDeviceId(null)).toBe(false);
            expect(isValidDeviceId(undefined)).toBe(false);
            expect(isValidDeviceId('a'.repeat(256))).toBe(false);
        });
    });

    describe('isValidPhoneNumber', () => {
        test('should return true for valid phone numbers', () => {
            expect(isValidPhoneNumber('+1234567890')).toBe(true);
            expect(isValidPhoneNumber('123-456-7890')).toBe(true);
            expect(isValidPhoneNumber('(123) 456-7890')).toBe(true);
            expect(isValidPhoneNumber('1234567890')).toBe(true);
        });

        test('should return false for invalid phone numbers', () => {
            expect(isValidPhoneNumber('')).toBe(false);
            expect(isValidPhoneNumber('abc')).toBe(false);
            expect(isValidPhoneNumber('+'.repeat(25))).toBe(false);
        });
    });

    describe('isValidToken', () => {
        test('should return true for valid tokens', () => {
            expect(isValidToken('mobile_device_123')).toBe(true);
        });

        test('should return false for invalid tokens', () => {
            expect(isValidToken('')).toBe(false);
            expect(isValidToken(null)).toBe(false);
        });
    });

    describe('isValidCode', () => {
        test('should return true for valid 6-digit codes', () => {
            expect(isValidCode('123456')).toBe(true);
            expect(isValidCode('000000')).toBe(true);
            expect(isValidCode('999999')).toBe(true);
        });

        test('should return false for invalid codes', () => {
            expect(isValidCode('12345')).toBe(false);
            expect(isValidCode('1234567')).toBe(false);
            expect(isValidCode('abcdef')).toBe(false);
            expect(isValidCode('')).toBe(false);
        });
    });
});

describe('HMAC Signature', () => {
    test('should generate consistent HMAC signature', () => {
        const secret = crypto.randomBytes(32).toString('hex');
        const phoneNumber = '+1234567890';
        
        const sig1 = crypto.createHmac('sha256', secret).update(phoneNumber).digest('hex');
        const sig2 = crypto.createHmac('sha256', secret).update(phoneNumber).digest('hex');
        
        expect(sig1).toBe(sig2);
        expect(sig1).toHaveLength(64);
    });

    test('should generate different signatures for different phone numbers', () => {
        const secret = 'test-secret';
        
        const sig1 = crypto.createHmac('sha256', secret).update('+1111111111').digest('hex');
        const sig2 = crypto.createHmac('sha256', secret).update('+2222222222').digest('hex');
        
        expect(sig1).not.toBe(sig2);
    });
});

describe('Pairing Code Generation', () => {
    test('should generate 6-digit code', () => {
        for (let i = 0; i < 100; i++) {
            const code = Math.floor(100000 + Math.random() * 900000).toString();
            expect(code).toMatch(/^\d{6}$/);
            expect(parseInt(code)).toBeGreaterThanOrEqual(100000);
            expect(parseInt(code)).toBeLessThanOrEqual(999999);
        }
    });
});
