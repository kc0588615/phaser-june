import dynamic from 'next/dynamic';

// Plan 2026-12-25-cc-chapter-turtles: a chapter's review.
const OldReviewScreen = dynamic(
  () => import('@/components/chapter/OldReviewScreen').then(mod => mod.OldReviewScreen),
  { ssr: false },
);

export default function ReviewPage() {
  return <OldReviewScreen />;
}
