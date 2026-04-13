import { getRequestURL } from 'h3';
import { MOCK_SETTINGS } from '../config/mock-config';

export default defineEventHandler(async (event) => {
  const pathname = getRequestURL(event).pathname;

  if (
    MOCK_SETTINGS.ENABLE_DELAY &&
    !MOCK_SETTINGS.EXCLUDED_DELAYED_PATHS.some((path) => pathname.startsWith(path))
  ) {
    const delay = Math.max(
      MOCK_SETTINGS.DELAY_MIN_MS,
      Math.floor(Math.random() * MOCK_SETTINGS.DELAY_MAX_MS),
    );
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
});
