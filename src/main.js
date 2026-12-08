import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import './style.css';

const $ = (id) => document.getElementById(id);
const check = (text) => $('checks').append(Object.assign(document.createElement('li'), { textContent: `✅ ${text}` }));

const load = (path) => fetch(`${import.meta.env.BASE_URL}${path}`);
const [world] = await (await load('worlds.json')).json();
const worldHtml = await (await load(`worlds/${world.id}/world.html`)).text();
const className = { light: '라이트급', middle: '미들급', heavy: '헤비급' }[world.class];
$('tokens').textContent = `${world.name}: ${className} (${world.tokens.weighted.toLocaleString()} 가중 토큰)`;
check('worlds.json');

$('public').checked = localStorage.getItem('public') === 'true';
$('public').onchange = (e) => localStorage.setItem('public', e.target.checked);
check('localStorage');

const hub = $('hub');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, hub.clientWidth / hub.clientHeight, 0.1, 100);
camera.position.set(0, 2, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
const labels = new CSS2DRenderer();
for (const r of [renderer, labels]) {
  r.setSize(hub.clientWidth, hub.clientHeight);
  hub.append(r.domElement);
}
check('Three.js');

// 라벨 레이어에 컨트롤을 붙이면 pointer capture 때문에 게이트 버튼이 클릭되지 않는다.
labels.domElement.style.pointerEvents = 'none';
const controls = new OrbitControls(camera, renderer.domElement);
check('OrbitControls');

const gate = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.15, 16, 64), new THREE.MeshNormalMaterial());
scene.add(gate);

const button = Object.assign(document.createElement('button'), { className: 'gate-label', textContent: `[${className}] ${world.name} 입장` });
gate.add(new CSS2DObject(button));
check('CSS2DRenderer');

button.onclick = () => {
  $('world').hidden = false;
  $('frame').srcdoc = worldHtml;
};
$('exit').onclick = () => {
  $('world').hidden = true;
  $('frame').srcdoc = '';
};

let roundTripChecked = false;

// sandbox iframe은 origin이 'null'이라 targetOrigin은 '*', 발신자는 source로 확인한다.
addEventListener('message', (e) => {
  if (e.source !== $('frame').contentWindow) return;
  if (e.data === 'ready') e.source.postMessage({ type: 'hat', color: '#ffcc00' }, '*');
  if (e.data === 'received' && !roundTripChecked) {
    roundTripChecked = true;
    check('iframe sandbox + postMessage 왕복');
  }
});

addEventListener('resize', () => {
  camera.aspect = hub.clientWidth / hub.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(hub.clientWidth, hub.clientHeight);
  labels.setSize(hub.clientWidth, hub.clientHeight);
});

renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
  labels.render(scene, camera);
});
