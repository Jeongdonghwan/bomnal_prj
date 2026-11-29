// 공통 UI — 이모지 없이 선 아이콘, 각진 버튼. 사진은 모두 업체 블로그(tear4545) 시공 사진(data/cases.json).
import Link from 'next/link';
import { BRAND, CONTACT, BUSINESS, BLOG, PLACE, UPDATED, tel } from '../lib/site';
import { CASES, Case } from '../lib/data';

export const JsonLd = ({ data }: { data: object | object[] }) => (
  <>{(Array.isArray(data) ? data : [data]).map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '\\u003c') }} />)}</>
);

export const Svg = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export const IconPhone = () => <Svg d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />;
export const IconArrow = () => <Svg d="M5 12h14M13 6l6 6-6 6" size={16} />;
export const IconPin = () => <Svg d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />;
export const IconDoc = () => <Svg d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5" size={17} />;

// 버튼 두 개: 전화 예약(주 행동) · 네이버 플레이스(보조)
export const HeroCta = () => (
  <div className="hero-cta">
    <a className="hc-call" href={tel}><span className="hc-ico"><IconPhone /></span><span><small>방문 실측 예약</small><b>{CONTACT.phone}</b></span></a>
    <a className="hc-sms" href={PLACE} target="_blank" rel="noopener noreferrer"><span className="hc-ico"><IconPin /></span><b>네이버 플레이스</b></a>
  </div>
);

// 본문 버튼 묶음 — 전화 슬랩 + 보조 텍스트 링크
export const Actions = ({ blog = false, children }: { blog?: boolean; children?: React.ReactNode }) => (
  <div className="actions">
    <HeroCta />
    {children}
    {blog && <a className="btn-text" href={BLOG} target="_blank" rel="noopener noreferrer"><IconDoc /><span>블로그 시공 후기 보기</span></a>}
  </div>
);

export const CaseImg = ({ id, className, lazy = true }: { id: string; className?: string; lazy?: boolean }) => {
  const k = CASES.find((x) => x.id === id);
  if (!k) return null;
  return <img src={`/img/${id}.webp`} className={className} alt={`${BRAND} 시공 사진 - ${k.where} ${k.space}`} width={k.w} height={k.h} loading={lazy ? 'lazy' : undefined} />;
};
// 태그로 사진 고르기 (tags = 상품 묶음 키 또는 'top')
export const casesByTag = (tag: string, n = 99): Case[] => CASES.filter((c) => c.tags.includes(tag)).slice(0, n);

// 페이지 최상단 사진 — 'top' 태그 사진 가운데 슬러그 해시로. 상품 묶음(tag)이 맞는 사진이 있으면 그 안에서
export const pickPhoto = (seed: string, tag?: string) => {
  const tops = casesByTag('top');
  const fit = tag ? tops.filter((c) => c.tags.includes(tag)) : [];
  const pool = fit.length ? fit : tops.length ? tops : CASES;
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return pool.length ? pool[h % pool.length].id : '';
};
export const PhotoTop = ({ photo, children, className = '' }: { photo: string; children: React.ReactNode; className?: string }) => (
  <section className={`ptop ${className}`}>
    <div className="ptop-bg"><CaseImg id={photo} lazy={false} /></div>
    <div className="wrap ptop-in">{children}</div>
  </section>
);

export const SectionHead = ({ no, title, sub }: { no?: string; title: string; sub?: string }) => (
  <header className="sh sh-left" data-reveal>
    {no && <span className="sh-no">{no}</span>}
    <h2>{title}</h2>
    {sub && <p>{sub}</p>}
  </header>
);

// 로고: 창틀 위에서 내려오는 커튼 주름 선
export const LogoMark = () => (
  <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true" className="logo-img">
    <rect width="40" height="40" fill="#26332d" />
    <path d="M17 10c0 8-3 12-3 20h12c0-8-3-12-3-20z" fill="#b5533c" />
    <path d="M8 10h24" stroke="#fff" strokeWidth="2.2" strokeLinecap="square" />
    <path d="M12 10v20M17 10c0 8-3 12-3 20M23 10c0 8 3 12 3 20M28 10v20" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const NAV = [['/service/', '상품 안내'], ['/cases/', '시공 사례'], ['/qna/', 'Q&A'], ['/area/', '지역·단지']] as const;

export const Header = () => (
  <header className="site-header">
    <div className="wrap header-inner">
      <Link href="/" className="logo" aria-label={`${BRAND} 홈`} prefetch={false}>
        <LogoMark />
        <span className="logo-text"><b>{BRAND}</b><small>수원·동탄 커튼 · 블라인드 맞춤 제작</small></span>
      </Link>
      <nav className="nav" aria-label="주 메뉴">
        {NAV.map(([h, t]) => <Link key={h} href={h} className="hide-m" prefetch={false}>{t}</Link>)}
        <a href={tel} className="nav-call" aria-label={`전화 ${CONTACT.phone}`}><IconPhone /><span>{CONTACT.phone}</span></a>
      </nav>
    </div>
    <nav className="wrap nav-m" aria-label="모바일 메뉴">
      {NAV.map(([h, t]) => <Link key={h} href={h} prefetch={false}>{t}</Link>)}
    </nav>
  </header>
);

export const Footer = () => (
  <footer className="site-footer">
    <div className="wrap foot-grid">
      <div>
        <strong className="foot-brand">{BRAND}</strong>
        <p>맞춤 커튼 · 암막커튼 · 쉬폰·차르르커튼 · 이중커튼 · 전동커튼 · 콤비·우드·알루미늄 블라인드 · 롤스크린<br />수원(영통·권선·장안·팔달) · 화성 동탄</p>
        <p><Link href="/about/" prefetch={false}>소개</Link> · <Link href="/service/" prefetch={false}>상품 안내</Link> · <Link href="/qna/" prefetch={false}>자주 묻는 질문</Link> · <Link href="/area/" prefetch={false}>지역·단지 안내</Link> · <Link href="/cases/" prefetch={false}>시공 사례</Link> · <Link href="/blog/" prefetch={false}>블로그</Link> · <a href="/rss.xml">RSS</a></p>
        <p><a href={BLOG} target="_blank" rel="noopener noreferrer">네이버 블로그</a> · <a href={PLACE} target="_blank" rel="noopener noreferrer">네이버 플레이스</a></p>
      </div>
      <ul className="foot-info">
        <li><span>상호</span>{BUSINESS.name}</li>
        <li><span>주소</span>경기 수원시 {BUSINESS.streetAddress}</li>
        <li><span>전화</span><a href={tel}>{CONTACT.phone}</a></li>
        <li><span>상담</span>{CONTACT.hours}</li>
      </ul>
    </div>
    <div className="wrap foot-bottom">© {new Date().getFullYear()} {BRAND} · 최종 수정 <time dateTime={UPDATED}>{UPDATED}</time> · 상담 때 받은 주소·연락처는 방문과 견적 안내에만 씁니다.</div>
  </footer>
);

// 하단 고정 바 — 맨 위와 같은 두 버튼
export const StickyBar = () => (
  <div className="sticky-bar"><HeroCta /></div>
);
