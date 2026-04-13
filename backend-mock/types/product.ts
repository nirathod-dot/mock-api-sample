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
