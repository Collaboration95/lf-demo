// The SO-101 arm as a three.js group, posed from joint angles that were recorded on the day.
//
//   import * as THREE from "../shared/three.module.min.js";
//   const arm = await loadArm(THREE, { shell: 0xf4f1e8, servo: 0x2b2d33, finger: 0xff5d5f });
//   scene.add(arm.group);
//   arm.pose([pan, lift, elbow, flex, roll], jaw)   // all in degrees
//
// The table is y = 0. The arm reaches towards -x. Units are metres: it stands about 0.4 tall and reaches about 0.4.
export async function loadArm(THREE, { shell = 0xe4e1d9, servo = 0x34383e, finger = 0x212326, material } = {}) {
  const here = new URL("./arm/", import.meta.url);
  const [spec, bin] = await Promise.all([fetch(new URL("arm.json", here)).then((r) => r.json()), fetch(new URL("arm.bin", here)).then((r) => r.arrayBuffer())]);
  const make = material ?? ((color, role) => new THREE.MeshStandardMaterial({ color, roughness: role === "finger" ? 0.7 : 0.45, metalness: role === "servo" ? 0.3 : 0 }));
  const mats = { shell: make(shell, "shell"), servo: make(servo, "servo"), finger: make(finger, "finger") };
  const geo = new Map(spec.parts.map((p) => {
    const q = new Uint16Array(bin, p.v, p.vertices * 3), idx = new (p.wide ? Uint32Array : Uint16Array)(bin, p.i, p.indices);
    const pos = new Float32Array(p.indices * 3);
    for (let k = 0; k < p.indices; k++) for (let a = 0; a < 3; a++) pos[k * 3 + a] = p.lo[a] + (q[idx[k] * 3 + a] / 65535) * (p.hi[a] - p.lo[a]);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    creased(g);
    return [p.file, g];
  }));
  const place = (o, { xyz, rpy }) => { o.position.fromArray(xyz); o.rotation.set(...rpy, "ZYX"); };
  const links = Object.fromEntries(Object.keys(spec.links).map((n) => [n, new THREE.Group()])), turn = {};
  for (const j of spec.joints) {
    const frame = new THREE.Group(), child = links[j.child], axis = new THREE.Vector3(...j.axis);
    links[j.parent].add(frame); place(frame, j); frame.add(child);
    turn[j.name] = (deg) => child.quaternion.setFromAxisAngle(axis, (deg * Math.PI) / 180);
  }
  for (const [name, visuals] of Object.entries(spec.links)) for (const v of visuals) {
    const role = !v.file ? "servo" : v.file.includes("finger") ? "finger" : v.file.includes("sts3215") ? "servo" : "shell";
    const m = new THREE.Mesh(v.file ? geo.get(v.file) : new THREE.BoxGeometry(...v.box), mats[role]);
    m.castShadow = m.receiveShadow = true; m.userData.role = role; place(m, v); links[name].add(m);
  }
  const group = links.base_link, names = ["shoulder_pan", "shoulder_lift", "elbow_flex", "wrist_flex", "wrist_roll"];
  group.rotation.set(-Math.PI / 2, 0, Math.PI, "YXZ");
  return {
    group, links, materials: mats,
    pose(joints, jaw = 20) { names.forEach((n, i) => turn[n](joints[i])); turn.gripper(jaw); },
    /** Where the fingertips are, in world space. */
    tip(target = new THREE.Vector3()) { group.updateWorldMatrix(true, true); return links.gripper_frame_link.getWorldPosition(target); },
  };

  // Smooth shading inside 35 degrees, a crisp edge beyond it.
  function creased(g) {
    const p = g.attributes.position.array, n = new Float32Array(p.length), faces = new Map(), F = [];
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    const key = (i) => `${Math.round(p[i] * 2e4)},${Math.round(p[i + 1] * 2e4)},${Math.round(p[i + 2] * 2e4)}`;
    for (let i = 0; i < p.length; i += 9) {
      a.fromArray(p, i); b.fromArray(p, i + 3); c.fromArray(p, i + 6);
      F.push(c.sub(b).cross(a.sub(b)).clone());
      for (let k = 0; k < 3; k++) { const q = key(i + k * 3); (faces.get(q) ?? faces.set(q, []).get(q)).push(F.length - 1); }
    }
    const unit = F.map((f) => f.clone().normalize()), cos = Math.cos((35 * Math.PI) / 180);
    for (let i = 0; i < p.length; i += 3) {
      const own = unit[Math.floor(i / 9)];
      a.set(0, 0, 0);
      for (const f of faces.get(key(i))) if (unit[f].dot(own) > cos) a.add(F[f]);
      a.normalize().toArray(n, i);
    }
    g.setAttribute("normal", new THREE.BufferAttribute(n, 3));
  }
}
