import type { Metadata } from 'next';
import { HomeA } from '../../components/HomeA';
import { HomeB } from '../../components/HomeB';

// 시안 비교용 임시 페이지 — 메인 전체를 A·B 두 벌로 그리고 화면 아래 버튼으로 통째로 바꿔 본다. 검색에 나오지 않게 하고(사이트맵에도 없음), 시안이 정해지면 지운다.
export const metadata: Metadata = { title: '메인 시안 A·B', robots: { index: false, follow: false } };

export default function Sian() {
  return (
    <div className="sian">
      <input className="sian-r" type="radio" name="sian" id="va" defaultChecked />
      <input className="sian-r" type="radio" name="sian" id="vb" />
      <div className="sian-sw" role="group" aria-label="시안 고르기">
        <h1>메인 시안</h1>
        <label htmlFor="va">시안 A</label>
        <label htmlFor="vb">시안 B</label>
      </div>
      <div className="sian-a"><HomeA h={false} /></div>
      <div className="sian-b"><HomeB h={false} /></div>
    </div>
  );
}
