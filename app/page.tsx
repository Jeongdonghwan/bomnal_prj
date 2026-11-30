import { HomeA, homeMetadata } from '../components/HomeA';

// 메인 본문은 components/HomeA.tsx (시안 B 는 HomeB.tsx, 비교 페이지 /sian/)
export const metadata = homeMetadata;

export default function Home() {
  return <HomeA />;
}
