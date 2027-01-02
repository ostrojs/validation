import { describe, test, expect } from "@jest/globals";
import ValidationManager from '../src/validationManager';

const manager = new ValidationManager({});
const passes = async (value: any) => !(await (await manager.make({ payload: value }, { payload: 'json' })).fails());

describe('json rule', () => {
    test.each([
        '{}',
        '{"a":1,"b":[true,null,"ok"]}',
        '[1,2,3]',
        '"hello"',
        '42',
        'true',
        'false',
        'null',
    ])('accepts valid JSON %s', async (value) => {
        expect(await passes(value)).toBe(true);
    });

    test.each([
        '{invalid}',
        "{'a':1}",
        '[1,2,]',
        'plain text',
        'undefined',
        '{',
    ])('rejects invalid JSON string %j', async (value) => {
        expect(await passes(value)).toBe(false);
    });

    test.each([123, { a: 1 }, [1, 2], true])('rejects non-string %j', async (value) => {
        expect(await passes(value)).toBe(false);
    });

    test('skips empty values unless the field is also required', async () => {
        expect(await passes('')).toBe(true);
        expect(await passes('   ')).toBe(true);
        expect(await passes(null)).toBe(true);
        const validator = await manager.make({ payload: '   ' }, { payload: 'required|json' });
        expect(await validator.fails()).toBe(true);
    });

    test('reports the default message', async () => {
        const validator = await manager.make({ payload: '{bad' }, { payload: 'json' });
        await validator.fails();
        expect(validator.errors().first('payload')).toBe('The payload must be a valid JSON string.');
    });
});
