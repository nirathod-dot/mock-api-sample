# Mock API Guide

A reference document for replicating the `backend-mock` architecture in another project.

---

## Tech Stack

| Package | Role |
|---|---|
| `nitropack` | Server framework — file-based routing, handles HTTP |
| `h3` | HTTP toolkit used under the hood by Nitro |
| `zod` | Request body / query param validation schemas |
| `@faker-js/faker` | Generating realistic fake data |
| `jsonwebtoken` | Mocking JWT auth flows |

---

## Project Setup

### `package.json`

```json
{
  "name": "@your-project/backend-mock",
  "scripts": {
    "build": "nitro build",
    "start": "nitro dev"
  },
  "dependencies": {
    "@faker-js/faker": "^9.x",
    "jsonwebtoken": "^9.x",
    "nitropack": "^2.x",
    "zod": "^3.x"
  },
  "devDependencies": {
    "h3": "^1.x"
  }
}
```

### `nitro.config.ts`

```ts
import errorHandler from './error-handler';

export default defineNitroConfig({
  devErrorHandler: errorHandler,
  routeRules: {
    '/api/**': {
      cors: true,
      headers: {
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Allow-Methods': 'GET,HEAD,PUT,PATCH,POST,DELETE',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Expose-Headers': '*',
      },
    },
  },
});
```

### `config/mock-config.ts`

```ts
export const MOCK_SETTINGS = {
  ENABLE_DELAY: true,        // Simulate network latency
  DELAY_MIN_MS: 100,
  DELAY_MAX_MS: 1000,
  EXCLUDED_DELAYED_PATHS: [
    '/api/identity/auth/login',
  ],
};
```

---

## Folder Structure

```
backend-mock/
├── api/                        # Route handlers (file = URL + HTTP method)
│   └── domain/
│       └── resource/
│           ├── index.get.ts    # GET  /api/domain/resource
│           ├── index.post.ts   # POST /api/domain/resource
│           ├── [id].get.ts     # GET  /api/domain/resource/:id
│           ├── [id].put.ts     # PUT  /api/domain/resource/:id
│           └── [id].delete.ts  # DELETE /api/domain/resource/:id
├── data/                       # All mock data and business logic
│   ├── my-entity.ts            # Simple seed arrays (static data)
│   └── my-process/             # Complex stateful flows
│       ├── common/
│       │   └── types.ts        # All TypeScript types for this domain
│       ├── constants/
│       │   ├── index.ts        # Enums, activity names, status values
│       │   ├── config.ts       # Tuneable values (timeouts, limits)
│       │   ├── reason-codes.ts # Error/reason code strings
│       │   └── seeds/          # Seed data for selection options
│       │       ├── plan-seeds.ts
│       │       └── addon-seeds.ts
│       ├── store/
│       │   └── my-process-stores.ts  # In-memory Map<id, State>
│       ├── repository/
│       │   └── my-activity-repository.ts  # Pure business logic (no HTTP)
│       ├── service/
│       │   ├── start-process-service.ts   # Creates & persists initial state
│       │   ├── execute-activity-service.ts # Orchestrator — routes to correct handler
│       │   └── my-activity-service.ts     # Per-activity handlers
│       ├── mapper/
│       │   └── state-mapper.ts   # Internal state → API response shape
│       └── validation/
│           └── my-request.ts     # Zod schemas per request
├── utils/
│   ├── response.ts             # useResponseSuccess, useNotFoundResponse, etc.
│   ├── validate.ts             # validateBody(), validateQuery() middleware
│   └── auth-request.ts         # JWT auth middleware
├── config/
│   └── mock-config.ts
└── nitro.config.ts
```

---

## File-Based Routing

Nitro maps filenames directly to URLs. The suffix determines the HTTP method.

| File path | HTTP method | URL |
|---|---|---|
| `api/orders/index.get.ts` | GET | `/api/orders` |
| `api/orders/index.post.ts` | POST | `/api/orders` |
| `api/orders/[id].get.ts` | GET | `/api/orders/:id` |
| `api/orders/[id].put.ts` | PUT | `/api/orders/:id` |
| `api/orders/[id].delete.ts` | DELETE | `/api/orders/:id` |
| `api/orders/[id]/items/index.get.ts` | GET | `/api/orders/:id/items` |

> `[id]` becomes `event.context.params.id` in the handler.

---

## The Layers (Simple CRUD)

### 1. Data Seeds — `data/product.ts`

A plain exported array. This is the in-memory "database". Mutations to this array
(push, splice) persist for the lifetime of the dev server process.

```ts
import { faker } from '@faker-js/faker';

export const MOCK_PRODUCTS = [
  { id: 1, name: 'SIM Card', price: 9.99, stock: 100 },
  { id: 2, name: 'Phone Case', price: 19.99, stock: 50 },
];

// Or use faker for generated data:
export const MOCK_PRODUCTS = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  name: faker.commerce.productName(),
  price: Number(faker.commerce.price()),
  stock: faker.number.int({ min: 0, max: 200 }),
}));
```

### 2. API Handler — `api/inventory/products/index.get.ts`

```ts
import { defineEventHandler, H3Event } from 'h3';
import { MOCK_PRODUCTS } from '~/data/product';
import { useResponseSuccess } from '~/utils/response';

const handler = async (event: H3Event) => {
  return useResponseSuccess({ products: MOCK_PRODUCTS });
};

export default defineEventHandler({ handler });
```

### 3. Handler with URL param — `api/inventory/products/[id].get.ts`

```ts
import { defineEventHandler, H3Event } from 'h3';
import { MOCK_PRODUCTS } from '~/data/product';
import { useNotFoundResponse, useResponseSuccess } from '~/utils/response';

const handler = async (event: H3Event) => {
  const { id } = event.context.params;
  const product = MOCK_PRODUCTS.find((p) => p.id === Number(id));

  if (!product) {
    return useNotFoundResponse(event, 'Product not found');
  }

  return useResponseSuccess({ product });
};

export default defineEventHandler({ handler });
```

### 4. POST with body validation + auth — `api/inventory/products/index.post.ts`

```ts
import { faker } from '@faker-js/faker';
import { defineEventHandler, H3Event } from 'h3';
import { z } from 'zod';
import { MOCK_PRODUCTS } from '~/data/product';
import { authRequestHandler } from '~/utils/auth-request';
import { useResponseSuccess } from '~/utils/response';
import { validateBody } from '~/utils/validate';

// Step 1: Define request schema
const CreateProductRequest = z.object({
  name: z.string().min(1, 'Name is required'),
  price: z.number().positive('Price must be positive'),
  stock: z.number().int().nonnegative().optional(),
});

const handler = async (event: H3Event) => {
  // Step 2: Validated body is available at event.context.data
  const body = event.context.data;

  const newProduct = {
    id: faker.number.int({ min: 1000, max: 9999 }),
    stock: 0,
    ...body,
  };

  // Step 3: Mutate the in-memory array
  MOCK_PRODUCTS.push(newProduct);

  return useResponseSuccess({ productId: newProduct.id });
};

export default defineEventHandler({
  // Middleware runs before handler, in order
  onRequest: [authRequestHandler, validateBody(CreateProductRequest)],
  handler,
});
```

---

## Utility Layer

### `utils/response.ts` — Response Helpers

```ts
// Success: { data: T, meta: null }
useResponseSuccess(data, meta?)

// Errors — these set the HTTP status on the event automatically
useNotFoundResponse(event, errors?, detail?, errorCode?)        // 404
useBadRequestResponse(event, errors?, detail?, errorCode?)     // 400
useUnauthorizedResponse(event, errors?, detail?, errorCode?)   // 401
useForbiddenResponse(event, errors?, detail?, errorCode?)      // 403
useValidationExceptionResponse(event, errors, detail?)         // 422
useProblemDetails(event, errors, { status, title, detail })    // custom status
```

**Response shapes:**

```json
// Success
{ "data": { "products": [...] }, "meta": null }

// Error
{
  "type": "about:blank",
  "title": "Not Found",
  "status": 404,
  "code": "404",
  "correlationId": "uuid-here",
  "detail": "Product not found",
  "instance": "GET /api/inventory/products/999"
}
```

### `utils/validate.ts` — Request Validation Middleware

```ts
// For POST/PUT — reads and validates request body
validateBody(ZodSchema)
// Result goes to: event.context.data

// For GET with query params — validates query string
validateQuery(ZodSchema)
// Result goes to: event.context.data
```

### `utils/auth-request.ts` — Auth Middleware

Verifies the `Authorization: Bearer <token>` header. On success, sets:
- `event.context.user` — the authenticated user object
- `event.context.token` — raw token string
- `event.context.decodedToken` — parsed JWT payload

---

## Event Context Map

| Property | Set by | Contains |
|---|---|---|
| `event.context.params` | Nitro (file routing) | URL params, e.g. `{ id: '42' }` |
| `event.context.data` | `validateBody` / `validateQuery` | Validated + typed request payload |
| `event.context.user` | `authRequestHandler` | Authenticated user record |
| `event.context.token` | `authRequestHandler` | Raw Bearer token string |
| `event.context.decodedToken` | `authRequestHandler` | Decoded JWT payload |

---

## The Layers (Complex Stateful Process)

For multi-step flows (wizard-style APIs where each step mutates shared process state),
the project uses a 5-layer architecture inside `data/my-process/`.

```
api handler  →  service (orchestrator)  →  repository (business logic)
                                       →  store (in-memory state)
                                       →  mapper (state → API shape)
```

### Layer 1: Types — `common/types.ts`

Define all TypeScript interfaces here. Three key type groups:

```ts
// 1. The internal state (rich, has all fields needed for logic)
export interface MyProcessState {
  processId: string;
  currentActivity: ActivityName | null;
  activityStatus: 'pending' | 'in-progress' | 'completed' | 'waiting-for-action';
  requiresAction: boolean;
  availableActions: string[];
  completedActivities: ActivityName[];
  createdAt: Date;
  updatedAt: Date;
  // ...all business data fields
}

// 2. The API response shape (what the frontend receives — may differ from internal state)
export interface MyProcessApiState {
  processId: string;
  currentActivity: ActivityName | null;
  // ...only the fields the API exposes
}

// 3. Service response wrapper (used between service → API handler)
export interface ServiceResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    status: number;
    code: string;
    detail: string;
  };
}
```

### Layer 2: Store — `store/my-process-stores.ts`

An in-memory `Map` keyed by process ID. Provides typed get/set/delete functions.

```ts
import type { MyProcessState } from '../common/types';

const processStore = new Map<string, MyProcessState>();

export function getProcessState(processId: string): MyProcessState | undefined {
  return processStore.get(processId);
}

export function setProcessState(state: MyProcessState): void {
  state.updatedAt = new Date();
  processStore.set(state.processId, state);
}

export function deleteProcessState(processId: string): boolean {
  return processStore.delete(processId);
}

export function hasProcessState(processId: string): boolean {
  return processStore.has(processId);
}

// Optional: cleanup expired processes
export function cleanupExpiredProcesses(timeoutMs: number): number {
  const now = Date.now();
  let count = 0;
  for (const [id, state] of processStore.entries()) {
    if (now - state.createdAt.getTime() > timeoutMs) {
      processStore.delete(id);
      count++;
    }
  }
  return count;
}
```

### Layer 3: Repository — `repository/my-activity-repository.ts`

Pure business logic. No HTTP. Receives state, mutates it, returns updated state.

```ts
import type { MyProcessState } from '../common/types';

export class MyActivityRepository {
  executeConfirm(state: MyProcessState): MyProcessState {
    // mutate state fields
    state.activityStatus = 'completed';
    state.currentActivity = 'next-activity';
    state.completedActivities.push('my-activity');
    state.requiresAction = false;
    state.availableActions = ['confirm'];
    return state;
  }

  executeGoBack(state: MyProcessState): MyProcessState {
    // rewind state
    state.currentActivity = 'previous-activity';
    state.activityStatus = 'pending';
    state.completedActivities = state.completedActivities.filter(
      (a) => a !== 'my-activity'
    );
    return state;
  }
}

export const myActivityRepository = new MyActivityRepository();
```

### Layer 4: Service — `service/execute-activity-service.ts`

The orchestrator. The API handler calls this with `(processId, activity, request)`.
The service:
1. Validates the process exists and is in the right state
2. Routes to the correct repository method based on `activity` + `request.action`
3. Persists updated state back to the store
4. Returns a `ServiceResponse`

```ts
import type { ServiceResponse, MyProcessApiState } from '../common/types';
import { getProcessState, setProcessState } from '../store/my-process-stores';
import { myActivityRepository } from '../repository/my-activity-repository';
import { mapStateToApiState } from '../mapper/state-mapper';

export function executeActivity(
  processId: string,
  activity: string,
  request: { action: string | null; inputData: Record<string, any> | null }
): ServiceResponse<MyProcessApiState> {
  // 1. Load state
  const state = getProcessState(processId);
  if (!state) {
    return {
      success: false,
      error: { status: 404, code: 'process-not-found', detail: 'Process not found.' },
    };
  }

  // 2. Guard: process must not be complete or canceled
  if (state.processCompleted || state.processCanceled) {
    return {
      success: false,
      error: { status: 400, code: 'process-ended', detail: 'Process has already ended.' },
    };
  }

  // 3. Route to the correct handler
  let updatedState = state;

  if (activity === 'my-activity') {
    if (request.action === 'confirm') {
      updatedState = myActivityRepository.executeConfirm(state);
    } else if (request.action === 'go-back') {
      updatedState = myActivityRepository.executeGoBack(state);
    } else {
      return {
        success: false,
        error: { status: 400, code: 'invalid-action', detail: `Unknown action: ${request.action}` },
      };
    }
  }
  // add more `else if (activity === '...')` blocks here

  // 4. Persist
  setProcessState(updatedState);

  // 5. Map to API shape and return
  return { success: true, data: mapStateToApiState(updatedState) };
}
```

### Layer 5: Mapper — `mapper/state-mapper.ts`

Converts the internal (rich) state to the API response shape.

```ts
import type { MyProcessState, MyProcessApiState } from '../common/types';

export function mapStateToApiState(state: MyProcessState): MyProcessApiState {
  return {
    processId: state.processId,
    currentActivity: state.currentActivity,
    activityStatus: state.activityStatus,
    completedActivities: state.completedActivities,
    requiresAction: state.requiresAction,
    availableActions: state.availableActions,
    // ...pick and reshape only what the API exposes
  };
}
```

### Wiring it all together — API handler

```ts
// api/sales/process/[processId]/activities/[activity].post.ts
import { defineEventHandler, H3Event } from 'h3';
import { z } from 'zod';
import { authRequestHandler } from '~/utils/auth-request';
import { useBadRequestResponse, useNotFoundResponse, useResponseSuccess } from '~/utils/response';
import { validateBody } from '~/utils/validate';
import { executeActivity } from '~/data/my-process/service/execute-activity-service';

const ExecuteActivityRequest = z.object({
  action: z.string().nullable(),
  inputData: z.record(z.any()).nullable(),
});

const handler = async (event: H3Event) => {
  const { processId, activity } = event.context.params;
  const body = event.context.data;

  const result = executeActivity(processId, activity, body);

  if (!result.success) {
    const { status, detail, code } = result.error!;
    if (status === 404) return useNotFoundResponse(event, detail);
    return useBadRequestResponse(event, code, detail);
  }

  return useResponseSuccess(result.data);
};

export default defineEventHandler({
  onRequest: [authRequestHandler, validateBody(ExecuteActivityRequest)],
  handler,
});
```

---

## Patterns Summary

### Simple CRUD
> Use for: static data, lookup tables, simple resources with no inter-request state.

```
data/my-entity.ts       ← seed array
api/.../index.get.ts    ← read handler
api/.../index.post.ts   ← create handler (mutates array, uses faker for new ID)
api/.../[id].put.ts     ← update handler
api/.../[id].delete.ts  ← delete handler
```

### Stateful Process (multi-step wizard)
> Use for: flows where each request builds on previous ones (order placement, activation, onboarding).

```
data/my-process/
  common/types.ts              ← all types
  constants/index.ts           ← activity names, enums, reason codes
  store/my-process-stores.ts   ← Map<processId, State>
  repository/                  ← pure business logic per activity
  service/
    start-process-service.ts   ← creates + persists initial state
    execute-activity-service.ts ← routes action to repository
  mapper/state-mapper.ts       ← internal state → API response
  validation/                  ← Zod schemas per request type
```

---

## Quick Reference

```ts
// Read URL param (/resource/:id)
const { id } = event.context.params;

// Read validated body (after validateBody middleware)
const body = event.context.data;

// Read authenticated user (after authRequestHandler)
const user = event.context.user;

// Success response
return useResponseSuccess({ myData: value });

// Error responses
return useNotFoundResponse(event, 'Thing not found');
return useBadRequestResponse(event, 'error-code', 'Human readable detail');
return useValidationExceptionResponse(event, ['Field X is required']);

// Generate fake data
faker.string.uuid()
faker.number.int({ min: 1000, max: 9999 })
faker.person.firstName()
faker.commerce.productName()
faker.date.recent()

// Chain middleware on a handler
export default defineEventHandler({
  onRequest: [authRequestHandler, validateBody(MySchema)],
  handler,
});
```
