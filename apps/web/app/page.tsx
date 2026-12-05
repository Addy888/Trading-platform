import type { Metadata } from 'next';
import { challengePlansApi } from '@/lib/challenge-plans-api';
import LandingPage from '@/components/landing-v2/public-landing';

export const metadata: Metadata = {
  title: 'ASSETS FUNDED | Trading Challenges',
  description: 'Compare trading challenge fees, account sizes and evaluation rules from ASSETS FUNDED.',
};

export const dynamic = 'force-dynamic';

export default async function Home() {
  const catalog = await challengePlansApi.getAllPublic().catch(() => null);
  return <LandingPage catalog={catalog} />;
}
