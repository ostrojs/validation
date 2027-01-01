<div align="center">
  <h1>OstroJS Framework</h1>
  
</div>
<br />

<div align="center">
  <h3>OstroJS Validation</h3>
  <p>Validation Module for OstroJS</p>
</div>

<br />

<div align="center">

![][javascript-image] [![license-image]][license-url] [![nodejs-image]][npm-url]

</div>

<div align="center">
  <h3>
    <a href="https://ostrojs.com">
      Website
    </a>
   
  </h3>
</div>

 
[javascript-image]: https://img.shields.io/badge/JS-javascript-green
[javascript-url]:  "javascript"

[nodejs-image]: https://img.shields.io/badge/node-%3E%3D%2012.0.0-green
[npm-url]: https://npmjs.org/package/@ostro/validation "npm"

[license-image]: https://img.shields.io/github/license/ostrojs/validation
[license-url]: LICENSE.md "license"
## Installation

```bash
npm install @ostro/validation
```

## Quick start

Create the manager with the application container, then validate an object against a
schema of attributes and rules. Rules are written as pipe-separated strings, the same
way as in Laravel's validator.

```ts
import ValidationManager from '@ostro/validation'

const validation = new ValidationManager(app)

const schema = {
  email: 'required|email',
  password: 'required|min:8|confirmed',
  age: 'numeric|between:18,120',
}

const validator = await validation.make(
  {
    email: 'ada@example.com',
    password: 'secret12',
    password_confirmation: 'secret12',
    age: 30,
  },
  schema
)

if (await validator.fails()) {
  validator.errors().first('email') // string | false
  validator.errors().getErrors() // { email: ['...'] }
}
```

`ValidationManager.validate()` is a shorthand: the returned promise resolves to `true`
when validation passes and rejects with the `ValidationException` when it fails.

```ts
try {
  await validation.validate(inputs, schema)
} catch (error) {
  // error is a ValidationException: status 422, getErrors() holds one array per attribute
}
```

### Error messages inside a controller

The failed validator returns a `ValidationException`. It has `status` (422),
`getMessage()` ("Given data was invalid"), `getErrors()` (a map of attribute to messages),
`first(attribute)` and `has(attribute)`.

```ts
import ValidationManager from '@ostro/validation'

export default class UserController {
  constructor(private app: any) {}

  public async store({ request, response }: any) {
    const validation = new ValidationManager(this.app)
    const schema = {
      email: 'required|email',
      password: 'required|min:8|confirmed',
    }

    try {
      await validation.validate(request.all(), schema)
    } catch (error: any) {
      return response.status(error.status).json({
        message: error.getMessage(),
        errors: error.getErrors(),
      })
    }

    // ...create the user
  }
}
```

`request.all()` and `response.status().json()` are whatever your controller's HTTP layer
provides; replace them with your framework's own request and response objects.

## Built-in validation rules

Rules that take parameters use `name:parameter` or `name:first,second`; several rules can
be joined with `|`, or given as an array (`['required', 'min:8']`).

| Rule | Parameters | What it accepts |
| --- | --- | --- |
| `required` | none | A value that is not `null`, `undefined` or blank. |
| `required_if` | `field,value` | Required when `field` equals `value`. |
| `required_unless` | `field,value` | Required unless `field` equals `value`. |
| `required_with` | `field` | Required when `field` has a value. |
| `required_with_all` | `field1,field2` | Required when every named field has a value. |
| `required_without` | `field` | Required when `field` is empty. |
| `required_without_all` | `field1,field2` | Required when every named field is empty. |
| `present` | none | The key must be present (its value may be empty). |
| `sometimes` | none | Run the other rules only when the key is present. |
| `accepted` | none | `'on'`, `'yes'`, `1`, `'1'` or `true`. |
| `boolean` | none | `true`, `false`, `0`, `1`, `'0'`, `'1'`, `'true'` or `'false'`. |
| `string` | none | A string. |
| `numeric` | none | A number or a string that `Number()` reads as a number. |
| `integer` | none | An integer value or a string that `parseInt` reads back the same. |
| `digits` | `n` | A numeric value with exactly `n` digits. |
| `min` | `n` | A value whose size is at least `n` (characters for strings, items for arrays, value for numbers). |
| `max` | `n` | A value whose size is at most `n`. |
| `between` | `min,max` | A value whose size is between `min` and `max` inclusive. |
| `size` | `n` | A value whose size equals `n`. |
| `email` | none | An email address. |
| `url` | none | An `http` or `https` URL. |
| `alpha` | none | Letters only (`a-z`, `A-Z`). |
| `alpha_dash` | none | Letters, digits, `_` and `-`. |
| `alpha_num` | none | Letters and digits. |
| `same` | `field` | Equal to another field. |
| `different` | `field` | Not equal to another field. |
| `confirmed` | none | Equal to the `field_confirmation` key, for example `password` compared with `password_confirmation`. |
| `in` | `a,b,c` | One of the listed values (or an array whose items are all listed). |
| `not_in` | `a,b,c` | None of the listed values. |
| `regex` | `/pattern/flags` | A string that matches the regular expression. |
| `date` | none | A date string or timestamp that parses as a valid calendar date. |
| `after` | `field` | A date later than the date in `field`. |
| `after_or_equal` | `field` | A date the same as or later than `field`. |
| `before` | `field` | A date earlier than the date in `field`. |
| `before_or_equal` | `field` | A date the same as or earlier than `field`. |
| `hex` | none | A hexadecimal string. |
| `uuid` | none | An RFC 4122 UUID string, versions 1 to 5. |
| `file` | none | An `@ostro/contracts` `File` instance. |
| `mimes` | `ext1,ext2` | A file whose detected extension is listed (asynchronous). |
| `mimetypes` | `type1,type2` | A file whose MIME type is listed; `image/*` matches a whole type (asynchronous). |
| `json` | none | A plain object (not an array). |
| `json_string` | none | A string that `JSON.parse()` accepts. |
| `exists` | `table,column` | A value that exists in the database column (asynchronous, uses the default database connection). |
| `not_exists` | `table,column` | A value that is not in the database column (asynchronous). |

Rules other than `required*`, `present`, `sometimes` and `accepted` skip empty values
(`undefined`, `null`, `''`), so an optional field passes `min:8` when it is left out; combine
with `required` when the field must be filled.

This package does not ship a `unique` rule. The language files contain a `unique` message
for compatibility, but no validator reads it; use `exists:table,column` for a lookup, or
register a `unique` rule with `extend()` (see below).

### Nested fields and wildcards

Schema keys can be nested objects, and `*` matches every item of an array.

```ts
const schema = {
  user: {
    name: 'required|string',
    email: 'required|email',
  },
  'items.*.sku': 'required|alpha_dash',
  'items.*.qty': 'required|integer|min:1',
}

await validation.make(
  {
    user: { name: 'Ada', email: 'ada@example.com' },
    items: [{ sku: 'A-1', qty: 2 }, { sku: 'B-2', qty: 5 }],
  },
  schema
)
```

### Custom error messages and attribute names

Pass a message map as the third argument of `make()`. Keys are `rule` (applies to every
attribute) or `rule.attribute` (applies to one attribute), and the value can contain the
`:attribute` and rule parameter placeholders.

```ts
const validator = await validation.make(
  { email: '' },
  { email: 'required|email' },
  {
    'required': 'The :attribute field is required.',
    'email.email': 'The :attribute must be a valid address.',
  }
)
```

### Custom rules

Register a rule once with `ValidationManager.extend()`; the callback receives the value,
the rule parameters (after the first colon) and the attribute name. Return `true` to pass.
The optional third argument is the default error message; `:attribute` is replaced with the
attribute name and `:param` placeholders with the parameters.

```ts
import ValidationManager from '@ostro/validation'

ValidationManager.extend(
  'phone',
  (value: string) => /^\+?[0-9][0-9 ()-]{6,19}$/.test(String(value)),
  'The :attribute must be a phone number.'
)

const validator = await validation.make({ phone: 'call me' }, { phone: 'required|phone' })
await validator.fails() // true
validator.errors().first('phone') // 'The phone must be a phone number.'
```

Asynchronous rules use `ValidationManager.extendAsync()` and return a promise of boolean.
