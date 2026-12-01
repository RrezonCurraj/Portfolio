import {
  ACESFilmicToneMapping, DirectionalLight, ExtrudeGeometry, Group, Mesh,
  MeshPhysicalMaterial, PerspectiveCamera, PMREMGenerator, Scene, Vector2, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

const REST = { x: -.12, y: -.4, z: -.14 };

export function createEditorialSculpture(host: HTMLDivElement, logo: string) {
  const shapes = new SVGLoader().parse(logo).paths.flatMap(path => SVGLoader.createShapes(path));
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setClearColor(0, 0);
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, .1, 100);
  camera.position.z = 6.8;

  const room = new RoomEnvironment();
  const lighting = new PMREMGenerator(renderer);
  const reflections = lighting.fromScene(room, .012, .1, 100, { size: 128 });
  room.dispose();
  lighting.dispose();
  scene.environment = reflections.texture;

  const key = new DirectionalLight(0xfff0df, 2.3);
  key.position.set(-3, 3, 5);
  const rim = new DirectionalLight(0xd4f594, 3.2);
  rim.position.set(4, 1, -1);
  scene.add(key, rim);

  const geometry = toCreasedNormals(new ExtrudeGeometry(shapes, {
    depth: 7, bevelEnabled: true, bevelThickness: .85, bevelSize: .85, bevelSegments: 4,
    curveSegments: 20, steps: 1,
  }), Math.PI / 5);
  geometry.center();
  geometry.rotateX(Math.PI);
  geometry.scale(.079, .079, .079);
  // Smooth the curved rim while keeping the flat faces planar.
  const normals = geometry.getAttribute("normal");
  const positions = geometry.getAttribute("position");
  for (const { start, count, materialIndex } of geometry.groups) {
    if (materialIndex !== 0) continue;
    for (let vertex = start; vertex < start + count; vertex++) {
      normals.setXYZ(vertex, 0, 0, Math.sign(positions.getZ(vertex)));
    }
  }
  const face = new MeshPhysicalMaterial({
    color: 0xcfdfb7, metalness: .92, roughness: .17, clearcoat: .52, clearcoatRoughness: .16,
    envMapIntensity: 1.45,
  });
  const edge = new MeshPhysicalMaterial({
    color: 0xa4cf60, metalness: .76, roughness: .23, clearcoat: .6, envMapIntensity: 1.55,
  });
  const sculpture = new Group();
  sculpture.add(new Mesh(geometry, [face, edge]));
  scene.add(sculpture);
  sculpture.rotation.set(REST.x, REST.y, REST.z);

  const target = new Vector2(REST.x, REST.y);
  let frame = 0;
  let visible = true;
  let reduced = false;
  let disposed = false;
  let renderWidth = 0;
  let renderHeight = 0;

  function draw() {
    if (disposed || !visible || document.hidden) return;
    renderer.render(scene, camera);
  }

  function renderFrame() {
    frame = 0;
    const rotation = sculpture.rotation;
    const dx = target.x - rotation.x;
    const dy = target.y - rotation.y;
    const moving = Math.abs(dx) > .001 || Math.abs(dy) > .001;
    rotation.x = moving ? rotation.x + dx * .15 : target.x;
    rotation.y = moving ? rotation.y + dy * .15 : target.y;
    draw();
    if (moving) schedule();
  }

  function schedule() {
    if (!frame && visible && !document.hidden && !disposed) frame = requestAnimationFrame(renderFrame);
  }

  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height || (width === renderWidth && height === renderHeight)) return;
    renderWidth = width;
    renderHeight = height;
    camera.aspect = width / height;
    camera.position.z = 6.8 * Math.max(1, .9 / camera.aspect);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  }

  function setTarget(x: number, y: number) {
    target.set(REST.x - y * .31, REST.y + x * .58);
    if (reduced) {
      sculpture.rotation.x = REST.x;
      sculpture.rotation.y = REST.y;
      draw();
    } else {
      schedule();
    }
  }

  resize();
  host.appendChild(renderer.domElement);

  return {
    move(x: number, y: number) {
      if (!reduced) setTarget(x, y);
    },
    reset() {
      setTarget(0, 0);
    },
    resize,
    setVisible(next: boolean) {
      if (visible === next) return;
      visible = next;
      if (visible) draw();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
        target.set(REST.x, REST.y);
        sculpture.rotation.set(REST.x, REST.y, REST.z);
      }
    },
    setReducedMotion(next: boolean) {
      reduced = next;
      if (next) {
        cancelAnimationFrame(frame);
        frame = 0;
        setTarget(0, 0);
      }
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      geometry.dispose();
      face.dispose();
      edge.dispose();
      reflections.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
