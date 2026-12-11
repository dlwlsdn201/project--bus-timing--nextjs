# Bus Timing 프로젝트 인계

2026-12-10 · Codex Work · 역인터뷰 01–10 결정 기록

## 01 · 제품과 MVP

Bus Timing(가칭)은 울산·부산에서 실시간 버스 도착 예상 시간과 내가 정류장까지 이동하는 데 걸리는 시간을 비교해 지금 출발할지 판단하는 개인 프로젝트다. 스터디의 학습 목표는 각자 손코딩하고 코드 구조와 설계 근거를 서로 설명하는 것이다.

지역·정류장·도착 정보·이동 시간·탑승 판정은 공통 PRD에 반영할 후보이며, 아래 범위와 ADR은 이 개인 저장소의 결정이다. 팀의 최종 합의 여부는 별도로 확인한다. 공통안에서 TAGO는 버스 정보의 필수 후보로 제시됐다. 공급자 검증과 지역별 적용 방법은 개발자가 직접 확인한다.

| 우선순위 | 범위 |
| --- | --- |
| P0 (8) | ① 울산·부산 지역 선택 ② 정류장 검색 ③ 실시간 버스 도착 정보 ④ 출발지에서 정류장까지 이동 시간 확보 ⑤ 도보·빠른 이동 시간 설정 및 보정 ⑥ 3단계 탑승 판정 ⑦ 15초 폴링 및 수동 갱신 ⑧ 결측·오류·갱신 지연 처리 |
| P1 (8) | ① 정류장 즐겨찾기 및 영속화 ② 1초 로컬 카운트다운 ③ 노선 유형 필터 ④ 관심 노선 즐겨찾기 ⑤ 추가 여유 시간(Buffer) ⑥ 출근 프리셋 ⑦ 첫차·막차 ⑧ GPS 기반 이동 시간 자동 계산 |
| P2 (2) | ① 백그라운드 푸시 ② 인증 및 기기 간 동기화 |

정류장 상세 페이지와 URL 공유는 설계 단계에서 결정한다. 지도 UI와 내비게이션은 MVP 필수 범위에서 제외한다.

### 탑승 판정

초 단위로 A는 버스 도착까지의 예상 시간, W는 도보 소요 시간, R은 빠른 이동 소요 시간이다. 유효한 이동 시간은 0 < R ≤ W다.

| 조건 | 결과 |
| --- | --- |
| A ≥ W | 여유. A = W라면 여유 시간은 0초로 표시할 수 있다. |
| R ≤ A < W | 임박 |
| A < R | 어려움 |
| 입력·도착 정보가 없거나 신뢰할 수 없거나 오래됨 | 판단 불가(unknown). 숫자 비교보다 먼저 적용한다. |

판정은 예상치에 기반하며 탑승을 보장하거나 위험한 달리기를 유도하지 않는다. 15초는 API 갱신 시도 목표 간격이다. 응답 지연·실패나 공급자 갱신 주기에 따라 표시 데이터는 더 오래될 수 있다. 1초 로컬 타이머는 P1이다.

## 02–03 · 개인 ADR

- **ADR-001 · Lightweight FSD + MVVM-inspired 승인.** FSD 레이어의 의존 방향과 공개 진입점을 지키고, 화면 표현과 화면 상태·로직의 책임을 구분한다. Next.js 예약 경로 `src/app`은 라우트와 조합에 쓰고 화면 레이어는 `src/views`에 둔다. 기능별 세부 경계와 모델은 개발자가 설계한다.
- **ADR-002 · Pedestrian Routing API + 수동 입력 대체 승인.** 출발지에서 정류장까지 도보 경로 소요 시간을 확보하고, API를 사용할 수 없거나 산출이 실패하면 수동 입력으로 진행할 수 있게 한다. 수동 방식과 경로 API 같은 구현 선택은 개인 ADR에 기록한다.

## 04 · UI와 디자인 시스템

Hybrid, 모바일 우선, 데스크톱 반응형이다. 핵심 흐름은 홈에서 진행하며 추가 화면은 상세/공유 설계의 결정에 따른다. Quiet Precision의 토큰과 기존 컴포넌트를 우선 사용하고 서비스 전용 UI는 개발자가 구현한다. 루트 레이아웃에서 `@dev.leejinw/ui/styles.css`와 `@dev.leejinw/ui/fonts.css`를 불러온다. [Quiet Precision](https://github.com/dlwlsdn201/dev.leejinw-design-system)

## 05 · API와 데이터

무료 사용 가능 여부를 우선한다. 실제 API 환경과 Mock 환경을 병행한다. 개발자가 버스 데이터, 주소 변환 및 도보 경로 공급자를 조사하고 데이터 커버리지·정확도·쿼터 등을 검증한다. 공급자, 구체적인 스키마와 모델, 신선도 기준과 캐시 정책은 열어 둔다. Codex 초기화 범위에는 API 조사·호출·키 발급·서비스 연동이 포함되지 않는다.

## 06 · 저장소와 Git

- 로컬 Mac 경로는 `~/Documents/codes/ljw/project/project--bus-timing--nextjs`다. 기존 경로나 저장소가 있으면 작업을 멈추고 상태를 보고한다. Mac 접근 불가 시 로컬 재현 절차와 가능한 작업의 실제 위치를 명시한다.
- `dlwlsdn201/project--bus-timing--nextjs`는 개별 Public 저장소다. 원본을 GitHub template으로 사용한다. template 설정이 꺼져 있거나 생성에 실패하면 해당 실패를 보고하고 원본을 보존한다. [Agentic Dev Project template](https://github.com/dlwlsdn201/template--agentic-dev-project)
- GitHub Flow와 기능별 PR self-review를 사용한다. 실제 `.rules/git-convention.mdc`에 따라 `main`에서 `feature--*` 브랜치를 분기하고 제목은 50자 이내, 마침표 없이 작성한다. 원본은 Gitmoji 제목을 규정하므로 이 프로젝트에서는 Conventional Commits 헤더에 Gitmoji를 넣는다. 초기화 예시는 `chore: :nut_and_bolt: bootstrap Bus Timing`이다.
- 최초 초기화는 브랜치·커밋·PR 생성과 검증까지다. 머지는 사용자 승인 이후 사용자 소유다. 공개 문서, Git 기록 및 예제에는 키·개인 주소를 포함하지 않는다.

## 07 · 검증과 배포

Vitest(Unit), React Testing Library(Component), MSW(Integration), Playwright(E2E)를 구성한다. 도메인은 TDD, UI는 구현 후 사용자 동작을 기준으로 테스트한다. 초기화에는 도구 설정과 인프라 스모크만 허용한다. CI는 typecheck, lint, test, build를 실행한다. Playwright는 별도 실행 명령으로 유지한다. 스모크 통과와 제품 테스트 부재를 구분해 보고한다. Vercel 초기 배포는 초기화 PR의 preview를 우선하며 유료 리소스와 불필요한 운영 설정 변경을 피한다.

## 08 · HUMAN_LED 운영

개발자가 API 조사, 모델·설계, 기능 구현, 테스트, 수정, 셀프 리뷰 및 머지를 소유한다. Codex Level 3은 개념 설명, 의사코드와 최소 학습 예제, 기능별 diff·완료 기준 리뷰, Why Question, 회고 보조까지다. 실제 제품 파일의 예외 수정은 대상과 범위를 사용자가 명시적으로 승인한 경우에만 가능하다. 자동 구현·수정 루프는 비활성화하며 모드 전환은 명시 승인이 필요하다.

기능 단위로 개발자가 계획·설계·구현·검증하고, Codex 리뷰 후 개발자가 수정·설명하고 회고를 남긴다. `TASK_PLAN`, `TASK_RESULT`, `REVIEW`, `RETROSPECTIVE`를 기본으로 쓴다. `DECISION_REQUEST`는 결정이 필요한 경우, `FINAL_REPORT`는 마일스톤 단위에 선택적으로 쓴다. 원본 v5와 기존 에이전트·스킬을 보존하고 새 저장소의 AGENTS와 활성 workflow에서 우선순위를 정한다.

## 09 · 일정과 완료 기준

착수 2026-12-11, 목표 2026-12-31, 일정 여유는 2027년 1월 초까지다. 특정 1월 마감일은 확정되지 않았다. 하루 평균 1–2시간을 예상하며 고정 공수보다 학습과 MVP 완성도를 우선한다. P0 동작, 핵심 테스트, 배포가 MVP 완료의 우선 기준이며 기능별 리뷰와 학습 검증은 개발 중 병행한다. P1은 P0 완료 및 팀원 리뷰 이후에 시작한다.

| 마일스톤 | 결과 |
| --- | --- |
| M0 | 저장소·하네스·골격·디자인 시스템·검증 설정 |
| M1 | 개발자가 API 조사 및 기술 검증 |
| M2 | 개발자가 도메인·아키텍처 설계 및 ADR 갱신 |
| M3 | 지역 선택과 정류장 검색 |
| M4 | 도착 정보 및 갱신 |
| M5 | 출발지·도보 경로·수동 대체 |
| M6 | 이동 시간 보정과 탑승 판정 |
| M7 | 오류·지연과 반응형 UI |
| M8 | 핵심 테스트·배포·회고 |

## 10 · Work 초기화 실행 범위

1. 이 문서를 Work에 제공한다. 지정된 Mac 경로·GitHub 대상·template 설정을 확인한다. 조건 충족 시 GitHub template으로 생성하고 지정 경로에 clone한다.
2. 새 저장소에서 `AGENTS.md`, `PRD.md`(ADR·로드맵), `docs/TECH_STACK.md`, 활성 agent workflow·단위 작업 안내를 개인 프로젝트용으로 갱신한다. 이 파일은 결정 시점의 인계 기록이다. 이후 정책·제품 요구사항·기술 스택은 각 소유 문서에서 관리한다.
3. Next.js App Router, TypeScript, React 19, Tailwind, TanStack Query v5, Zod를 설치한다. Node 22 이상, pnpm 10, Quiet Precision의 실제 버전·peer dependency와 잠금 파일을 확인한다. 기본 QueryClient와 Provider를 연결한다. `.env.example`은 플레이스홀더만 사용한다.
4. Structured Skeleton은 `src/app/{layout.tsx,page.tsx,globals.css,providers/}`, `src/views/home/`, `src/features/{search-stop,travel-time,boarding-decision}/`, `src/entities/{stop,arrival}/`, `src/shared/{ui,api,lib,config}/`다. 빈 디렉터리는 필요한 곳만 `.gitkeep`으로 보관한다. 제품 타입, API 엔드포인트, Mock 핸들러·fixture, Query Hook·커스텀 캐시, 상세 라우트와 제품 테스트는 개발자가 이후 작업에서 소유한다.
5. lockfile 설치, 개발 서버와 디자인 CSS·폰트, 스모크, 타입·린트·빌드를 검증한다. 초기화 커밋을 푸시하고 PR의 CI와 preview 결과를 확인한 뒤 사용자 승인을 기다린다. 결과에 명령·PR·배포 URL과 검증 공백을 포함한다.
