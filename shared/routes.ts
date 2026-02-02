import { z } from 'zod';
import { insertProgressSchema, implementationSteps, userProgress, migrationUploads } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  steps: {
    list: {
      method: 'GET' as const,
      path: '/api/steps',
      responses: {
        200: z.array(z.custom<typeof implementationSteps.$inferSelect>()),
      },
    },
  },
  progress: {
    list: {
      method: 'GET' as const,
      path: '/api/progress',
      responses: {
        200: z.array(z.custom<typeof userProgress.$inferSelect & { step: typeof implementationSteps.$inferSelect }>()),
      },
    },
    update: {
      method: 'POST' as const,
      path: '/api/progress',
      input: z.object({
        stepId: z.number(),
        status: z.enum(['pending', 'in_progress', 'completed', 'skipped']),
        notes: z.string().optional(),
      }),
      responses: {
        200: z.custom<typeof userProgress.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  uploads: {
    list: {
      method: 'GET' as const,
      path: '/api/uploads',
      responses: {
        200: z.array(z.custom<typeof migrationUploads.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/uploads',
      // Input is FormData, handled separately, but we can define the response
      responses: {
        201: z.custom<typeof migrationUploads.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
