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

## Validating a request

In an OstroJS app, pass the input and a field-to-rules map to
`Validator.validate()`. Separate rules with `|` and put arguments after `:`.
Use `required` when a missing or blank value should fail validation.

| Field | Rule | What it checks |
| --- | --- | --- |
| `username` | `required` | The value is present and contains more than whitespace. |
| `email` | `email` | The address matches the email format. |
| `username` | `min:3`, `max:20` | A string has 3–20 characters, inclusive. For arrays these limits count items. With the `numeric` rule they bound the value. |
| `email` | `confirmed` | The value matches the separate `email_confirmation` field. |
| `profile.city` | `required` | Dot notation checks `city` inside the `profile` object. |

### A custom rule and controller errors

Register custom rules once when the application boots. This example defines
`unique` against a small set of taken usernames. The package does not register
a database-backed `unique` rule. For stored usernames, enforce uniqueness in the
database as well.

```ts
import type { HttpContext } from '@ostro/contracts/router';
import Validator from '@ostro/support/facades/validator';
import ValidationException from '@ostro/validation/validationException';

const taken = new Set(['sam']);
Validator.extend(
    'unique',
    (value: string) => !taken.has(value),
    'The :attribute is already taken.'
);

export default class SignupController {
    async check({ request, response }: HttpContext) {
        const input = request.all();
        // Treat a null profile like an empty object when checking profile.city.
        const data = { ...input, profile: input.profile ?? {} };
        try {
            await Validator.validate(data, {
                username: 'required|string|min:3|max:20|unique',
                email: 'required|email|confirmed',
                'profile.city': 'required|string',
            }, {
                'unique.username': 'Choose another username.',
                'required.profile.city': 'Enter your city.',
            });
        } catch (error) {
            if (!(error instanceof ValidationException)) throw error;
            return response.json({ errors: error.getErrors() }, error.status);
        }
        return response.json({ valid: true });
    }
}
```

The third argument overrides messages by `rule.field`, including dotted field
names. A successful check resolves to `true`. On failure, the controller returns
HTTP 422 with an array of messages for each invalid field. Here is the response
for `username: "sam"` with a valid, confirmed email and an empty `profile`.

```json
{
    "errors": {
        "username": ["Choose another username."],
        "profile.city": ["Enter your city."]
    }
}
```

[javascript-image]: https://img.shields.io/badge/JS-javascript-green
[javascript-url]:  "javascript"

[nodejs-image]: https://img.shields.io/badge/node-%3E%3D%2012.0.0-green
[npm-url]: https://npmjs.org/package/@ostro/validation "npm"

[license-image]: https://img.shields.io/github/license/ostrojs/validation
[license-url]: LICENSE.md "license"