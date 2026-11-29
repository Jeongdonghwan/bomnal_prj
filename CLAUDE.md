# 봄날애커튼 수원·동탄 SEO 사이트 — 이어서 작업하는 Claude에게

먼저 `SITE.md`를 읽는다. 사실 근거는 `source/FACTS.md`(네이버 플레이스·블로그 tear4545)에만 있다.

## 규칙
- 대답과 중간 안내는 한국어.
- 형식은 스킬 그대로: `~/.claude/skills/programmatic-seo/references/composer-patterns.md` §5-1~§5-4, `site-launch`(검수 네 단계), `post-launch`(7일 안 4번 나눠 열기 + 30일 글).
- 가격·할인·차단율·기간 약속 숫자, '특허·최고급·하이엔드·1위', 리뷰 수·평점은 쓰지 않는다. 지역·단지 숫자는 K-apt·행정안전부 자료(`data/places.json`)에 있는 것만.
- 커튼명장(`C:\side_Prj\curtain_prj`)·curtainblind.co.kr(`C:\side_Prj\curtain_blind_prj`)과 코드·문장을 섞지 않는다. 같은 서버의 경기권 커튼 사이트라 문장이 겹치면 안 된다.
- 디자인 AI 티 금지(`~/.claude/skills/web-design`, design_lint 경고 0).
- 본문·title·h1 을 바꾼 날은 `lib/site.ts` 의 `UPDATED` 를 올린다.
- 전체 빌드는 GitHub Actions 가 한다. 로컬은 `OPEN_WAVE=1`(2,500쪽) 표본까지만.
