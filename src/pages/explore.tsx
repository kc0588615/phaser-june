import dynamic from 'next/dynamic';

const ExploreScreen = dynamic(
  () => import('@/components/ExploreScreen').then(mod => mod.ExploreScreen),
  { ssr: false },
);

export default function ExplorePage() {
  return <ExploreScreen />;
}
