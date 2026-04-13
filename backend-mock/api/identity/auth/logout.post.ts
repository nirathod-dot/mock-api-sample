import { defineEventHandler, H3Event } from 'h3';
import { authRequestHandler } from '~/utils/auth-request';
import { useBadRequestResponse, useResponseSuccess } from '~/utils/response';
import { revokeAccessToken } from '~/utils/token';

const handler = async (event: H3Event) => {
  const accessToken = event.context.token;
  const success = revokeAccessToken(accessToken);

  if (!success) {
    return useBadRequestResponse(event, undefined, 'Invalid or expired access token.');
  }

  return useResponseSuccess(null, { message: 'Logged out successfully' });
};

export default defineEventHandler({ onRequest: [authRequestHandler], handler });
