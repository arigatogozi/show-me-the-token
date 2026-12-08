# 세계 제작 규칙
이 폴더 아래에서는 세계를 만든다. 상위 CLAUDE.md의 허브 개발용 내용(Tech Stack, run commands)은 세계에 적용하지 않는다.

## 작업 위치
- 세계 하나는 `worlds/<id>/` 폴더 하나다. `<id>`는 영문 소문자, 숫자, `-`만 쓴다.
- Claude Code는 반드시 `worlds/<id>/` 폴더에서 실행한다. 다른 곳에서 만든 토큰은 집계되지 않는다.
- 자기 폴더 밖의 파일은 수정하지 않는다.

## 파일
- `index.html` 하나로 완결한다. 별도 JS, CSS, 이미지 파일을 두지 않는다.
- `<title>`이 게이트에 표시되는 이름이다.
- `<script type="module">`은 하나만 둔다.

## 실행 환경: iframe srcdoc + sandbox="allow-scripts"
- localStorage, 쿠키, 팝업, 폼 전송, 상대 경로 파일 읽기를 쓰지 않는다.
- API 키를 넣지 않는다. 외부 요청은 아래 Three.js CDN만 허용한다.

## Three.js
버전을 바꾸지 않는다.
```html
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"
} }
</script>
```

## 허브와의 통신
1. 세계가 준비되면 `parent.postMessage('ready', '*')`
2. 허브가 `{ type: 'hat', color: '#rrggbb' }`를 보낸다. `e.source === parent`를 확인하고 모자를 씌운다.
3. 세계가 `parent.postMessage('received', '*')`

`worlds/test-cube/index.html`이 동작하는 예시다.

## 출구
출구 버튼은 허브가 화면 오른쪽 위에 그린다. 그 자리에는 아무것도 두지 않는다.
