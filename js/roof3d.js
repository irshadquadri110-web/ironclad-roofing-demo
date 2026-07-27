import * as THREE from './vendor/three.module.min.js';

/**
 * Ironclad Roofing Co. — Interactive 3D Roof System
 * An exploded-view diagram of what actually protects the home:
 * shingle -> underlayment -> decking -> trusses -> insulation -> drywall.
 * Drag to rotate. Tap/click a layer to read what it does.
 */

const LAYERS = [
  {
    key: 'shingle',
    name: 'Class 4 Impact Shingle',
    desc: 'The outer armor. Rated to resist hail up to 2" without fracturing — our standard install, not an upsell.',
    color: 0x232019,
    edge: 0xE8C766,
    y: 4.2,
    depth: 0.16
  },
  {
    key: 'underlayment',
    name: 'Synthetic Underlayment',
    desc: 'A waterproof secondary barrier beneath the shingle, so wind-driven rain still can\'t reach your deck.',
    color: 0x3A3F44,
    edge: 0x9aa0a6,
    y: 3.15,
    depth: 0.1
  },
  {
    key: 'decking',
    name: 'Roof Decking',
    desc: 'Structural plywood or OSB sheathing — the surface everything above is fastened to. We check every sheet for rot before re-covering it.',
    color: 0xb98a4e,
    edge: 0xE8C766,
    y: 2.05,
    depth: 0.22
  },
  {
    key: 'trusses',
    name: 'Rafters & Trusses',
    desc: 'The skeleton bearing the load of the entire system. Inspected for sag or storm stress on every job.',
    color: 0x7a5a34,
    edge: 0xE8C766,
    y: 0.85,
    depth: 0.3,
    isTruss: true
  },
  {
    key: 'insulation',
    name: 'Attic Insulation',
    desc: 'Proper R-value here is what keeps a 130&deg;F attic from becoming your air conditioner\'s worst enemy.',
    color: 0xE8C766,
    edge: 0xE8C766,
    y: -0.35,
    depth: 0.35,
    opacity: 0.35
  },
  {
    key: 'drywall',
    name: 'Ceiling Drywall',
    desc: 'Where your living space begins. Everything above it is what we\'re really selling you: peace of mind.',
    color: 0xF2EEE3,
    edge: 0xC9A227,
    y: -1.5,
    depth: 0.14
  }
];

export function initRoof3D(container, panelEl) {
  if (!container || !window.WebGLRenderingContext) return null;

  let width = container.clientWidth;
  let height = container.clientHeight;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  camera.position.set(6.2, 3.4, 7.4);
  camera.lookAt(0, 1.2, 0);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  container.appendChild(renderer.domElement);

  // Lighting
  scene.add(new THREE.AmbientLight(0xfff2d6, 0.55));
  const key = new THREE.DirectionalLight(0xfff2d6, 1.1);
  key.position.set(5, 8, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xE8C766, 0.5);
  rim.position.set(-6, 2, -4);
  scene.add(rim);

  const group = new THREE.Group();
  scene.add(group);

  const PLANE_W = 4.2;
  const PLANE_D = 2.7;

  const meshes = [];

  LAYERS.forEach((layer) => {
    let mesh;
    if (layer.isTruss) {
      // Represent trusses as a simple lattice of bars rather than a solid slab
      const trussGroup = new THREE.Group();
      const barMat = new THREE.MeshStandardMaterial({
        color: layer.color,
        roughness: 0.75,
        metalness: 0.05
      });
      const barCount = 6;
      for (let i = 0; i < barCount; i++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, layer.depth, PLANE_D), barMat);
        bar.position.x = -PLANE_W / 2 + (i / (barCount - 1)) * PLANE_W;
        trussGroup.add(bar);
      }
      const rail = new THREE.Mesh(new THREE.BoxGeometry(PLANE_W, layer.depth * 0.6, 0.12), barMat);
      rail.position.z = PLANE_D / 2 - 0.1;
      trussGroup.add(rail);
      const rail2 = rail.clone();
      rail2.position.z = -(PLANE_D / 2 - 0.1);
      trussGroup.add(rail2);
      trussGroup.position.y = layer.y;
      trussGroup.userData.layer = layer;
      trussGroup.children.forEach((c) => (c.userData.layer = layer));
      group.add(trussGroup);
      meshes.push({ obj: trussGroup, layer });
      return;
    }

    const geo = new THREE.BoxGeometry(PLANE_W, layer.depth, PLANE_D);
    const mat = new THREE.MeshStandardMaterial({
      color: layer.color,
      roughness: 0.6,
      metalness: layer.key === 'shingle' ? 0.25 : 0.1,
      transparent: !!layer.opacity,
      opacity: layer.opacity || 1
    });
    mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = layer.y;
    mesh.userData.layer = layer;

    // thin edge highlight
    const edgeGeo = new THREE.EdgesGeometry(geo);
    const edgeMat = new THREE.LineBasicMaterial({ color: layer.edge, transparent: true, opacity: 0.5 });
    const edges = new THREE.LineSegments(edgeGeo, edgeMat);
    mesh.add(edges);

    group.add(mesh);
    meshes.push({ obj: mesh, layer });
  });

  group.position.y = -1.2;

  // ---- Interaction: drag to rotate, tap to select ----
  let isDragging = false;
  let lastX = 0;
  let velocity = 0.003;
  let userInteractedAt = 0;
  let activeKey = null;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function setActive(key) {
    activeKey = key;
    meshes.forEach(({ obj, layer }) => {
      const isActive = key && layer.key === key;
      const targetScale = isActive ? 1.06 : 1;
      obj.scale.set(targetScale, targetScale, targetScale);
      const dim = key && !isActive ? 0.35 : 1;
      if (obj.material) {
        obj.material.emissive = new THREE.Color(isActive ? 0xE8C766 : 0x000000);
        obj.material.emissiveIntensity = isActive ? 0.28 : 0;
        obj.material.opacity = (layer.opacity || 1) * (key ? dim : 1) + (isActive ? (1 - (layer.opacity || 1)) : 0);
      } else if (obj.children) {
        obj.children.forEach((c) => {
          if (c.material && c.material.color) {
            c.material.emissive = new THREE.Color(isActive ? 0xE8C766 : 0x000000);
            c.material.emissiveIntensity = isActive ? 0.28 : 0;
          }
        });
      }
    });

    if (panelEl) {
      if (!key) {
        panelEl.innerHTML =
          '<span class="roof3d__hint">Drag to rotate &middot; tap a layer to learn what it does</span>';
      } else {
        const l = LAYERS.find((x) => x.key === key);
        panelEl.innerHTML =
          '<strong>' + l.name + '</strong><p>' + l.desc + '</p>';
      }
    }
  }
  setActive(null);

  function pickAt(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const all = [];
    meshes.forEach(({ obj }) => {
      if (obj.isMesh) all.push(obj);
      else if (obj.children) all.push(...obj.children);
    });
    const hits = raycaster.intersectObjects(all, false);
    if (hits.length) {
      const hit = hits[0].object;
      const layer = hit.userData.layer || (hit.parent && hit.parent.userData.layer);
      return layer ? layer.key : null;
    }
    return null;
  }

  function onDown(x, y) {
    isDragging = true;
    lastX = x;
    userInteractedAt = performance.now();
  }
  function onMove(x, y) {
    if (!isDragging) return;
    const dx = x - lastX;
    lastX = x;
    group.rotation.y += dx * 0.008;
    velocity = 0;
    userInteractedAt = performance.now();
  }
  function onUp(x, y, moved) {
    isDragging = false;
    if (!moved) {
      const key = pickAt(x, y);
      setActive(key === activeKey ? null : key);
    }
  }

  let downX = 0, downY = 0, totalMove = 0;
  const dom = renderer.domElement;
  dom.style.touchAction = 'none';
  dom.style.cursor = 'grab';

  dom.addEventListener('pointerdown', (e) => {
    downX = e.clientX; downY = e.clientY; totalMove = 0;
    dom.style.cursor = 'grabbing';
    onDown(e.clientX, e.clientY);
  });
  window.addEventListener('pointermove', (e) => {
    if (isDragging) {
      totalMove += Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY);
      onMove(e.clientX, e.clientY);
    }
  });
  window.addEventListener('pointerup', (e) => {
    if (isDragging) {
      dom.style.cursor = 'grab';
      onUp(e.clientX, e.clientY, totalMove > 6);
    }
  });

  // Resize handling
  function resize() {
    width = container.clientWidth;
    height = container.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  // Render loop
  let raf;
  function animate() {
    raf = requestAnimationFrame(animate);
    const idle = performance.now() - userInteractedAt > 1600;
    if (idle && !isDragging) {
      group.rotation.y += velocity;
    }
    renderer.render(scene, camera);
  }
  animate();

  return {
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
      if (dom.parentNode) dom.parentNode.removeChild(dom);
    }
  };
}
