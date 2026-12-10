# Bus Timing

울산·부산 버스 도착 예상 시간과 정류장까지의 이동 시간을 바탕으로 출발 시점을 판단하는 개인 스터디 프로젝트입니다. 현재 단계는 M0 초기화입니다.

## 실행

nvm 사용자는 `nvm use`로 검증한 Node.js 버전을 선택할 수 있습니다. Node.js와 pnpm 버전은 [기술 스택](docs/TECH_STACK.md)을 참고하세요.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 엽니다.

## 프로젝트 문서

- [프로젝트 인계](PROJECT_HANDOFF.md)
- [제품 요구사항, ADR 및 로드맵](PRD.md)
- [HUMAN_LED 운영 정책](AGENTS.md)
- [기술 스택 및 검증 명령](docs/TECH_STACK.md)
- [단위 작업 절차](docs/unit-work/PROCESS.md)

초기 구조는 [Agentic Dev Project 템플릿](https://github.com/dlwlsdn201/template--agentic-dev-project)에서 시작했으며 v5 원본은 `docs/template-harness-docs-v5/`에 있습니다.
