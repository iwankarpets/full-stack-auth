import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.string().email({
    message: 'Incorrect email',
  }),
  password: z.string().min(6, {
    message: 'The password is at least 6 characters long',
  }),
  code: z.optional(z.string()),
});

export type TypeLoginSchema = z.infer<typeof LoginSchema>;
