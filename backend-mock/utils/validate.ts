import { defineEventHandler, getQuery, H3Event, readBody, send } from 'h3';
import { z } from 'zod';
import { useValidationExceptionResponse } from './response';

function validateBody<T extends z.ZodTypeAny>(schema: T) {
  return defineEventHandler(async (event: H3Event) => {
    const body = await readBody(event);
    const result = schema.safeParse(body);

    if (!result.success) {
      const errors = result.error.issues.map((e) => e.message);
      return send(event, JSON.stringify(useValidationExceptionResponse(event, errors)));
    }

    event.context.data = result.data;
  });
}

function validateQuery<T extends z.ZodTypeAny>(schema: T) {
  return defineEventHandler((event: H3Event) => {
    const query = getQuery(event);
    const result = schema.safeParse(query);

    if (!result.success) {
      const errors = result.error.issues.map((e) => e.message);
      return send(event, JSON.stringify(useValidationExceptionResponse(event, errors)));
    }

    event.context.data = result.data;
  });
}

export { validateBody, validateQuery };
