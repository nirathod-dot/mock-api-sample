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

export interface ProductPlan {
  id: number;
  name: string;
  rtProductCode: string;
  carrierProductCode: string;
  amount: number;
  min: number;
  max: number;
  data: string | null;
  autoPay: null;
  talk: string | null;
  text: string | null;
  international: string | null;
  activationServiceDays: string | null;
  ftcDisclaimer: string | null;
  abbreviatedDescription: string[] | null;
  fullDescription: string[] | null;
  fee: null;
}
