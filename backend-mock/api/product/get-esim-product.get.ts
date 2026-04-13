import { defineEventHandler, type H3Event } from 'h3';
import { MOCK_ESIM_PRODUCT } from '~/data/product/esim-product';
import { useResponseSuccess } from '~/utils/response';

const handler = async (_event: H3Event) => {
  return useResponseSuccess(MOCK_ESIM_PRODUCT);
};

export default defineEventHandler({ handler });
