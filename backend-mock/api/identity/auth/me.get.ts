import { defineEventHandler, H3Event } from 'h3';
import { authRequestHandler } from '~/utils/auth-request';
import { useResponseSuccess } from '~/utils/response';

const handler = (event: H3Event) => {
  const authUser = event.context.user;

  return useResponseSuccess({
    appUserId: authUser?.id ?? 0,
    appUserName: authUser?.userName ?? 'GUEST',
    rtAccessLevelIds: authUser?.rtAccessLevelIds ?? [0],
  });
};

export default defineEventHandler({ onRequest: [authRequestHandler], handler });
