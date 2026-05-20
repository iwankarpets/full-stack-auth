import { z } from 'zod';

export const RegisterSchema = z
  .object({
    name: z.string().min(1, {
      message: 'Enter a name',
    }),
    email: z.string().email({
      message: 'Incorrect email',
    }),
    password: z.string().min(6, {
      message: 'The password is at least 6 characters long',
    }),
    passwordRepeat: z.string().min(6, {
      message: 'The confirmation password is at least 6 characters long',
    }),
  })
  .refine((data) => data.password === data.passwordRepeat, {
    message: "Passwords doesn't match",
    path: ['passwordRepeat'],
  });

export type TypeRegisterSchema = z.infer<typeof RegisterSchema>;
