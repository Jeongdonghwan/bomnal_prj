import type { Metadata } from 'next';
import Link from 'next/link';
import { SVC, SVC_ORDER } from '../../lib/compose';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { BRAND, shareMeta } from '../../lib/site';
import { Actions, JsonLd, PhotoTop, pickPhoto } from '../../components/Common';

const TITLE = `커튼·블라인드 상품 안내 | ${BRAND}`;
const DESC = '맞춤 커튼, 암막·쉬폰·이중·형상기억·전동커튼, 콤비·우드·알루미늄 블라인드, 롤스크린. 상품별 특징과 고를 때 확인할 것.';
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/service/' },
  ...shareMeta('service', `${BRAND} 상품 안내`, { title: TITLE, description: DESC, url: '/service/' }),
};

export default function ServiceIndex() {
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '상품 안내', path: '/service/' }]),
        itemListJsonLd(SVC_ORDER.map((k) => ({ name: SVC[k].name, path: `/service/${encodeURIComponent(k)}/` }))),
      ]} />
      <PhotoTop photo={pickPhoto('service')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>상품 안내</span></nav>
        <h1 className="page-title">커튼·블라인드 상품 안내</h1>
        <p className="page-lead">네이버 플레이스 메뉴와 블로그 시공 후기에 있는 상품만 모았습니다. 상품마다 어떤 제품인지, 고를 때 무엇을 확인하는지 적었습니다.</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap">
          <ol className="plist">
            {SVC_ORDER.map((k) => (
              <li key={k}><Link href={`/service/${k}/`} prefetch={false}><b>{SVC[k].name}</b><span>{SVC[k].one}</span><em>{SVC[k].rooms}</em></Link></li>
            ))}
          </ol>
          <Actions />
        </div>
      </section>
    </main>
  );
}
