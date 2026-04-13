import { defineEventHandler, getQuery, getRouterParams, type H3Event } from 'h3';
import { z } from 'zod';
import { getProductPlans } from '~/data/product/product-plans-repository';
import { authRequestHandler } from '~/utils/auth-request';
import { useValidationExceptionResponse } from '~/utils/response';

const ParamsSchema = z.object({
  imei: z.string().min(1, 'IMEI is required'),
  carrierId: z.string().min(1, 'Carrier ID is required'),
});

const QuerySchema = z.object({
  lang: z.string().optional().default('en'),
});

const handler = async (event: H3Event) => {
  const params = ParamsSchema.safeParse(getRouterParams(event));
  if (!params.success) {
    const errors = params.error.issues.map((e) => e.message);
    return useValidationExceptionResponse(event, errors);
  }

  const query = QuerySchema.safeParse(getQuery(event));
  if (!query.success) {
    const errors = query.error.issues.map((e) => e.message);
    return useValidationExceptionResponse(event, errors);
  }

  const { imei, carrierId } = params.data;
  const { lang } = query.data;

  return getProductPlans(imei, carrierId, lang);
};

export default defineEventHandler({
  onRequest: [authRequestHandler],
  handler,
});
