import { Metadata } from 'next';

import { LoginForm } from '@/features/auth/components/LoginForm';

export const metadata: Metadata = {
  title: 'Log in to your account ',
};

export default function LoginPage() {
  return <LoginForm />;
}
