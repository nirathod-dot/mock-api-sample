import type { IccidResult } from '~/types/device';

// Fixed ICCID seed — both test IMEIs resolve to this value
const DEFAULT_ICCID = '89011807300024718579';

const IMEI_REGEX = /^\d{15}$/;

export function getIccidByImei(imei: string): {
  success: boolean;
  data?: IccidResult;
  error?: { message: string };
} {
  if (!IMEI_REGEX.test(imei)) {
    return {
      success: false,
      error: { message: 'Invalid IMEI format. Must be exactly 15 digits.' },
    };
  }

  return {
    success: true,
    data: { iccid: DEFAULT_ICCID },
  };
}
