# Project Overview
- 사용자가 AI 토큰을 들여 3D 세계를 만들면, 쓴 토큰만큼 체급이 매겨지고 허브 공간에 그 세계로 들어가는 게이트가 생기는 플랫폼의 시연용 프로토타입이다.

# Tech Stack
- Vite (Vanilla JS, TypeScript 없음)
- 3D 허브	Three.js + OrbitControls
- 게이트 라벨	CSS2DRenderer (Three.js addons)
- 사이드바 UI	HTML + CSS (프레임워크 없음)
- 세계 실행	iframe srcdoc + sandbox="allow-scripts"
- 허브 → 세계 값 전달	postMessage
- 토큰 집계	Node.js 스크립트 (scripts/import-world.mjs)
- 세계 제작	저장소 밖 ~/ai-space-creators/<world-id>/world.html, Three.js는 jsdelivr CDN + importmap (0.187.0 고정)
- 가중 토큰	input + output + cacheWrite × 1.25 + cacheRead × 0.1 (이용자 세계 폴더의 기록만 집계, 서브에이전트 포함)
- 데이터	public/worlds.json + public/worlds/<id>/world.html (정적) + localStorage (공개 토글 상태)
- 배포	GitHub Pages 또는 Netlify (정적 호스팅)

# 폴더 구조
```
show_me_the_token/              플랫폼 개발 (이 저장소)
  src/                          허브
  scripts/                      import-world.mjs, inline-world.mjs
  tests/                        node:test
  public/worlds.json            세계 목록, 토큰, 체급 (import-world.mjs가 생성, 손으로 고치지 않음)
  public/worlds/<id>/world.html 가져온 세계 (결과물은 여기에만)
~/ai-space-creators/            이용자 (저장소 밖)
  CLAUDE.md                     세계 제작 규칙
  <world-id>/world.html         세계 원본
```

# 세계 만들기 규칙
- 세계는 `~/ai-space-creators/<world-id>/`에서 Claude Code를 실행해 만든다. 상세 규칙은 `~/ai-space-creators/CLAUDE.md`.
- 저장소 안에서는 세계를 만들거나 고치지 않는다. 원본을 고친 뒤 `import-world.mjs`로 다시 가져온다.
- 체급: light(라이트급) < 100,000 ≤ middle(미들급) < 1,000,000 ≤ heavy(헤비급), 가중 토큰 기준. 경계값은 `scripts/import-world.mjs` 맨 위 상수이며 **시연용 세계 측정 후 조정 가능한 임시값**이다.

# Constraints (rules)
- 서버와 API 키를 쓰지 않는다. 정적 웹 페이지만으로 동작해야 한다. 코드 어디에도 API 키를 넣지 않는다.
-  실시간 생성은 없다. 세계는 Claude Code(구독)로 미리 만든다.
- 토큰 수는 Claude Code 대화 기록에서 읽는다. 사용자 컴퓨터의 파일을 읽는 "자기 측정"이므로 화면에 그렇게 표시한다.
- 시연할 핵심 흐름 하나만 완성도 있게 만든다: 허브 → 게이트 입장 → 세계 구경 → 출구로 복귀.
- 범위 밖(만들지 않음): 로그인, 결제, 멀티플레이, 서버, 디스코드 연동, 시즌제, 실제 마켓.

## 작업 원칙
LLM의 흔한 코딩 실수를 줄이기 위한 행동 지침. 필요에 따라 프로젝트별 지침과 합쳐서 사용한다.

**트레이드오프:** 이 지침은 속도보다 신중함에 무게를 둔다. 사소한 작업은 판단껏 처리한다.

### 1. 코딩 전에 생각한다
**가정하지 않는다. 혼란을 숨기지 않는다. 트레이드오프를 드러낸다.**

구현하기 전에:
- 가정을 명시적으로 밝힌다. 불확실하면 묻는다.
- 해석이 여러 가지라면 모두 제시한다. 조용히 하나를 고르지 않는다.
- 더 단순한 방법이 있으면 말한다. 타당한 이유가 있으면 반대 의견을 낸다.
- 불분명한 것이 있으면 멈춘다. 무엇이 헷갈리는지 짚고, 묻는다.

### 2. 단순함 우선
**문제를 해결하는 최소한의 코드. 추측에 기반한 것은 넣지 않는다.**

- 요청받은 것 이상의 기능을 넣지 않는다.
- 한 번만 쓰는 코드에 추상화를 만들지 않는다.
- 요청받지 않은 "유연성"이나 "설정 가능성"을 넣지 않는다.
- 일어날 수 없는 상황에 대한 에러 처리를 하지 않는다.
- 200줄을 썼는데 50줄로 가능하다면 다시 쓴다.

스스로 묻는다: "시니어 엔지니어가 보면 지나치게 복잡하다고 할까?" 그렇다면 단순화한다.

### 3. 외과수술식 변경
**꼭 필요한 것만 건드린다. 자신이 어지른 것만 치운다.**

기존 코드를 수정할 때:
- 주변 코드, 주석, 포맷을 "개선"하지 않는다.
- 고장 나지 않은 것을 리팩터링하지 않는다.
- 자신이라면 다르게 하더라도 기존 스타일을 따른다.
- 관련 없는 죽은 코드를 발견하면 알린다. 삭제하지 않는다.

내 변경 때문에 쓰이지 않게 된 것이 생기면:
- **내** 변경으로 안 쓰게 된 import, 변수, 함수는 제거한다.
- 원래 있던 죽은 코드는 요청받지 않는 한 제거하지 않는다.

판단 기준: 변경된 모든 줄은 사용자의 요청으로 곧바로 설명할 수 있어야 한다.

### 4. 목표 기반 실행
**성공 기준을 정의한다. 검증될 때까지 반복한다.**

작업을 검증 가능한 목표로 바꾼다:
- "검증 추가" → "잘못된 입력에 대한 테스트를 작성하고, 통과시킨다"
- "버그 수정" → "버그를 재현하는 테스트를 작성하고, 통과시킨다"
- "X 리팩터링" → "변경 전후에 테스트가 통과하는지 확인한다"

여러 단계의 작업은 짧은 계획을 먼저 밝힌다:
```
1. [단계] → 확인: [점검 방법]
2. [단계] → 확인: [점검 방법]
3. [단계] → 확인: [점검 방법]
```

성공 기준이 분명하면 스스로 반복하며 진행할 수 있다. 기준이 약하면("작동하게 해줘") 계속 확인을 받아야 한다.

---

**이 지침이 잘 작동하고 있다는 신호:** diff의 불필요한 변경이 줄고, 과도한 복잡성 때문에 다시 쓰는 일이 줄고, 확인 질문이 실수한 뒤가 아니라 구현 전에 나온다.

# run commands
Node.js `^20.19.0 || >=22.12.0` 필요 (Vite 8 기준).

## 디펜던시 설치
```bash
npm ci   # package-lock.json 버전 그대로 설치 (three 0.187.0 고정, 세계의 CDN 버전과 같아야 함)
```

## 실행
```bash
node scripts/import-world.mjs ~/ai-space-creators/<world-id>   # 세계 가져오기 + 토큰 집계
npx vite                          # 개발 서버 (http://localhost:5173)
```

## 실행 테스트
```bash
node --test                                                                  # 단위 테스트 (tests/)
node --check scripts/import-world.mjs                                        # 스크립트 문법 검사
node -e "JSON.parse(require('fs').readFileSync('public/worlds.json','utf8'))"  # 데이터 형식 검사
npx vite build                                                               # 정적 빌드 (base는 vite.config.js)
npx vite preview                                                             # 빌드 결과 확인 (http://localhost:4173)
```

## 백업용 세계 (Three.js 내장)
```bash
node scripts/inline-world.mjs ~/ai-space-creators/<world-id>   # 그 폴더에 world.inline.html 생성
# 허브는 world.html만 가져온다. 백업을 쓰려면 world.inline.html을 world.html로 바꿔 다시 가져온다.
```

브라우저에서 직접 확인: 허브 → 게이트 입장 → 세계 구경 → 출구로 복귀, 콘솔 에러 없음.

# Agents
기능 개발은 `/harness <요구사항>`으로 한다: planner → generator → static-reviewer, unit-tester, e2e-tester (.claude/agents/).
