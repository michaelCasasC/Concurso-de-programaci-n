import { HttpError } from '../utils/http-error.js';

export function validate(schema, source = 'body') {
  return (request, _response, next) => {
    const result = schema.safeParse(request[source]);
    if (!result.success) {
      const details = result.error.issues
        .map((issue) => `${issue.path.join('.') || source}: ${issue.message}`)
        .join('; ');
      return next(new HttpError(400, `Datos inválidos: ${details}`));
    }
    request.validated ??= {};
    request.validated[source] = result.data;
    return next();
  };
}
