import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  OrbitControls,
  PerspectiveCamera,
} from "@react-three/drei";
import { useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useScene } from "../store/scene";
import type { ComponentId } from "../data/appliances";

// Wrap each piece with shared pointer behavior so the scene and library select the same part.
function Part({
  id,
  children,
  position = [0, 0, 0],
}: {
  id: ComponentId;
  children: ReactNode;
  position?: [number, number, number];
}) {
  const selected = useScene((s) => s.selected === id);
  const select = useScene((s) => s.select);
  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        select(id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {children}
      <mesh visible={false}>
        <sphereGeometry args={[0.01]} />
        <meshBasicMaterial color={selected ? "#75a58b" : "white"} />
      </mesh>
    </group>
  );
}
// Selection changes the material color without altering the underlying appliance data.
function Material({
  id,
  color,
  metalness = 0,
}: {
  id: ComponentId;
  color: string;
  metalness?: number;
}) {
  const selected = useScene((s) => s.selected === id);
  return (
    <meshStandardMaterial
      color={selected ? "#88b69d" : color}
      metalness={metalness}
      roughness={0.42}
    />
  );
}
// Radial wires and concentric rings approximate a grille without an external model.
function Grille({ id, z }: { id: "front-grille" | "rear-grille"; z: number }) {
  const wires = [];
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    wires.push(
      <mesh key={i} rotation={[0, 0, a]}>
        <boxGeometry args={[0.012, 2.65, 0.012]} />
        <Material id={id} color="#d6ddd9" metalness={0.5} />
      </mesh>,
    );
  }
  return (
    <Part id={id} position={[0, 3.35, z]}>
      {wires}
      {[0.45, 0.82, 1.17, 1.34].map((r) => (
        <mesh key={r}>
          <torusGeometry args={[r, 0.016, 8, 80]} />
          <Material id={id} color="#b8c5be" metalness={0.5} />
        </mesh>
      ))}
    </Part>
  );
}
// Rotate the blade group every frame; speed values are visual, not measured RPM.
function Blades({ z }: { z: number }) {
  const ref = useRef<THREE.Group>(null);
  const speed = useScene((s) => s.speed);
  useFrame((_, delta) => {
    if (ref.current)
      ref.current.rotation.z -=
        delta * { off: 0, low: 2, medium: 4, high: 7 }[speed];
  });
  return (
    <Part id="blades" position={[0, 3.35, z]}>
      <group ref={ref}>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
            <mesh
              position={[0, 0.62, 0]}
              rotation={[0, 0, -0.22]}
              scale={[0.32, 0.77, 0.07]}
            >
              <sphereGeometry args={[1, 32, 20]} />
              <Material id="blades" color="#9ebbb1" />
            </mesh>
          </group>
        ))}
        <mesh>
          <sphereGeometry args={[0.23, 32, 20]} />
          <Material id="blades" color="#708e82" />
        </mesh>
      </group>
    </Part>
  );
}
// Exploded offsets separate the head components along the fan’s front-to-back axis.
function Fan() {
  const e = useScene((s) => s.exploded);
  return (
    <group>
      <Part id="base" position={[0, 0.13, 0]}>
        <mesh>
          <cylinderGeometry args={[0.86, 1, 0.22, 64]} />
          <Material id="base" color="#e8ece9" />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.62, 0.8, 0.08, 64]} />
          <Material id="base" color="#d5ddd8" />
        </mesh>
      </Part>
      <Part id="stand" position={[0, 1.25, 0]}>
        <mesh>
          <cylinderGeometry args={[0.095, 0.13, 2.15, 32]} />
          <Material id="stand" color="#cad3ce" metalness={0.4} />
        </mesh>
        <mesh position={[0, -0.65, 0]}>
          <cylinderGeometry args={[0.16, 0.18, 0.9, 32]} />
          <Material id="stand" color="#e6ebe7" />
        </mesh>
      </Part>
      <Part id="controls" position={[0, 0.42, 0.48]}>
        <mesh rotation={[-0.35, 0, 0]}>
          <boxGeometry args={[0.52, 0.16, 0.28]} />
          <Material id="controls" color="#9caf9f" />
        </mesh>
        {[-0.16, -0.05, 0.06, 0.17].map((x) => (
          <mesh key={x} position={[x, 0.09, 0.02]}>
            <sphereGeometry args={[0.035, 16, 12]} />
            <Material id="controls" color="#f7faf8" />
          </mesh>
        ))}
      </Part>
      <Part id="motor-housing" position={[0, 3.35, -0.38 - e * 0.55]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.39, 0.33, 0.65, 48]} />
          <Material id="motor-housing" color="#dce4df" />
        </mesh>
      </Part>
      <Part id="motor-assembly" position={[0, 3.35, -0.18 - e * 0.22]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.27, 0.27, 0.35, 32]} />
          <Material id="motor-assembly" color="#81948a" metalness={0.5} />
        </mesh>
      </Part>
      <Part id="shaft" position={[0, 3.35, 0.08 + e * 0.2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.065, 0.065, 0.7, 24]} />
          <Material id="shaft" color="#8c9992" metalness={0.7} />
        </mesh>
      </Part>
      <Grille id="rear-grille" z={-0.17 - e * 0.35} />
      <Blades z={0.12 + e * 0.4} />
      <Grille id="front-grille" z={0.31 + e * 0.9} />
    </group>
  );
}
// Own the camera and lighting here so application UI remains independent of Three.js.
export default function FanScene() {
  const key = useScene((s) => s.cameraKey);
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      onPointerMissed={() => useScene.getState().select(null)}
    >
      <color attach="background" args={["#eef2ee"]} />
      <PerspectiveCamera
        key={key}
        makeDefault
        position={[5, 4.1, 7]}
        fov={35}
      />
      <ambientLight intensity={1.5} />
      <directionalLight position={[4, 8, 5]} intensity={2} castShadow />
      <Fan />
      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={0.18}
        scale={10}
        blur={2.5}
        far={4}
      />
      <OrbitControls
        key={"controls" + key}
        makeDefault
        target={[0, 2.1, 0]}
        minDistance={4}
        maxDistance={14}
      />
    </Canvas>
  );
}
