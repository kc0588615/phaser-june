import dynamic from 'next/dynamic';

// Plan 2026-12-25-cc-chapter-turtles: a chapter's review.
const ReviewScreen = dynamic(
  () => import('@/components/chapter/ReviewScreen').then(mod => mod.ReviewScreen),
  { ssr: false },
);

export default function ReviewPage() {
  return <ReviewScreen />;
}
