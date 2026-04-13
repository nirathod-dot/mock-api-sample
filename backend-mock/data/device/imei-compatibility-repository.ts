import type { ImeiCompatibilityResult } from '~/types/device';

const IMEI_REGEX = /^\d{15}$/;

export function checkImeiCompatibility(imei: string): {
  success: boolean;
  data?: ImeiCompatibilityResult;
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
    data: {
      isValidImei: true,
      isNetworkCompatible: true,
      message: 'DeviceInfo is compatible',
    },
  };
}
