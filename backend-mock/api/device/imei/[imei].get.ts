import { defineEventHandler, send, type H3Event } from 'h3';
import { z } from 'zod';
import { checkImeiCompatibility } from '~/data/device/imei-compatibility-repository';
import { authRequestHandler } from '~/utils/auth-request';
import { useBadRequestResponse, useValidationExceptionResponse } from '~/utils/response';

const ParamsSchema = z.object({
  imei: z
    .string({ required_error: 'IMEI is required' })
    .trim()
    .regex(/^\d{15}$/, 'IMEI must be exactly 15 digits'),
});

const handler = async (event: H3Event) => {
  const parsed = ParamsSchema.safeParse(event.context.params);
  if (!parsed.success) {
    const errors = parsed.error.errors.map((e) => e.message);
    return send(event, JSON.stringify(useValidationExceptionResponse(event, errors)));
  }

  const { imei } = parsed.data;

  const result = checkImeiCompatibility(imei);
  if (!result.success) {
    return useBadRequestResponse(event, undefined, result.error?.message);
  }

  return result.data;
};

export default defineEventHandler({
  onRequest: [authRequestHandler],
  handler,
});
