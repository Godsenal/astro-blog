# CLAUDE.md

화면 규칙은 [DESIGN.md](DESIGN.md), 명령과 글 쓰는 법은 [README.md](README.md)에 있다.

<!-- gbase:verify:start -->
## Verify
- typecheck: `npm run check`
- build: `npm run build`
- site: `npm run check:site` (build 뒤에. 주소·제목 앵커·GA·Disqus·RSS·검색 색인, 사이트 안 링크·이미지·앵커, 화면마다 h1 하나)
- 화면: `.claude/skills/verify-blog` (ego-browser로 전 페이지 대비·가로 넘침·깨진 이미지·JS 오류, 테마·메뉴·목차·검색 동작). CI에는 없다.
- CI: `.github/workflows/ci.yml`이 PR마다 check, build, check:site를 돈다. pre-commit 훅은 없다.
- local vs CI: 여기 Node 25, CI는 `.nvmrc`의 22.24.0
- 로컬에서 remark·rehype 플러그인을 바꿨는데 결과가 그대로면 `.astro/`를 지우고 다시 빌드한다.
<!-- gbase:verify:end -->
