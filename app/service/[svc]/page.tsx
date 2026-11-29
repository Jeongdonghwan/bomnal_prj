import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SVC, SVC_ORDER } from '../../../lib/compose';
import { OPEN_PAGES, pagePath, pageEncodedPath, openCities } from '../../../lib/data';
import { getQnas, qnaPath } from '../../../lib/qna';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd } from '../../../lib/jsonld';
import { BRAND, UPDATED, shareMeta } from '../../../lib/site';
import { Actions, CaseImg, IconArrow, JsonLd, PhotoTop, casesByTag, pickPhoto } from '../../../components/Common';

export const dynamicParams = false;
export const generateStaticParams = () => SVC_ORDER.map((svc) => ({ svc }));
const key = (v: string) => { try { return decodeURIComponent(v); } catch { return v; } };
const HERE = '수원·동탄'; // 허브 문장에 넣는 지역 이름

export function generateMetadata({ params }: { params: { svc: string } }): Metadata {
  const k = key(params.svc); const s = SVC[k];
  if (!s) return {};
  const title = `${s.name} 안내 | ${BRAND}`;
  const description = `${s.name} — ${s.one}. 고를 때 확인할 것과 수원·동탄 지역별 안내.`.slice(0, 80);
  const url = `/service/${encodeURIComponent(k)}/`;
  return { title, description, alternates: { canonical: url }, ...shareMeta(`service-${k}`, `${s.name} - ${BRAND}`, { title, description, url }) };
}

export default function ServicePage({ params }: { params: { svc: string } }) {
  const k = key(params.svc); const s = SVC[k];
  if (!s) notFound();
  const pages = OPEN_PAGES.filter((p) => p.service === k);
  const top = pages.filter((p) => p.unit === '시' || p.unit === '구').slice(0, 24);
  const local = pages.filter((p) => p.unit === '동' || p.unit === '생활권').slice(0, 36);
  const cx = pages.filter((p) => p.unit === '단지').slice(0, 24);
  const faq = s.faq.map((f) => ({ q: f.q(HERE), a: f.a(HERE) }));
  const qnas = getQnas().filter((x) => x.service === k).slice(0, 6);
  const shots = casesByTag(k, 6);
  const url = `/service/${encodeURIComponent(k)}/`;
  const others = SVC_ORDER.filter((x) => x !== k && SVC[x].kind === s.kind).slice(0, 6);

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '상품 안내', path: '/service/' }, { name: s.name, path: url }]),
        faqJsonLd(faq),
        itemListJsonLd((top.length ? top : pages.slice(0, 20)).map((p) => ({ name: p.kw, path: pageEncodedPath(p) }))),
      ]} />
      <PhotoTop photo={pickPhoto(`svc-${k}`, k)} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><Link href="/service/" prefetch={false}>상품 안내</Link><span>/</span><span>{s.name}</span></nav>
        <h1 className="page-title">{s.name}</h1>
        <p className="page-lead">{s.one}. 주로 {s.rooms}에 답니다.</p>
        <Actions />
      </PhotoTop>

      <div className="wrap ray">
        <article className="ray-article">
          <section data-reveal><span className="ray-no" aria-hidden="true">01</span><h2>{s.name}, 어떤 제품인가</h2><p>{s.what.map((f) => f(HERE)).filter((x) => !x.includes('가까운')).slice(0, 4).join(' ')}</p></section>
          <section data-reveal><span className="ray-no" aria-hidden="true">02</span><h2>{s.name} 고를 때 확인할 것</h2><p>{s.check.slice(0, 4).map((f) => f(HERE)).join(' ')}</p></section>
          <section data-reveal><span className="ray-no" aria-hidden="true">03</span><h2>같이 다는 조합</h2><p>{s.pair.map((f) => f(HERE)).filter((x) => !x.includes('주변')).join(' ')}</p></section>
        </article>

        {shots.length > 0 && <div className="shots ray-shots">
          {shots.slice(0, 3).map((c) => <figure key={c.id} data-reveal><div className="ph"><CaseImg id={c.id} /></div><figcaption><b>{c.where}</b>{c.scene}</figcaption></figure>)}
        </div>}

        <section className="ray-faq" id="faq">
          <h2>{s.name} 자주 묻는 질문</h2>
          <div className="faq">{faq.map((f) => <details key={f.q} data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}</div>
        </section>

        <section className="ray-rel">
          <h2>{s.name} 지역별 안내</h2>
          <div className="related">
            {top.length > 0 && <div><h3>{openCities().join('·')}</h3><ul>{top.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}<IconArrow /></Link></li>)}</ul></div>}
            {local.length > 0 && <div><h3>동네</h3><ul>{local.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}<IconArrow /></Link></li>)}</ul></div>}
            {cx.length > 0 && <div><h3>아파트 단지</h3><ul>{cx.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}<IconArrow /></Link></li>)}</ul></div>}
            <div><h3>함께 보기</h3><ul>
              {qnas.map((x) => <li key={x.slug}><Link href={qnaPath(x)} prefetch={false}>{x.q}<IconArrow /></Link></li>)}
              {others.map((x) => <li key={x}><Link href={`/service/${x}/`} prefetch={false}>{SVC[x].name}<IconArrow /></Link></li>)}
            </ul></div>
          </div>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        </section>
      </div>
    </main>
  );
}
