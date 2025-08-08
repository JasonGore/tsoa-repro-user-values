import express, { json, urlencoded } from 'express';
import { RegisterRoutes } from '../build/routes';
import { ValidateError } from '@tsoa/runtime';

export const app = express();

// Use body parser to read sent json payloads
app.use(
  urlencoded({
    extended: true
  })
);

app.use(json());

RegisterRoutes(app);

// Simple error handler to surface the ValidateError structure.
// This is intentionally verbose to show the bug in the console output.
app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err instanceof ValidateError) {
    // Log full object so we can copy what appears in fields.requestBody.message
    // The bug: err.fields.requestBody.message contains JSON with "value" data inlined inside message text.
    console.log('ValidateError (raw):', JSON.stringify(err, null, 2));

    return res.status(422).json({ message: 'Validation Failed', fields: err.fields });
  }
  return next(err);
});
