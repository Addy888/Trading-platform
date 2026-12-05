'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Redirect /manager/login to shared /login page
 * Managers should log in through the same login page as Users and Admins
 */
export default function ManagerLoginPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to shared login page
    router.push('/login');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-surface">
      <div className="text-center">
        <p className="text-muted">Redirecting to login page...</p>
      </div>
    </div>
  );
}
