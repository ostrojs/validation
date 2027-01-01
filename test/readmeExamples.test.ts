import { describe, test, expect } from "@jest/globals";
import ValidationManager from '../src/validationManager';

const manager = new ValidationManager({});

describe('README examples', () => {
    test('quick start schema accepts valid input and reports each failure', async () => {
        const schema = {
            email: 'required|email',
            password: 'required|min:8|confirmed',
            age: 'numeric|between:18,120',
        };
        const good = await manager.make(
            { email: 'ada@example.com', password: 'secret12', password_confirmation: 'secret12', age: 30 },
            schema
        );
        expect(await good.fails()).toBe(false);

        const bad = await manager.make(
            { email: 'not-an-email', password: 'secret12', password_confirmation: 'other', age: 15 },
            schema
        );
        expect(await bad.fails()).toBe(true);
        expect(bad.errors().getErrors()).toEqual({
            email: ['The email must be a valid email address.'],
            password: ['The password confirmation does not match.'],
            age: ['The age must be between 18 and 120.'],
        });
    });

    test('validate() resolves true or rejects with the ValidationException', async () => {
        const schema = { email: 'required|email' };
        expect(await manager.validate({ email: 'ada@example.com' }, schema)).toBe(true);
        await expect(manager.validate({ email: '' }, schema)).rejects.toMatchObject({
            status: 422,
            message: 'Given data was invalid',
            errors: { email: ['The email field is required.'] },
        });
    });

    test('nested fields and wildcards validate every item', async () => {
        const schema = {
            user: { name: 'required|string', email: 'required|email' },
            'items.*.sku': 'required|alpha_dash',
            'items.*.qty': 'required|integer|min:1',
        };
        const good = await manager.make(
            { user: { name: 'Ada', email: 'ada@example.com' }, items: [{ sku: 'A-1', qty: 2 }, { sku: 'B-2', qty: 5 }] },
            schema
        );
        expect(await good.fails()).toBe(false);

        const bad = await manager.make(
            { user: { name: 'Ada', email: 'nope' }, items: [{ sku: 'A-1', qty: 2 }, { sku: 'B 2', qty: 0 }] },
            schema
        );
        expect(await bad.fails()).toBe(true);
        expect(bad.errors().getErrors()).toEqual({
            'user.email': ['The user.email must be a valid email address.'],
            'items.1.sku': ['The items.1.sku may only contain letters, numbers, dashes and underscores.'],
            'items.1.qty': ['The items.1.qty must be at least 1.'],
        });
    });

    test('custom messages apply by rule and by rule.attribute', async () => {
        const validator = await manager.make(
            { email: '', name: '' },
            { email: 'required|email', name: 'required' },
            {
                required: 'The :attribute field is required.',
                'email.email': 'The :attribute must be a valid address.',
            }
        );
        expect(await validator.fails()).toBe(true);
        expect(validator.errors().getErrors()).toEqual({
            email: ['The email field is required.'],
            name: ['The name field is required.'],
        });

        const invalidEmail = await manager.make(
            { email: 'nope' },
            { email: 'required|email' },
            { 'email.email': 'The :attribute must be a valid address.' }
        );
        expect(await invalidEmail.fails()).toBe(true);
        expect(invalidEmail.errors().first('email')).toBe('The email must be a valid address.');
    });

    test('extend() registers the documented phone rule', async () => {
        ValidationManager.extend(
            'phone',
            (value: string) => /^\+?[0-9][0-9 ()-]{6,19}$/.test(String(value)),
            'The :attribute must be a phone number.'
        );
        const good = await manager.make({ phone: '+44 20 7946 0958' }, { phone: 'required|phone' });
        expect(await good.fails()).toBe(false);

        const bad = await manager.make({ phone: 'call me' }, { phone: 'required|phone' });
        expect(await bad.fails()).toBe(true);
        expect(bad.errors().first('phone')).toBe('The phone must be a phone number.');
    });
});
