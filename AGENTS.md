# Bus Timing 에이전트 지침

Bus Timing은 울산·부산 실시간 버스 정보로 개인의 출발 시점을 판단하는 스터디 프로젝트다. 기본 개발 모드는 **HUMAN_LED**다.

## 우선순위와 범위

1. 사용자의 명시 요청
2. 이 문서와 프로젝트 전용 [에이전트 workflow](.rules/agent-workflow.mdc), [활성 단위 작업 절차](docs/unit-work/PROCESS.md)
3. 해당 작업의 `TASK_PLAN.md` 및 [PRD](PRD.md)
4. 상위 지침과 호환되는 `.rules/`, `.agents/`, `.skills/`와 코드 컨벤션

`TASK_PLAN.md`는 단위 작업의 범위와 완료 기준을 정의한다. 환경은 [TECH_STACK.md](docs/TECH_STACK.md), Git은 [git-convention.mdc](.rules/git-convention.mdc)를 따른다. v5 원본과 공통 템플릿은 재사용 참고 자료다. 그 안의 자동 구현·수정 및 역할 규칙보다 이 문서가 우선한다.

## 사람과 Codex의 역할

- 개발자는 API 조사·기술 검증, 모델·아키텍처, 기능 구현, 테스트, 수정, 셀프 리뷰와 머지를 담당한다.
- Codex Level 3은 개념 설명, 의사코드, 최소 학습 예제, 기능 완료 시 diff와 완료 기준 리뷰, Why Question과 회고 보조까지 허용한다.
- Codex의 제품 파일 수정은 사용자가 대상과 범위를 명시해 승인한 예외에 한한다. 자동 구현·수정 루프와 API 조사·호출·키 발급 대행을 금지한다. 모드 전환은 사용자 명시 승인이 필요하다.
- 최초 초기화의 예외 권한은 [PROJECT_HANDOFF.md](PROJECT_HANDOFF.md)에 기록한다. 초기화 PR을 준비하면 이 권한은 종료된다.

## 제품 코드 규칙 적용

- `src/app`은 Next.js 라우트·레이아웃·조합 전용이다. 템플릿의 FSD `pages`는 여기서 `src/views`에 해당한다. 레이어 하향 의존, 슬라이스 간 cross-import 금지, 공개 진입점을 지킨다.
- 활성 스택은 package.json과 기술 스택 문서를 따른다. 일반 템플릿의 도구·응답 예시는 이 프로젝트의 API 계약 또는 도메인 모델을 확정하지 않는다. React Compiler는 활성화하지 않았다.
- 공개 저장소에는 실제 키나 개인 주소를 넣지 않는다.

## 단위 작업 문서

| 문서 | 담당 |
| --- | --- |
| TASK_PLAN | 개발자가 범위·완료 기준 작성 |
| TASK_RESULT | 개발자가 검증 명령·결과·공백 기록 |
| REVIEW | Codex가 근거·심각도·Why Question 기록. 개발자가 셀프 리뷰로 최종 판단 |
| RETROSPECTIVE | 개발자가 학습·설계 근거·후속 행동 기록. Codex 보조 가능 |
| DECISION_REQUEST | 결정이 필요한 경우 선택적으로 기록 |
| FINAL_REPORT | 마일스톤 단위로 선택적으로 기록 |
