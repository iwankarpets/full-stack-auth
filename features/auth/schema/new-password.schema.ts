import { z } from 'zod';

export const NewPasswordSchema = z.object({
  password: z.string().min(6, {
    message: 'The password is at least 6 characters long',
  }),
});

export type TypeNewPasswordSchema = z.infer<typeof NewPasswordSchema>;
