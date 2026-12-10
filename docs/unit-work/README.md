# 단위 작업 시작 가이드

[공통 PROCESS.md](PROCESS.md)는 이 프로젝트의 계획·구현·검증·종료 절차를 정의합니다. [v5 원본 템플릿](../template-harness-docs-v5/)에서 상태 문서를 복사해 티켓별로 사용합니다.

1. 티켓 번호나 키를 확인합니다. 예를 들어 `#142`는 `142`, `FE-142`는 `FE-142`를 폴더명으로 씁니다. 티켓 없이 진행하는 작업에는 충돌하지 않는 작업 ID를 정합니다.
2. 저장소 루트에서 해당 폴더를 만듭니다. 이미 폴더가 있으면 기존 문서를 열어 작업을 이어갑니다.

```bash
ticket=FE-142
template=docs/template-harness-docs-v5
work_dir="docs/unit-work/$ticket"

mkdir "$work_dir" &&
  cp "$template"/{TASK_PLAN,TASK_RESULT,DECISION_REQUEST,REVIEW}.md "$work_dir/"
```

3. `TASK_PLAN.md`에 원문, 작업 범위, 완료 기준을 기록합니다. 팀에 공유할 요청이나 PR에는 이 티켓 폴더를 연결합니다.
4. 회고할 교훈이 생기면 `RETROSPECTIVE.md`, 책임자용 최종 보고서가 필요하면 `FINAL_REPORT.md`를 [v5 원본](../template-harness-docs-v5/)에서 추가로 복사합니다.
5. 작업이 끝나면 계획·결과·리뷰를 티켓 폴더에 그대로 보관합니다. 이후 작업은 별도 티켓 폴더에서 시작합니다.

`PROCESS.md`는 상위 폴더에서 공유합니다. Codex 단독 작업에는 [Codex 전용 절차](../template-harness-docs-v5/PROCESS_only_codex.md)를 함께 참고합니다. 제품 요구사항은 루트 [PRD.md](../../PRD.md), 프로젝트에 남길 교훈은 [프로젝트 회고](../RETROSPECTIVE.md)를 사용합니다.
