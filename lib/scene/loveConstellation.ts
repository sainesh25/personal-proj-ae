import * as THREE from "three";

import { CONSTELLATION_STARS } from "./constellationStars";

export function mountConstellation(host: HTMLDivElement) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0, 0);
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, 0.1, 20);
  camera.position.z = 4;

  const geometry = new THREE.OctahedronGeometry(0.035);
  const litMaterial = new THREE.MeshNormalMaterial();
  const stars = CONSTELLATION_STARS.map(({ x, y }) => {
    const star = new THREE.Mesh(geometry, litMaterial);
    star.position.set(x, -y, 0.08);
    star.rotation.set(0.4, 0.5, 0.3);
    scene.add(star);
    return star;
  });

  const curve = new THREE.Path();
  curve.moveTo(0.5, -0.39);
  curve.bezierCurveTo(0.35, -0.05, 0.08, -0.23, 0.23, -0.47);
  curve.quadraticCurveTo(0.33, -0.64, 0.5, -0.78);
  curve.quadraticCurveTo(0.67, -0.64, 0.77, -0.47);
  curve.bezierCurveTo(0.92, -0.23, 0.65, -0.05, 0.5, -0.39);
  const outlineGeometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(18));
  const outlineMaterial = new THREE.LineBasicMaterial({ color: "#ffa6d0" });
  const outline = new THREE.Line(outlineGeometry, outlineMaterial);
  scene.add(outline);

  const render = () => renderer.render(scene, camera);
  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    stars.forEach((star) => star.scale.set(1, width / height, 1));
    renderer.setSize(width, height, false);
    render();
  });
  resize.observe(host);

  return {
    draw(opened: readonly number[]) {
      stars.forEach((star, index) => {
        star.visible = opened.includes(index);
      });
      outline.visible = opened.length === stars.length;
      render();
    },
    dispose() {
      resize.disconnect();
      geometry.dispose();
      litMaterial.dispose();
      outlineGeometry.dispose();
      outlineMaterial.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
