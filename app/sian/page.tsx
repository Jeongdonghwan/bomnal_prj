import type { Metadata } from 'next';
import { HeroA, HeroB } from '../../components/Hero';

// 히어로 시안 비교용 임시 페이지 — 검색에 나오지 않게 하고(사이트맵에도 없음), 시안이 정해지면 지운다.
export const metadata: Metadata = { title: '히어로 시안 A·B', robots: { index: false, follow: false } };

export default function Sian() {
  return (
    <main>
      <HeroA h={false} />
      <h1 className="sian-bar">위: 시안 A — 화면 가득 사진 위에 제목 / 아래: 시안 B — 밝은 바탕 + 큰 명조 제목 + 사진 두 장</h1>
      <HeroB h={false} />
    </main>
  );
}
