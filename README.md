# tsoa ValidateError Union Message Reproduction

This package is a minimal reproduction of a potential bug in tsoa where, for a union request body, the resulting `ValidateError.fields.requestBody.message` embeds request property *values* inside the message string JSON, instead of limiting values to the separate `value` fields.

## Endpoint

Body is a union:

```ts
type AddLinkRequestBody =
  | { link: string; }
  | { links: { link: string; }[] };
```

## Steps to Reproduce

1. Clone repro:

    ```
    git clone https://github.com/JasonGore/tsoa-repro-user-values.git
    ```

1. Install & start:

    ```bash
    yarn
    yarn start
    ```
    (The start script runs `tsoa spec-and-routes`, builds, and then launches the Express server.)

1. Install REST Client in VS Code

1. Open `request.http` and hit "Send Request". 

1. The returned `ValidateError` object includes user values in the `message` fields, like:

    ```
    "fields": {
      "body": {
        "message": "Could not match the union against any of the items. Issues: [{\"body.link\":{\"message\":\"'link' is required\"},\"body.asExternalLink\":{\"message\":\"'asExternalLink' is required\"},\"body.title\":{\"message\":\"'title' is required\"},\"body.location\":{\"message\":\"'location' is required\"},\"body.links\":{\"message\":\"\\\"links\\\" is an excess property and therefore is not allowed\",\"value\":\"links\"},\"body.linkLocation\":{\"message\":\"\\\"linkLocation\\\" is an excess property and therefore is not allowed\",\"value\":\"linkLocation\"}},{\"links.$0\":{\"message\":\"invalid object\",\"value\":\"PRIVATE USER CONTENT\"},\"body.linkLocation\":{\"message\":\"\\\"linkLocation\\\" is an excess property and therefore is not allowed\",\"value\":\"linkLocation\"}}]",
        "value": {
          "links": "PRIVATE USER CONTENT",
          "linkLocation": "PRIVATE USER CONTENT"
        }
      }
    }
    ```

Notice the serialized JSON inside `message` redundantly contains property `value` data (e.g. `"value": "PRIVATE USER CONTENT"`) rather than restricting values to the top-level `fields.requestBody.value`. Expectation: request values should appear only under a canonical `value` field, not embedded inside the error message text blob.

## Why This Matters

Downstream error handling must parse or scrub the message string to avoid accidentally leaking user-provided values when returning concise validation errors. Having values only in structured `value` fields would allow safer redaction / logging.

## Environment

* tsoa: 6.6.0
* express: 5.1.0
* Node.js: 22.18.0

## Next Steps / Suggested Fix

When constructing the union mismatch message, avoid embedding each sub-error's serialized `value` inside the aggregated `message` for `requestBody`. Instead, rely on the existing `fields[<key>].value` entries (or omit entirely) so handlers can choose how to surface or redact them.
