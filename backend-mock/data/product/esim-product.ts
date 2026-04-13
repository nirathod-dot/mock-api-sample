export interface EsimProduct {
  id: number;
  legacyID: number;
  code: string;
  name: string;
  brandID: number;
  carrierID: number;
  status: number;
  min: number;
  max: number;
  amount: number | null;
  defaultAmount: number;
  activationFlag: unknown | null;
  carrierProductCode: string;
}

export const MOCK_ESIM_PRODUCT: EsimProduct = {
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
