import { defineEventHandler, getHeader, H3Event, send } from 'h3';
import { MOCK_USERS } from '~/data/user';
import { useUnauthorizedResponse } from '~/utils/response';
import { verifyAccessToken } from '~/utils/token';

export const authRequestHandler = defineEventHandler((event: H3Event) => {
  const authHeader = getHeader(event, 'Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    const error = useUnauthorizedResponse(
      event,
      undefined,
      'Authorization token is missing or invalid.',
    );
    return send(event, JSON.stringify(error));
  }

  const token = authHeader.split(' ')[1];
  const decodedToken = verifyAccessToken(token);

  if (!decodedToken) {
    const error = useUnauthorizedResponse(event, undefined, 'Invalid or expired token.');
    return send(event, JSON.stringify(error));
  }

  const userId = decodedToken['rt-user-id'];
  const user = MOCK_USERS.find((u) => u.id === Number.parseInt(userId!, 10));

  if (!user) {
    const error = useUnauthorizedResponse(event, undefined, 'User not found.');
    return send(event, JSON.stringify(error));
  }

  Object.assign(event.context, { user, token, decodedToken });
});
