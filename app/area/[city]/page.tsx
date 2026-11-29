import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PLACES, CITY_FULL, openCities, cityPages, cityEncodedPath, pagePath, pageEncodedPath } from '../../../lib/data';
import { breadcrumbJsonLd, itemListJsonLd } from '../../../lib/jsonld';
import { BRAND, UPDATED, shareMeta } from '../../../lib/site';
import { Actions, IconArrow, JsonLd, PhotoTop, pickPhoto } from '../../../components/Common';

export const dynamicParams = false;
export const generateStaticParams = () => openCities().map((city) => ({ city }));
const key = (v: string) => { try { return decodeURIComponent(v); } catch { return v; } };

export function generateMetadata({ params }: { params: { city: string } }): Metadata {
  const c = key(params.city);
  if (!PLACES[c]) return {};
  const title = `${c} 커튼·블라인드 지역·단지 안내 | ${BRAND}`;
  const description = `${CITY_FULL[c]} 동네·아파트 단지별 커튼·블라인드 안내. 단지 준공 연도·세대 수와 방문 실측 예약.`;
  const url = cityEncodedPath(c);
  return { title, description, alternates: { canonical: url }, ...shareMeta(`area-${c}`, `${c} 커튼·블라인드 - ${BRAND}`, { title, description, url }) };
}

// 도시 허브 — 열린 페이지 전부로 가는 링크(로봇이 3클릭 안에 닿게): 지역 × 대표 단어, 동네별, 단지별
export default function CityPage({ params }: { params: { city: string } }) {
  const c = key(params.city);
  const P = PLACES[c];
  if (!P) notFound();
  const pages = cityPages(c);
  if (!pages.length) notFound();
  const top = pages.filter((p) => p.unit === '시' || p.unit === '구');
  const groups = new Map<string, typeof pages>();
  for (const p of pages) if (p.unit !== '시' && p.unit !== '구') (groups.get(p.place) || groups.set(p.place, []).get(p.place)!).push(p);
  const local = [...groups.entries()].filter(([k]) => PLACES[k].kind !== '단지');
  const cx = [...groups.entries()].filter(([k]) => PLACES[k].kind === '단지');
  const url = cityEncodedPath(c);

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '지역', path: '/area/' }, { name: `${c} 커튼·블라인드`, path: url }]),
        itemListJsonLd(top.slice(0, 60).map((p) => ({ name: p.kw, path: pageEncodedPath(p) }))),
      ]} />
      <PhotoTop photo={pickPhoto(`area-${c}`)} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><Link href="/area/" prefetch={false}>지역·단지</Link><span>/</span><span>{c}</span></nav>
        <h1 className="page-title">{c} 커튼·블라인드 지역·단지 안내</h1>
        <p className="page-lead">{CITY_FULL[c]}에는 K-apt 기준 아파트 단지 {P.apt?.count}곳, {P.apt?.hh.toLocaleString('ko-KR')}세대가 있습니다. 사용승인 연도는 {P.apt?.oldest}년부터 {P.apt?.newest}년까지이고, 단지마다 커튼박스와 창 크기가 달라 방문해서 잽니다.</p>
        <Actions />
      </PhotoTop>

      <section className="sec">
        <div className="wrap">
          <div className="area-block">
            <h2 className="area-h">{c} 전체·구별</h2>
            <ul className="area-list">{top.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>)}</ul>
          </div>
          {local.length > 0 && <div className="area-block">
            <h2 className="area-h">동네별</h2>
            {local.map(([k, ps]) => (
              <div className="area-sub" key={k}>
                <h3>{PLACES[k].name} <small>{PLACES[k].apt ? `단지 ${PLACES[k].apt!.count}곳 · ${PLACES[k].apt!.hh.toLocaleString('ko-KR')}세대` : PLACES[k].hh ? `주민등록 ${PLACES[k].hh!.total.toLocaleString('ko-KR')}세대` : ''}</small></h3>
                <ul className="area-list">{ps.slice(0, 14).map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>)}</ul>
              </div>
            ))}
          </div>}
          {cx.length > 0 && <div className="area-block">
            <h2 className="area-h">아파트 단지별</h2>
            <table className="cx-table">
              <thead><tr><th>단지</th><th>동</th><th>사용승인</th><th>세대</th><th>안내</th></tr></thead>
              <tbody>
                {cx.map(([k, ps]) => { const x = PLACES[k].cx!; return (
                  <tr key={k}><th scope="row">{PLACES[k].name}</th><td>{x.dong}</td><td>{x.year}</td><td>{x.hh.toLocaleString('ko-KR')}</td>
                    <td>{ps.slice(0, 3).map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.word}</Link>)}</td></tr>
                ); })}
              </tbody>
            </table>
          </div>}
          <p className="x-updated">단지 정보: K-apt 공동주택관리정보시스템 단지 기본정보(2026.10.26) · 최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
          <p className="more-line"><Link href="/service/" prefetch={false}>상품별 안내 보기<IconArrow /></Link></p>
        </div>
      </section>
    </main>
  );
}
