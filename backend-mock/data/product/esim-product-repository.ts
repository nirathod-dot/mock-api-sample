import type { EsimProduct } from '~/types/product';

const ESIM_PRODUCT: EsimProduct = {
  id: 12179,
  legacyID: 12204,
  code: '203174',
  name: 'AT&T eSIM',
  brandID: 53,
  carrierID: 110,
  status: 3,
  min: 2.25,
  max: 2.25,
  amount: null,
  defaultAmount: 2.25,
  activationFlag: null,
  carrierProductCode: '',
};

export function getEsimProduct(): {
  success: boolean;
  data?: EsimProduct;
  error?: { message: string };
} {
  return { success: true, data: ESIM_PRODUCT };
}
