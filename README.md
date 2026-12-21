# Pressbuttons-mission-1-2 · Triplog

[Triplog 열기](https://triplog-hyoee78.luckyaudio.chatgpt.site) · [GitHub 저장소](https://github.com/hyoee78/Pressbuttons-mission-1-2)


여행지와 여행 날짜, 사진 주소, 이야기를 저장하는 개인 여행 일지입니다. 제목과 장소로 검색하고 하트로 여행을 모아 볼 수 있습니다.

## 배포 사이트 CRUD 실행 증거

2026-12-21에 [배포된 등록 화면](https://triplog-hyoee78.luckyaudio.chatgpt.site/trips/new)을 Chromium에서 열고 Playwright로 조작했다. 로그인 전에는 `/login`으로 이동했고, 임시 계정으로 로그인하자 등록 화면으로 돌아왔다. 빈 폼 제출 시 필수 항목 오류 4개를 확인했다.

| 작업 | 입력과 화면에서 확인한 결과 | Supabase 응답 |
| --- | --- | --- |
| 등록 | 제목 `test`, 여행지 서울, 날짜 2025-02-01, 내용 `hello`를 저장한 뒤 상세 화면이 열렸다. | POST 201 |
| 조회 | 상세 화면을 새로고침한 뒤 수정 폼을 열었다. 목록에서는 제목으로 검색했다. | GET 200 |
| 수정 | 내용을 `updated`로 바꾸고 저장한 뒤 상세 화면에서 변경된 문구를 확인했다. | PATCH 200 |
| 즐겨찾기 | 하트가 선택 상태로 바뀌고 즐겨찾기 목록에서 같은 제목을 열 수 있었다. | PATCH 200 |
| 삭제 | 상세 화면에서 삭제를 확인하자 목록 안내가 표시됐다. DB에서 테스트 계정 소유 기록이 0건임을 확인했다. | DELETE 200 |

아래는 **첫 배포본**에서 수집한 브라우저 네트워크 로그 발췌다. 쿼리 문자열과 반복 조회는 생략했다. 마지막 줄은 테스트 스크립트의 완료 출력이다.

```text
https://triplog-hyoee78.luckyaudio.chatgpt.site/login Triplog
200 POST https://otytfllwudcqdlkysxxl.supabase.co/auth/v1/token
201 POST https://otytfllwudcqdlkysxxl.supabase.co/rest/v1/trips
200 GET https://otytfllwudcqdlkysxxl.supabase.co/rest/v1/trips
200 PATCH https://otytfllwudcqdlkysxxl.supabase.co/rest/v1/trips
200 GET https://otytfllwudcqdlkysxxl.supabase.co/rest/v1/trips
200 PATCH https://otytfllwudcqdlkysxxl.supabase.co/rest/v1/trips
200 GET https://otytfllwudcqdlkysxxl.supabase.co/rest/v1/trips
200 DELETE https://otytfllwudcqdlkysxxl.supabase.co/rest/v1/trips
passed
```

테스트 후 임시 계정은 삭제했다. 이후 공개 홈을 추가한 버전에서는 PC와 모바일 화면에서 예시 여행기 4편 열람, 회원가입 화면 이동, 비로그인 사용자의 즐겨찾기 접근 차단을 확인했다. 이 버전에서 인증 후 CRUD 전체를 다시 실행하지는 않았다.

## Supabase 선택 이유와 연동 난점

여행 기록 한 건은 제목, 장소, 날짜, 본문, 사진 주소, 즐겨찾기 여부와 소유자로 표현할 수 있다. PostgreSQL의 한 테이블에 이 필드를 두면 날짜 정렬과 ID별 조회가 간단하다. Supabase는 같은 JavaScript 클라이언트로 로그인과 테이블 작업을 처리한다. 별도 API 서버를 운영할 필요가 없어 React에서 요청 결과에 따라 화면이 어떻게 바뀌는지에 집중할 수 있었다.

- **개인 기록 보호** — 화면에서 편집 버튼을 숨겨도 API에 직접 요청할 수 있다. [schema.sql](schema.sql)에서 익명 역할의 테이블 권한을 회수하고 행 수준 보안(RLS)을 켰다. 새 기록의 소유자는 로그인한 사용자의 ID로 자동 지정한다. 기존 행 접근과 변경 후의 소유자 모두 `owner = auth.uid()` 조건으로 검사한다. 비로그인 상태의 직접 조회는 실제로 권한 오류 `42501`을 반환했다. 공개 홈은 별도의 정적 예시만 읽는다.
- **세션 복원** — 새로고침 직후 세션을 확인하는 동안 사용자를 로그아웃 상태로 처리하면 로그인 화면으로 잘못 이동할 수 있다. Auth Context에서 확인 중인 값은 `undefined`, 비로그인은 `null`, 로그인은 사용자 객체로 구분한다.
- **이메일 인증** — 신규 가입 시 `email rate limit exceeded`가 발생했다. 인증 메일 발송이 제한된 상태다. 기존 계정 로그인과 원격 저장은 검증했지만 신규 가입 메일 수신과 인증 후 사이트 복귀는 미확인이다. 재시도 전 Supabase의 발송 제한, 허용 수신자, Site URL을 확인해야 한다.

## 실행

Node.js 22 또는 24와 npm을 사용합니다.

```sh
npm ci
npm run dev
```

환경변수 두 개가 모두 없을 때 개발 서버는 체험 모드로 시작합니다. 예시 기록 4건이 제공되며 변경 사항은 현재 브라우저에만 남습니다. 실제 계정 및 원격 저장 검증에는 아래 설정이 필요합니다.

## Supabase 연결

1. 새 프로젝트 SQL Editor에서 schema.sql을 한 번 실행합니다. RLS 정책이 로그인한 사용자의 행만 허용합니다.
2. Authentication에서 이메일 가입을 활성화하고 Site URL을 배포 주소로 지정합니다. 로컬 개발 시 기본 주소는 http://localhost:5173 입니다.
3. .env.example을 .env로 복사합니다. VITE_SUPABASE_URL에 프로젝트 URL을, VITE_SUPABASE_KEY에 publishable 키를 넣고 개발 서버를 재시작합니다. 클라이언트 번들에 노출되는 값이므로 secret 또는 service_role 키를 사용하지 않습니다.
4. 회원가입 후 이메일 확인이 활성화된 경우 받은 메일에서 인증한 다음 로그인합니다.

## 다른 환경에서 배포하기 (Vercel 예시)

GitHub 저장소를 Vite 프로젝트로 가져와 Production 환경변수에 위 두 값을 등록하고 빌드합니다. 빌드 명령은 npm run build, 출력 폴더는 dist입니다. vercel.json이 상세 주소 새로고침을 처리합니다. 설정 변경 후 재배포합니다. npm run preview로 빌드 결과를 로컬에서 확인할 수 있습니다.

## 구조와 데이터 흐름

React 18, React Router 6, Vite 6, JavaScript, CSS, Lucide React, Supabase Auth와 PostgreSQL을 사용합니다.

### 라우트와 화면 전환

| 경로 | 화면과 동작 |
| --- | --- |
| `/` | 비로그인 시 Welcome의 예시 여행기, 로그인 시 List의 개인 기록 목록 |
| `/login`, `/signup` | Login이 로그인 또는 가입 폼을 표시한다. 세션이 생기면 원래 요청한 경로나 홈으로 이동한다. |
| `/favorites` | List에서 하트를 누른 기록만 표시한다. |
| `/trips/new` | 빈 Form → 등록 성공 → 반환된 ID의 상세 화면 |
| `/trips/:id` | Entry → Detail → 삭제 확인 → 삭제 성공 시 홈 목록 재조회 |
| `/trips/:id/edit` | Entry → 기존 값이 채워진 Form → 수정 성공 → 같은 ID의 상세 화면 |
| 그 외 | 404 안내와 홈 링크 |

예를 들어 비로그인 상태에서 `/trips/new`를 열면 Protected가 경로를 `state.from`에 담아 로그인으로 보낸다. 로그인하면 Auth Context가 갱신되고 원래 경로로 돌아가 Form이 열린다.

### 컴포넌트와 상태를 나눈 기준

| 위치 | 책임과 사용 예 |
| --- | --- |
| [pages](src/pages) | 라우트마다 필요한 데이터와 이동을 결정한다. List가 검색어와 정렬 순서를 관리하고 Form이 입력값과 오류를 관리한다. |
| [components/UI.jsx](src/components/UI.jsx) | 표시 규칙이 반복되고 props로 차이를 표현할 수 있으면 공통 컴포넌트로 묶었다. Field는 로그인과 여행 폼, Photo와 Meta는 카드와 상세 화면, Result는 목록과 상세·수정 조회에 쓰인다. |
| [hooks/useTrips.js](src/hooks/useTrips.js) | 조회와 재시도, 응답 처리의 중복을 줄인다. 화면은 결과를 어떻게 보여줄지 결정한다. |
| [lib/trips.js](src/lib/trips.js) | Supabase 요청과 개발용 브라우저 저장 방식을 분리한다. |

**조회 시점.** useEffect는 처음 화면이 표시된 뒤 실행된다. 의존성 `[id, version]` 중 id가 없으면 목록, 있으면 해당 기록을 조회한다. id가 바뀌면 새 대상을 읽고, 재시도나 즐겨찾기 변경 후에는 version을 올려 같은 대상을 다시 읽는다. 재실행 전과 화면을 떠날 때 정리 함수가 이전 요청의 응답을 무시하도록 한다.

**화면이 바뀌는 순간.** List의 검색어 state가 바뀌면 제목·장소가 일치하는 카드와 건수가 바뀐다. 정렬 순서를 바꾸면 같은 기록들이 여행 날짜순으로 재배치된다. useMemo는 목록이나 필터 조건이 바뀔 때만 이 결과를 다시 계산한다. Card는 부모가 props로 준 trip을 표시하고 하트 클릭을 onHeart로 전달한다. 부모가 저장 후 다시 조회하면 하트 표시와 즐겨찾기 목록이 갱신된다.

### 요청 결과와 입력 오류

- 조회 중에는 Result가 로딩 표시를, 실패하면 오류와 다시 시도 버튼을 보여준다. 성공하면 목록은 Card, 상세는 Detail, 수정은 Form을 렌더링한다.
- 목록에 데이터가 없으면 “첫 여행을 기록해 보세요”, 즐겨찾기가 비면 “하트를 눌러 여행을 모아보세요”가 나온다. 검색 중 결과가 없으면 “검색 결과가 없습니다”를 우선 표시한다. 상세 조회가 성공했지만 행이 없으면 “기록을 찾을 수 없습니다”를 표시한다.
- 입력할 때마다 Form의 values가 바뀌고 해당 필드의 오류가 사라진다. 제출 전에 공백을 제거하고 필수값과 사진 주소를 검사한다. 입력 오류는 해당 Field 아래에 표시하고 요청을 보내지 않는다. 요청 중에는 저장 버튼을 비활성화한다. 서버 요청이 실패하면 입력값을 유지하고 폼 하단에 오류를 표시해 다시 제출할 수 있게 한다.

## 배포 후 점검

1. 로그아웃 상태로 등록 주소에 접근하고 로그인 후 원래 화면으로 돌아오는지 확인합니다.
2. 빈 입력을 제출해 오류를 확인한 뒤 기록을 저장합니다. 상세 화면을 새로고침하고 수정합니다.
3. 검색, 정렬, 즐겨찾기를 확인합니다. 다른 계정에서 앞선 기록이 보이지 않아야 합니다.
4. 원 계정에서 삭제 후 목록을 다시 확인합니다. 네트워크를 차단해 오류를 확인하고 연결 후 재시도합니다.

예시 사진은 Unsplash에서 가져왔습니다. [교토](https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e), [파리](https://images.unsplash.com/photo-1502602898657-3e91760cbb34), [바다](https://images.unsplash.com/photo-1507525428034-b723cf961d3e), [호수](https://images.unsplash.com/photo-1470770841072-f978cf4d019e)
[메인 파도 사진](https://images.unsplash.com/photo-1518837695005-2083093ee35b)
