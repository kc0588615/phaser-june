import dynamic from 'next/dynamic';

const ReviewScreen = dynamic(
  () => import('@/components/chapter/ReviewScreen').then(mod => mod.ReviewScreen),
  { ssr: false },
);

export default function ReviewPage() {
  return <ReviewScreen />;
}
