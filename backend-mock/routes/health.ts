export default defineEventHandler(() => ({
  status: 'ok',
  service: 'backend-mock',
  time: new Date().toISOString(),
  uptimeSeconds: process.uptime(),
}));
