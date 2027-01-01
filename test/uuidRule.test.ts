import { describe, test, expect } from "@jest/globals";
import ValidationManager from '../src/validationManager';

const manager = new ValidationManager({});
const passes = async (value: any) => !(await (await manager.make({ id: value }, { id: 'uuid' })).fails());

describe('uuid rule', () => {
    test.each([
        '6ba7b810-9dad-11d1-80b4-00c04fd430c8', // v1
        '9073926b-929f-31c2-abc9-fad77ae3e8eb', // v3
        '550e8400-e29b-41d4-a716-446655440000', // v4
        '886313e1-3b8a-5372-9b90-0c9aee199e5d', // v5
        '550E8400-E29B-41D4-A716-446655440000', // upper case
    ])('accepts %s', async (value) => {
        expect(await passes(value)).toBe(true);
    });

    test.each([
        'not-a-uuid',
        '550e8400e29b41d4a716446655440000', // no dashes
        '550e8400-e29b-61d4-a716-446655440000', // version 6 is outside 1-5
        '550e8400-e29b-41d4-c716-446655440000', // invalid variant
        '550e8400-e29b-41d4-a716-44665544000', // too short
        ' 550e8400-e29b-41d4-a716-446655440000', // leading space
    ])('rejects malformed string %j', async (value) => {
        expect(await passes(value)).toBe(false);
    });

    test.each([123, {}, ['550e8400-e29b-41d4-a716-446655440000'], true])('rejects non-string %j', async (value) => {
        expect(await passes(value)).toBe(false);
    });

    test('skips empty values unless the field is also required', async () => {
        expect(await passes('')).toBe(true);
        expect(await passes(null)).toBe(true);
        const validator = await manager.make({ id: '' }, { id: 'required|uuid' });
        expect(await validator.fails()).toBe(true);
    });

    test('reports the default message', async () => {
        const validator = await manager.make({ id: 'nope' }, { id: 'uuid' });
        await validator.fails();
        expect(validator.errors().first('id')).toBe('The id must be a valid UUID.');
    });
});
