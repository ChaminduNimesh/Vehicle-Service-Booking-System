import AppError from '../utils/AppError.js';

/**
 * validate({ body, query, params }) checks each part with a zod schema. The cleaned values are placed on
 * req.validated.{body,query,params}; controllers only ever read from there.
 */
export const validate = (schemas) => (req, res, next) => {
  req.validated = {};
  for (const key of ['params', 'query', 'body']) {
    if (!schemas[key]) continue;
    const result = schemas[key].safeParse(req[key] ?? {});
    if (!result.success) {
      const errors = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
      return next(new AppError(400, errors[0].message, errors));
    }
    req.validated[key] = result.data;
  }
  return next();
};