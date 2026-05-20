import Link from 'next/link';

import { buttonVariants } from '@/shared/ui';

export default function Home() {
  return (
    <div className="spase-y-5 text-center">
      <h1 className="text-4xl font-bold">Home Page</h1>
      <Link href="/auth/login" className={buttonVariants()}>
        Log in to your account
      </Link>
    </div>
  );
}
