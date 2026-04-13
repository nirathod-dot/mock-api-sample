import { defineEventHandler, type H3Event } from 'h3';
import { z } from 'zod';
import { createAccount } from '~/data/account/create-account-repository';
import { authRequestHandler } from '~/utils/auth-request';
import { useBadRequestResponse } from '~/utils/response';
import { validateBody } from '~/utils/validate';

const PortInfoSchema = z.object({
  portPhoneNumber: z.string().optional().default(''),
  accountPin: z.string().optional().default(''),
  accountNumber: z.string().optional().default(''),
  providerName: z.string().optional().default(''),
  portZipCode: z.string().optional().default(''),
});

const DeviceInfoSchema = z.object({
  imei: z.string().regex(/^\d{15}$/, 'IMEI must be exactly 15 digits'),
  sim: z.string().min(1, 'SIM is required'),
  isPort: z.boolean(),
  portInfo: PortInfoSchema,
  isEsim: z.boolean(),
});

const AddressSchema = z.object({
  addressLine: z.string().min(1, 'Address line is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  zipCode: z.string().min(1, 'Zip code is required'),
  country: z.string().min(1, 'Country is required'),
});

const CustomerInfoSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().min(1, 'Phone is required'),
  email: z.string().email('Invalid email address'),
  address: AddressSchema,
});

const CreateAccountRequestSchema = z.object({
  planCode: z.string().min(1, 'Plan code is required'),
  deviceInfo: DeviceInfoSchema,
  customerInfo: CustomerInfoSchema,
});

const handler = async (event: H3Event) => {
  const body = event.context.data;

  const result = createAccount(body);

  if (!result.success) {
    return useBadRequestResponse(event, undefined, result.error?.message);
  }

  return result.data;
};

export default defineEventHandler({
  onRequest: [authRequestHandler, validateBody(CreateAccountRequestSchema)],
  handler,
});
