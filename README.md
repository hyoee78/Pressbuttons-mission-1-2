# Pressbuttons-mission-1-2 · Triplog

[Triplog 열기](https://triplog-hyoee78.luckyaudio.chatgpt.site) · [GitHub 저장소](https://github.com/hyoee78/Pressbuttons-mission-1-2)


여행지와 여행 날짜, 사진 주소, 이야기를 저장하는 개인 여행 일지입니다. 제목과 장소로 검색하고 하트로 여행을 모아 볼 수 있습니다.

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

## Vercel 배포

GitHub 저장소를 Vite 프로젝트로 가져와 Production 환경변수에 위 두 값을 등록하고 빌드합니다. 빌드 명령은 npm run build, 출력 폴더는 dist입니다. vercel.json이 상세 주소 새로고침을 처리합니다. 설정 변경 후 재배포합니다. npm run preview로 빌드 결과를 로컬에서 확인할 수 있습니다.

## 구조와 데이터 흐름

React 18, React Router 6, Vite 6, JavaScript, CSS, Lucide React, Supabase Auth와 PostgreSQL을 사용합니다.

- src/main.jsx에서 Auth Context로 세션을 공유합니다. 비로그인 홈에서는 정적 예시만 열람할 수 있습니다. /login과 /signup에서 인증하면 홈에 개인 기록이 표시됩니다. 잘못된 주소에는 404를 표시합니다.
- src/pages/List.jsx에서 / 및 /favorites를 처리합니다. 검색어와 정렬 순서를 부모 상태로 두고 useMemo로 표시 목록을 계산합니다. Card는 props로 받은 기록을 보여주고 클릭을 부모 콜백으로 전달합니다.
- src/pages/Entry.jsx에서 /trips/new와 /trips/:id/edit가 Form을 공유합니다. 입력이 바뀌면 필드 상태를 갱신하고 제출 시 검증합니다. 저장 중 버튼을 잠그고 성공하면 /trips/:id로 이동합니다.
- src/hooks/useTrips.js에서 id 또는 재시도 횟수가 달라지면 useEffect로 다시 조회합니다. 정리 함수가 이전 응답의 반영을 막습니다.
- src/components/UI.jsx의 Result와 Message가 로딩, 오류, 빈 상태를 표시합니다. src/lib/trips.js가 데이터 요청을 담당합니다.

## 배포 후 점검

1. 로그아웃 상태로 등록 주소에 접근하고 로그인 후 원래 화면으로 돌아오는지 확인합니다.
2. 빈 입력을 제출해 오류를 확인한 뒤 기록을 저장합니다. 상세 화면을 새로고침하고 수정합니다.
3. 검색, 정렬, 즐겨찾기를 확인합니다. 다른 계정에서 앞선 기록이 보이지 않아야 합니다.
4. 원 계정에서 삭제 후 목록을 다시 확인합니다. 네트워크를 차단해 오류를 확인하고 연결 후 재시도합니다.

예시 사진은 Unsplash에서 가져왔습니다. [교토](https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e), [파리](https://images.unsplash.com/photo-1502602898657-3e91760cbb34), [바다](https://images.unsplash.com/photo-1507525428034-b723cf961d3e), [호수](https://images.unsplash.com/photo-1470770841072-f978cf4d019e)
[메인 파도 사진](https://images.unsplash.com/photo-1518837695005-2083093ee35b)
