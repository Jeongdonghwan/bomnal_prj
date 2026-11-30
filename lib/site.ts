// 사이트 설정 — 연락처·도메인은 이 파일만 고치면 전 페이지에 반영된다.
// 근거: source/FACTS.md — 네이버 플레이스(1708258291), 네이버 블로그 tear4545 시공 후기.
// 확인 필요(SITE.md): 도메인, 상담 전화(사용자가 따로 알려 주기로 함 — 지금은 플레이스 안심번호), 동탄점 주소.

export const SITE_URL = process.env.SITE_URL || 'https://bomnalcurtain.example'; // TODO 도메인 받으면 교체(scripts/build_pages.py·data/drip.json 도 같이)
export const BRAND = '봄날애커튼';
export const SITE_NAME = `${BRAND} | 수원·동탄 커튼·블라인드 맞춤 제작`;

export const BLOG = 'https://blog.naver.com/tear4545';
export const PLACE = 'https://m.place.naver.com/place/1708258291/home';

export const CONTACT = {
  phone: '0507-1495-6612', // 네이버 플레이스 안심번호 — 사용자가 번호를 주면 교체
  hours: '전화 예약 후 방문 실측',
};

export const BUSINESS = {
  name: '봄날애 커튼 블라인드 수원 영통 직영점', // 플레이스 상호
  region: '경기도 수원시 영통구',
  locality: '수원시',
  streetAddress: '영통구 신원로 55 9층 909호', // 플레이스 도로명 주소
};
export const STORE = { short: '수원 영통', gu: '영통구', dong: '신동' }; // 플레이스 지번 주소: 영통구 신동

// 순차 오픈: 이 묶음 이하의 페이지만 빌드·사이트맵·내부링크에 포함된다 (data/drip.json: 오픈일부터 2일마다 한 묶음, 4묶음)
import drip from '../data/drip.json';
const kstToday = (process.env.BUILD_DATE || new Date(Date.now() + 9 * 3600e3).toISOString()).slice(0, 10);
export const OPEN_WAVE = Number(process.env.OPEN_WAVE) ||
  Math.max(1, Math.min(drip.maxWave, Math.floor((Date.parse(kstToday) - Date.parse(drip.launch)) / 864e5 / drip.everyDays) + 1));

export const UPDATED = '2026-11-30'; // 본문 개정일 — 본문·title·h1 을 바꾼 날 올린다(sitemap lastmod·화면 '최종 수정'·dateModified 가 여기서 나온다)
export const MERGE_VARIANTS = true;

export const tel = `tel:${CONTACT.phone.replace(/[^0-9]/g, '')}`;
export const absUrl = (path: string) => `${SITE_URL}${path}`;

// title: `{키워드} {h1 수식어} | {상호}` — 40자를 넘으면 상호를 빼고, 그래도 넘으면 수식어도 뺀다(composer-patterns §5-3)
export const kwTitle = (kw: string, sub: string) => {
  const h = `${kw} ${sub}`.length <= 40 ? `${kw} ${sub}` : kw;
  return `${h} | ${BRAND}`.length <= 40 ? `${h} | ${BRAND}` : h;
};

// og·트위터 카드: public/og/<key>.jpg (scripts/make_og.py 로 생성)
export const shareMeta = (key: string, alt: string, o: { title?: string; description?: string; url?: string } = {}) => {
  const images = [{ url: `${SITE_URL}/og/${encodeURIComponent(key)}.jpg`, width: 1200, height: 630, alt }];
  return {
    openGraph: { type: 'website' as const, siteName: BRAND, locale: 'ko_KR', ...o, images },
    twitter: { card: 'summary_large_image' as const, title: o.title, description: o.description, images },
  };
};

// 서치어드바이저(네이버)·서치콘솔(구글) 소유확인 — content 값만 (도메인 등록 뒤 받기)
export const NAVER_VERIFY = '';
export const GOOGLE_VERIFY = '';
