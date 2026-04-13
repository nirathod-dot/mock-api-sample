import { defineEventHandler, H3Event } from 'h3';
import { z } from 'zod';
import { MOCK_USERS_EXTENDED } from '~/data/user';
import { authRequestHandler } from '~/utils/auth-request';
import { useResponseSuccess, useUnauthorizedResponse } from '~/utils/response';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '~/utils/token';
import { validateBody } from '~/utils/validate';

const RefreshRequest = z.object({
  accessToken: z.string().min(1, 'Access token is required'),
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

const handler = async (event: H3Event) => {
  const { refreshToken } = event.context.data;
  const { user } = event.context;

  const isValid = verifyRefreshToken(refreshToken);
  if (!isValid) {
    return useUnauthorizedResponse(event, undefined, 'Invalid or expired refresh token.');
  }

  const userExtended = MOCK_USERS_EXTENDED.find((u) => u.id === user.id);
  const newAccessToken = generateAccessToken({ ...user, ...userExtended });
  const newRefreshToken = generateRefreshToken();

  return useResponseSuccess({ accessToken: newAccessToken, refreshToken: newRefreshToken });
};

export default defineEventHandler({
  onRequest: [authRequestHandler, validateBody(RefreshRequest)],
  handler,
});
