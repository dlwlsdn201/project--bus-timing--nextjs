# HUMAN_LED 단위 작업 절차

1. 개발자가 `TASK_PLAN.md`에 사용자 목표, 범위, 완료 기준을 작성하고 직접 설계한다.
2. 개발자가 구현한다. 핵심 도메인은 TDD를 적용하고 UI 테스트는 구현 후 작성한다.
3. 개발자가 관련 검사를 실행하고 `TASK_RESULT.md`에 결과와 검증 공백을 남긴다.
4. 기능 단위 작업이 완료되면 Codex가 diff, 완료 기준과 검증 증거를 검토한다. `REVIEW.md`에 Blocker·Major·Minor와 Why Question을 기록한다.
5. 개발자가 지적사항을 직접 수정하고 재검증한다. Why Question에 답하고 `RETROSPECTIVE.md`에 학습과 후속 행동을 기록한다.
6. 개발자가 [검증 명령](../TECH_STACK.md#검증-명령)을 실행하고 기능 단위 PR을 셀프 리뷰한 뒤 머지한다.

예외 수정 권한과 모드 전환은 [AGENTS.md](../../AGENTS.md)를 따른다.
