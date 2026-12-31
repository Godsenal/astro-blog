# REVIEW.md
Failure here = 이미 발행한 글 주소나 제목 앵커가 사라짐(외부 링크가 깨진다), 글 본문(코드·표·이미지)이 휴대폰에서 넘치거나 다크에서 안 읽힘, 검색·테마·메뉴가 화면 전환 뒤 멈춤, GA·Disqus가 빠짐.
Always high severity: `src/content/post/` 폴더 이름 변경, `public/_redirects`, `astro.config.ts`의 markdown 플러그인 순서, `src/styles/base.css`의 색 토큰, `scripts/site-baseline.json`을 다시 쓴 diff.
글 원문(`src/content/post/*/index.md`)은 글쓴이 몫이다. 내용·맞춤법은 지적하지 않는다. 깨진 링크만 짚는다.
Skip: `package-lock.json`, `dist/`, `.astro/`.
화면이 바뀌는 diff는 DESIGN.md 규칙과 맞는지 본다. 색·글자 크기는 토큰을 써야 한다.
Cap nits at 3. Every finding needs file:line evidence, not a guess from a name.
