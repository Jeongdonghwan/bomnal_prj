import type { Metadata } from 'next';
import Link from 'next/link';
import { breadcrumbJsonLd } from '../../lib/jsonld';
import { BLOG, PLACE, BRAND, BUSINESS, CONTACT, UPDATED, shareMeta, tel } from '../../lib/site';
import { Actions, JsonLd, PhotoTop, pickPhoto } from '../../components/Common';

const TITLE = `${BRAND} 소개 | 수원 영통 커튼·블라인드 매장`;
const DESC = `${BRAND}은 수원 영통에 매장을 둔 커튼·블라인드 맞춤 제작 업체입니다. 무료 방문 실측·견적, 수원·동탄 시공.`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/about/' },
  ...shareMeta('home', `${BRAND} 소개`, { title: TITLE, description: DESC, url: '/about/' }),
};

// 근거: source/FACTS.md — 네이버 플레이스·블로그에 업체가 적은 내용만
export default function About() {
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '소개', path: '/about/' }])} />
      <PhotoTop photo={pickPhoto('about')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>소개</span></nav>
        <h1 className="page-title">{BRAND} 소개</h1>
        <p className="page-lead">수원 영통 매장에서 수원·동탄으로 샘플을 들고 방문해, 창을 재고 커튼과 블라인드를 맞춰 드립니다.</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap prose">
          <h2>하는 일</h2>
          <p className="prose-p">맞춤 커튼(암막·쉬폰·차르르·이중·형상기억·전동)과 블라인드(콤비·우드·알루미늄·롤스크린·유니슬랫·트리플쉐이드)를 창 치수에 맞춰 제작하고 설치합니다. 아파트뿐 아니라 사무실·상가·공공기관 창도 블로그에 시공 후기가 있습니다.</p>
          <h2>진행 방식</h2>
          <p className="prose-p">네이버 플레이스에 적어 둔 대로, 매장에서 상담한 뒤에도 설치할 집에서 다시 실측합니다. 실측과 견적, 시공은 무료이고 전화로 예약하시면 샘플을 가지고 방문합니다. 블로그에는 공장 직영으로 제작하고 실측·제작·시공·사후 관리를 외주 없이 직접 한다고 적었습니다.</p>
          <h2>매장과 연락처</h2>
          <p className="prose-p">상호는 {BUSINESS.name}입니다. 주소는 경기 수원시 {BUSINESS.streetAddress}이고 주차할 수 있습니다.</p>
          <p className="prose-p">전화 <a href={tel}>{CONTACT.phone}</a> · {CONTACT.hours}. 결제는 간편결제와 카드형 지역화폐를 쓸 수 있습니다.</p>
          <p className="prose-p"><a href={BLOG} target="_blank" rel="noopener noreferrer">네이버 블로그 시공 후기</a> · <a href={PLACE} target="_blank" rel="noopener noreferrer">네이버 플레이스</a> · <Link href="/cases/" prefetch={false}>시공 사례</Link> · <Link href="/qna/" prefetch={false}>자주 묻는 질문</Link></p>
          <h2>이 사이트의 정보</h2>
          <p className="prose-p">지역·단지 안내에 적은 준공 연도와 세대 수는 K-apt 공동주택관리정보시스템 단지 기본정보(2026.10.26)와 행정안전부 주민등록 세대 통계(2026.09.30)에서 가져왔습니다. 가격은 창 크기와 원단에 따라 달라 사이트에 적지 않았고, 실측 뒤에 안내합니다.</p>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
          <Actions blog />
        </div>
      </section>
    </main>
  );
}
