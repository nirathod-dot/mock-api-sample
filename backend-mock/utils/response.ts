import { faker } from '@faker-js/faker';
import { EventHandlerRequest, H3Event, setResponseStatus } from 'h3';

type ApiResponse<T, M = unknown> = {
  data: null | T;
  meta: M | null;
};

type ExceptionResponse = {
  type: string;
  title: string;
  status: number;
  code: string;
  correlationId: string;
  detail: string;
  instance: string;
  errors?: null | string | string[];
};

function useResponse<T = unknown, M = unknown>(data: null | T, meta?: M): ApiResponse<T, M> {
  return { data, meta: meta ?? null };
}

function useResponseSuccess<T = unknown, M = unknown>(data: T, meta?: M): ApiResponse<T, M> {
  return useResponse(data, meta);
}

function useResponseError(
  event: H3Event<EventHandlerRequest>,
  errors: ExceptionResponse['errors'],
  options?: {
    status?: number;
    title?: string;
    detail?: string;
    errorCode?: string;
    message?: string;
  },
): ExceptionResponse {
  const status = options?.status ?? 500;
  const method = event.method || 'GET';
  const path = event.path || event.node.req.url || '';

  setResponseStatus(event, status);

  const response: ExceptionResponse = {
    type: 'about:blank',
    title: options?.title ?? '',
    status,
    detail: options?.detail ?? options?.message ?? 'Error',
    instance: `${method} ${path}`,
    code: options?.errorCode ?? `${status}`,
    correlationId: faker.string.uuid(),
  };

  if (status === 422) {
    response.errors = errors;
  }

  return response;
}

function useBadRequestResponse(
  event: H3Event,
  errors?: ExceptionResponse['errors'],
  detail?: string,
) {
  return useResponseError(event, errors, { status: 400, title: 'Bad Request', detail });
}

function useUnauthorizedResponse(
  event: H3Event,
  errors?: ExceptionResponse['errors'],
  detail?: string,
) {
  return useResponseError(event, errors, { status: 401, title: 'Unauthorized', detail });
}

function useNotFoundResponse(
  event: H3Event,
  errors?: ExceptionResponse['errors'],
  detail?: string,
) {
  return useResponseError(event, errors, { status: 404, title: 'Not Found', detail });
}

function useValidationExceptionResponse(
  event: H3Event,
  errors: ExceptionResponse['errors'],
  detail = 'Validation Failed.',
) {
  return useResponseError(event, errors, {
    status: 422,
    title: 'Validation Exception',
    detail,
    errorCode: 'validation-error',
  });
}

export {
  useBadRequestResponse,
  useNotFoundResponse,
  useResponseError,
  useResponseSuccess,
  useUnauthorizedResponse,
  useValidationExceptionResponse,
};
