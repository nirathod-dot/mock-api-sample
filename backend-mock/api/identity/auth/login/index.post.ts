import { defineEventHandler, H3Event } from 'h3';
import { z } from 'zod';
import { MOCK_USERS, MOCK_USERS_EXTENDED } from '~/data/user';
import { useResponseSuccess, useUnauthorizedResponse } from '~/utils/response';
import { generateAccessToken, generateRefreshToken } from '~/utils/token';
import { validateBody } from '~/utils/validate';

const LoginRequest = z.object({
  userNameOrEmail: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
  storeTerminalId: z.string().nullable().optional(),
});

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
}

const MOCK_PASSWORD = 'Miami123';

const handler = async (event: H3Event) => {
  const { userNameOrEmail, password, storeTerminalId } = event.context.data;

  // Match by uniqueName (username) or email
  const userExtended = MOCK_USERS_EXTENDED.find(
    (u) => u.uniqueName === userNameOrEmail || u.email === userNameOrEmail,
  );
  const user = MOCK_USERS.find(
    (u) => u.id === userExtended?.id && password === MOCK_PASSWORD,
  );

  if (!user) {
    return useUnauthorizedResponse(
      event,
      undefined,
      'Login failed. Invalid username or password.',
    );
  }

  const accessToken = generateAccessToken({ ...user, ...userExtended, storeTerminalId });
  const refreshToken = generateRefreshToken();

  const responsePayload: LoginResponse = { accessToken, refreshToken };

  return useResponseSuccess(responsePayload);
};

export default defineEventHandler({
  onRequest: [validateBody(LoginRequest)],
  handler,
});
