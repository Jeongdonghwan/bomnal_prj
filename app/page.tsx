import type { Metadata } from 'next';
import Link from 'next/link';
import { CASES, OPEN_PAGES, PLACES, openCities, cityPath, pagePath, pageEncodedPath } from '../lib/data';
import { SVC, SVC_ORDER } from '../lib/compose';
import { getPosts, postPath } from '../lib/blog';
import { getQnas, qnaPath } from '../lib/qna';
import { BRAND, BUSINESS, shareMeta } from '../lib/site';
import { faqJsonLd, itemListJsonLd } from '../lib/jsonld';
import { Actions, CaseImg, IconArrow, JsonLd, SectionHead, casesByTag } from '../components/Common';

const HOME_TITLE = `${BRAND} | 수원·동탄 커튼·블라인드 맞춤 제작`;
const HOME_DESC = '수원·동탄 맞춤 커튼, 암막커튼, 차르르커튼, 콤비·우드·알루미늄 블라인드. 샘플을 들고 가는 무료 방문 실측과 견적.';
export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESC,
  alternates: { canonical: '/', types: { 'application/rss+xml': '/rss.xml' } },
  ...shareMeta('home', `${BRAND} 수원·동탄 커튼·블라인드`, { title: HOME_TITLE, description: HOME_DESC, url: '/' }),
};

// 근거: source/FACTS.md (플레이스 안내 문구·블로그 운영 방식)
const FAQ = [
  { q: '방문 실측과 견적은 비용이 드나요?', a: '들지 않습니다. 네이버 플레이스에 무료 실측·무료 견적·무료 시공이라고 적어 두었습니다. 전화로 예약하시면 샘플을 가지고 방문합니다.' },
  { q: '어느 지역까지 방문하나요?', a: '수원 전 지역과 화성 동탄을 다닙니다. 매장은 수원 영통에 있고, 그 밖의 지역은 통화로 확인해 주세요.' },
  { q: '매장에서 원단을 보고 정해도 되나요?', a: '됩니다. 다만 치수는 설치할 집에서 다시 잽니다. 창마다 크기와 커튼박스 깊이가 달라서입니다.' },
  { q: '가격은 언제 알 수 있나요?', a: '실측한 뒤에 말씀드립니다. 창 크기, 원단, 주름 양, 레일 종류에 따라 달라져 재기 전에는 정확하지 않습니다.' },
  { q: '커튼과 블라인드를 같이 맞출 수 있나요?', a: '맞출 수 있습니다. 한 번 방문에 집 전체 창을 재고, 방마다 커튼과 블라인드를 나눠 견적을 냅니다.' },
];

const HERO = { w: 1382, h: 778 };
// 큰 사진 타일 — 사진은 블로그 시공 후기에서 고른 것
const TILES = [
  { k: '커튼', en: 'Curtain', t: '커튼', d: '맞춤·암막·쉬폰·이중·형상기억·전동', photo: 'w083' },
  { k: '블라인드', en: 'Blind', t: '블라인드', d: '콤비·우드·알루미늄', photo: 'w043' },
  { k: '쉐이드', en: 'Roll Screen · Shade', t: '롤스크린·쉐이드', d: '롤스크린·트리플쉐이드·유니슬랫·버티컬', photo: 'w098' },
  { k: '상가', en: 'Office · Shop', t: '상가·사무실', d: '사무실·상가·공공기관 창', photo: 'w105' },
];

const FLOW = [
  { t: '전화 예약', d: '주소와 원하는 날짜를 알려 주시면 방문 시간을 정합니다.' },
  { t: '방문 실측 · 샘플 확인', d: '창 가로·세로와 커튼박스 깊이를 재고, 샘플을 벽지·바닥 옆에 대어 봅니다.' },
  { t: '견적 · 제작', d: '창별로 견적을 드리고, 정한 원단과 치수로 제작합니다.' },
  { t: '설치 · 확인', d: '레일을 고정하고 기장을 맞춘 뒤 여닫아 보며 걸리는 곳이 없는지 봅니다.' },
];

export default function Home() {
  const cities = openCities();
  const posts = getPosts().slice(0, 5);
  const qnas = getQnas().slice(0, 6);
  const hubs = OPEN_PAGES.filter((p) => p.unit === '시' || p.unit === '구');
  const carousel = hubs.slice(0, 30);
  const svcLink = (k: string) => OPEN_PAGES.find((p) => p.place === '수원' && p.service === k);
  const rail = casesByTag('top', 10);
  const row = (k: string) => {
    const p = svcLink(k);
    return (
      <li key={k}>
        <Link href={`/service/${k}/`} prefetch={false}><b>{SVC[k].name}</b><span>{SVC[k].one}</span><em>{SVC[k].rooms}</em></Link>
        {p && <Link className="plist-kw" href={pagePath(p)} prefetch={false}>{p.kw}<IconArrow /></Link>}
      </li>
    );
  };
  const dongs = OPEN_PAGES.filter((p) => (p.unit === '동' || p.unit === '생활권') && p.word === '커튼').slice(0, 24);

  return (
    <main>
      <JsonLd data={[faqJsonLd(FAQ), itemListJsonLd(carousel.map((p) => ({ name: p.kw, path: pageEncodedPath(p) })))]} />

      <section className="hero-full">
        <div className="hf-bg"><img src="/img/hero-home.webp" alt={`${BRAND} 시공 사진 - 거실 이중커튼`} width={HERO.w} height={HERO.h} /></div>
        <div className="wrap hf-in">
          <p className="hf-eyebrow">CURTAIN · BLIND — SUWON · DONGTAN</p>
          <h1><span>수원·동탄 커튼·블라인드</span>{' '}<span className="hero-sub">샘플을 들고 가서 창마다 재고 맞춥니다</span></h1>
          <Actions blog />
        </div>
      </section>

      <section className="sec statement">
        <div className="wrap st-grid" data-reveal>
          <h2>매장에서 고르셔도,<br />치수는 댁에서 다시 잽니다.</h2>
          <div>
            <p>{BRAND}은 수원시 {BUSINESS.streetAddress}에 매장을 둔 커튼·블라인드 맞춤 제작 업체입니다. 창마다 크기와 커튼박스 깊이가 달라, 샘플을 들고 방문해 설치할 창을 하나씩 잽니다.</p>
            <p>실측과 견적은 무료이고, 전화로 예약하시면 수원 전 지역과 화성 동탄으로 방문합니다.</p>
          </div>
        </div>
      </section>

      <section className="sec sec-tiles">
        <div className="wrap">
          <SectionHead no="01" title="다루는 상품" sub="네이버 플레이스 메뉴와 블로그 시공 후기에 있는 상품만 적었습니다." />
          <div className="tiles" data-reveal>
            {TILES.map((x) => (
              <Link key={x.k} href={`/service/${x.k}/`} className="tile" prefetch={false}>
                <CaseImg id={x.photo} />
                <span className="tile-tx"><small>{x.en}</small><b>{x.t}</b><em>{x.d}</em></span>
              </Link>
            ))}
          </div>
          <div className="ps-head">
            <p>상품 {SVC_ORDER.length}가지 · 옆으로 넘겨 보세요</p>
            <div className="ps-nav"><button type="button" data-scroll="-1" data-target="ps" aria-label="이전 상품"><IconArrow /></button><button type="button" data-scroll="1" data-target="ps" aria-label="다음 상품"><IconArrow /></button></div>
          </div>
          <ol className="pslide" id="ps">{SVC_ORDER.map(row)}</ol>
        </div>
      </section>

      <section className="sec band">
        <div className="wrap">
          <SectionHead no="02" title="예약부터 설치까지" sub="실측·제작·시공·사후 관리를 외주 없이 직접 한다고 블로그에 적어 둔 순서입니다." />
          <ol className="flow4">
            {FLOW.map((x, i) => <li key={x.t} data-reveal><span>{String(i + 1).padStart(2, '0')}</span><h3>{x.t}</h3><p>{x.d}</p></li>)}
          </ol>
        </div>
      </section>

      {rail.length > 0 && <section className="sec">
        <div className="wrap">
          <SectionHead no="03" title="블로그에 올린 시공 사진" sub="수원·동탄 단지에서 실제로 설치한 창입니다." />
          <div className="rail" data-reveal>
            {rail.map((c) => <figure key={c.id}><CaseImg id={c.id} /><figcaption><b>{c.where}</b>{c.space}</figcaption></figure>)}
          </div>
          <p className="more-line"><Link href="/cases/" prefetch={false}>시공 사례 전체 보기<IconArrow /></Link></p>
        </div>
      </section>}

      <section className="sec sec-mist">
        <div className="wrap">
          <SectionHead no="04" title="지역·단지별 안내" sub={`K-apt 기준 수원 ${PLACES['수원'].apt?.count}개 단지, 동탄 ${PLACES['동탄'].apt?.count}개 단지의 준공 연도와 세대 수를 함께 적었습니다.`} />
          <div className="acc" data-reveal>
            {cities.map((c, i) => (
              <details key={c} open={i === 0}>
                <summary><b>{c}</b><small>아파트 단지 {PLACES[c].apt?.count}곳</small><i /></summary>
                <p className="alinks">
                  {hubs.filter((p) => p.city === c).slice(0, 16).map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.kw}</Link>)}
                  <Link className="all" href={cityPath(c)} prefetch={false}>{c} 지역·단지 전체<IconArrow /></Link>
                </p>
              </details>
            ))}
            <details>
              <summary><b>동네별 커튼</b><small>{dongs.length}곳</small><i /></summary>
              <p className="alinks">{dongs.map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.kw}</Link>)}</p>
            </details>
          </div>
          <p className="more-line"><Link href="/area/" prefetch={false}>지역·단지 전체 보기<IconArrow /></Link></p>
        </div>
      </section>

      <section className="sec" id="faq">
        <div className="wrap faq2">
          <div className="faq2-side">
            <SectionHead no="05" title="자주 묻는 질문" />
            {qnas.length > 0 && <><p className="qline-h">질문별 자세한 답</p><ul className="qline">{qnas.map((x) => <li key={x.slug}><Link href={qnaPath(x)} prefetch={false}>{x.q}<IconArrow /></Link></li>)}</ul></>}
            {posts.length > 0 && <><p className="qline-h">커튼·블라인드 궁금증 글</p><ul className="qline">{posts.map((x) => <li key={x.slug}><Link href={postPath(x)} prefetch={false}>{x.title}<IconArrow /></Link></li>)}</ul></>}
          </div>
          <div className="faq faq-line">
            {FAQ.map((f) => <details key={f.q} data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}
          </div>
        </div>
      </section>

      <section className="closing">
        <div className="wrap" data-reveal>
          <h2>방문 실측 예약</h2>
          <p>주소와 원하는 날짜를 알려 주시면 샘플을 가지고 방문합니다. 블로그 시공 후기 {new Set(CASES.map((c) => c.logNo)).size || ''}편의 사진은 시공 사례에서 볼 수 있습니다.</p>
          <Actions blog />
        </div>
      </section>
    </main>
  );
}
