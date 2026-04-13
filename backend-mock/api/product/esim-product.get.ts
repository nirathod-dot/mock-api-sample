import { defineEventHandler, type H3Event } from 'h3';
import { getEsimProduct } from '~/data/product/esim-product-repository';
import { authRequestHandler } from '~/utils/auth-request';
import { useResponseSuccess } from '~/utils/response';

const handler = async (_event: H3Event) => {
  const result = getEsimProduct();
  return useResponseSuccess(result.data);
};

export default defineEventHandler({
  onRequest: [authRequestHandler],
  handler,
});
