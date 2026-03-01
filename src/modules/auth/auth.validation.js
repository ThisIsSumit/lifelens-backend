const { z } = require('zod');

const signupSchema = z.object({
  body: z.object({
    fullName: z.string().min(2),
    email: z.string().email(),
    phone: z.string().optional(),
    password: z.string().min(8),
    role: z.enum(['user', 'responder']).optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

const refreshSchema = z.object({
  body: z.object({ refreshToken: z.string().min(20) }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

module.exports = { signupSchema, loginSchema, refreshSchema };
