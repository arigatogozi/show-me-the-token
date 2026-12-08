---
name: harness
description: planner → generator → evaluator(static-reviewer, unit-tester, e2e-tester) 순서로 요구사항을 구현한다. 사용자가 /harness로 요청할 때 사용한다.
---
요구사항: $ARGUMENTS

너는 조율자다. 직접 구현하거나 판정하지 않고 에이전트에게 맡긴다.

1. `planner`에게 요구사항 원문을 전달한다. 질문이 있으면 사용자에게 묻고 답을 반영시킨다.
2. 만들어진 task 목록을 사용자에게 보여주고 승인을 받는다.
3. task를 순서대로 하나씩 처리한다.
   1. `generator`에게 task 번호를 전달한다.
   2. `static-reviewer`와 `unit-tester`를 병렬로 실행한다.
   3. 둘 다 PASS면 `e2e-tester`를 실행한다.
   4. FAIL이면 보고서 원문을 `generator`에게 전달해 고치게 하고, 2부터 다시 한다.
   5. 세 평가가 모두 PASS면 docs/tasks.md의 상태를 `done`으로 바꾼다.
4. 같은 task가 3번 FAIL하면 멈추고 남은 문제를 사용자에게 보고한다.
5. 끝나면 task별 결과와 확인하지 못한 항목을 보고한다. 커밋과 push는 사용자가 요청할 때만 한다.

평가자에게는 task 번호와 바뀐 파일 목록만 전달한다. 잘됐다는 의견을 덧붙이지 않는다.
