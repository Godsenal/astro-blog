# Astro blog

https://godsenal.com

## 명령

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` | `dist`에 빌드 |
| `npm run check` | 타입 검사 |
| `npm run check:site` | 빌드 결과에 기존 글 주소, 제목 앵커, GA, Disqus, RSS, 404, 검색 색인이 제대로 있는지 검사 |

검색 색인은 빌드할 때 만들어진다. 개발 서버에서는 검색이 되지 않으니 `npm run build && npm run preview`로 확인한다.

## 디자인

색, 글자, 화면별 규칙은 [DESIGN.md](DESIGN.md)에 있다. 값은 `src/styles/base.css`의 토큰으로 쓴다.

## 새 글 쓰기

폴더 이름이 글 주소가 된다. 발행한 뒤에는 폴더 이름을 바꾸지 않는다.

```sh
mkdir "src/content/post/글-제목"
cp templates/post.md "src/content/post/글-제목/index.md"
```

`title`, `date`, `tags`, `categories`를 채운다. `tags`와 `categories`는 없어도 된다.

## 글 주소나 제목을 일부러 바꿨을 때

`check:site`는 기준 목록(`scripts/site-baseline.json`)에 있던 주소나 제목 앵커가 사라지면 실패한다. 새 글은 그냥 통과한다. 일부러 바꾼 것이라면 기준 목록을 다시 쓴다.

```sh
npm run build && node scripts/check-site.mjs --write
```
