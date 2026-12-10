# Bus Timing 기술 스택 및 환경

설치 버전의 기준은 `package.json`과 `pnpm-lock.yaml`이다.

| 영역 | 선택 |
| --- | --- |
| 실행 환경 | Node.js 22.22.2+ 또는 24.15.0+ (각 메이저 내), pnpm 10 |
| 앱 | Next.js App Router, React 19, TypeScript strict |
| 스타일 | Tailwind CSS 4, Quiet Precision `@dev.leejinw/ui` |
| 서버 상태 | TanStack Query v5, 기본 QueryClient와 Provider |
| 검증 | Zod, ESLint, Vitest, RTL, MSW, Playwright |
| CI / 배포 | GitHub Actions, Vercel |

테스트 도구의 엔진 요구사항을 Node 최소 패치에 반영했다. [Quiet Precision](https://github.com/dlwlsdn201/dev.leejinw-design-system)의 공개 CSS와 폰트는 루트 레이아웃에서 가져온다. 초기화에는 환경 변수나 외부 서비스 연결이 필요하지 않다. 향후 환경 변수와 API 계약은 개발자가 결정한다.

## 검증 명령

| 명령 | 확인 범위 |
| --- | --- |
| `pnpm install --frozen-lockfile --strict-peer-dependencies` | 잠금 파일 설치와 동료 의존성 호환성 |
| `pnpm dev` | 개발 서버 홈 및 디자인 시스템 리소스 |
| `pnpm typecheck` | Next 라우트 타입 생성과 TypeScript 검사 |
| `pnpm lint` | ESLint 오류·경고 0건 |
| `pnpm test` | 인프라 스모크. 제품 테스트는 개발자가 작성 |
| `pnpm build` | 프로덕션 빌드 |
| `pnpm exec playwright install chromium` | Chromium 설치 |
| `pnpm test:e2e` | 별도 브라우저 스모크 |

CI는 잠금 파일 설치 후 typecheck, lint, test, build를 실행한다. Vercel 초기화 배포 대상은 PR preview다.
