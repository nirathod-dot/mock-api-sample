import { defineEventHandler, getRouterParam, type H3Event } from 'h3';
import { MOCK_DEVICE_IMEI_COMPATIBLE } from '~/data/device/imei/device-imei';
import { useBadRequestResponse, useResponseSuccess } from '~/utils/response';

const VALID_IMEI_REGEX = /^\d{15}$/;

const handler = async (event: H3Event) => {
  const imei = getRouterParam(event, 'imei');

  if (!imei || !VALID_IMEI_REGEX.test(imei)) {
    return useBadRequestResponse(event, undefined, 'Invalid IMEI format. Must be 15 digits.');
  }

  return useResponseSuccess(MOCK_DEVICE_IMEI_COMPATIBLE);
};

export default defineEventHandler({ handler });
