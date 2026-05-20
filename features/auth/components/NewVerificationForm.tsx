'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

import { Loading } from '@/shared/ui/Loading';

import { useVerificationMutation } from '../hooks';
import { AuthWrapper } from './AuthWrapper';

export function NewVerificationForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const { verification } = useVerificationMutation();

  useEffect(() => {
    verification(token);
  }, [token]);

  return (
    <AuthWrapper heading="Email confirmation">
      <div>
        <Loading />
      </div>
    </AuthWrapper>
  );
}
