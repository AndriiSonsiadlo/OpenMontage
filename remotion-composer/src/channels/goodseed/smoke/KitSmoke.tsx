// M2 check: a new scene built only from the GoodSeed kit, with no pilot story
// code. If this renders, the kit works on its own.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import { Film, drawPerson, drawDog, DOG_W, FATHER } from "../kit";

export const KIT_SMOKE_FRAMES = 60;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const stateAt = (f: number) => {
  const t = f / KIT_SMOKE_FRAMES;
  const shot = {
    set: "country",
    light: "golden",
    cam: { pos: [-18.6, 1.5, lerp(-2.6, -3.2, t)], look: [-19.0, 1.1, -7.0], fov: 44 },
    actors: [
      { key: `father|${f}`, draw: (p: any) => drawPerson(p, FATHER, { mode: "walk", phase: f * 0.12, expr: "joy", facing: 1 }), x: lerp(-20.2, -19.4, t), y: 0, z: -7.0 },
      { key: `dog|${f}`, draw: (p: any) => { p.g.translate(0, 500); drawDog(p, { mode: "run", phase: f * 0.3, wag: Math.sin(f * 0.6) }); }, x: lerp(-19.6, -18.6, t), y: 0, z: -6.6, dw: DOG_W, h: 1.05, res: 700 },
    ],
    shadowAt: [-19, 0, -7],
    shadowExt: 8,
    dof: { focus: 4, cinf: 4 },
  };
  return { A: shot, fx: {} };
};

const Driver: React.FC = () => {
  const frame = useCurrentFrame();
  const { gl, camera } = useThree();
  const film = React.useMemo(() => new Film(gl, camera), [gl, camera]);
  useFrame(() => film.render(stateAt(frame), frame), 1);
  return null;
};

export const KitSmoke: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <ThreeCanvas width={1080} height={1920} camera={{ fov: 40, near: 0.05, far: 1500 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
      <Driver />
    </ThreeCanvas>
  </AbsoluteFill>
);
