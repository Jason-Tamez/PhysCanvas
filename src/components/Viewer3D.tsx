import React, { useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import * as THREE from 'three';
import Svg, { Line, Polygon } from 'react-native-svg';

export interface Viewer3DProps {
  vectors: { x: number; y: number; z: number; color: string }[];
  parallelogram?: boolean;
  cross?: { x: number; y: number; z: number } | null;
  height?: number;
}

export function Viewer3D({ vectors, parallelogram, cross, height = 280 }: Viewer3DProps) {
  const rot = useRef({ x: 0.6, y: 0.8 });
  const dist = useRef(6);
  const pinch = useRef<number | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const [failed, setFailed] = useState(false);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderMove: (evt, g) => {
          if (evt.nativeEvent.touches.length === 2) {
            const [a, b] = evt.nativeEvent.touches;
            const d = Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
            if (pinch.current) dist.current = Math.max(2.5, Math.min(14, dist.current * (pinch.current / d)));
            pinch.current = d;
          } else {
            rot.current.y += g.dx * 0.01;
            rot.current.x += g.dy * 0.01;
            pinch.current = null;
          }
        },
        onPanResponderRelease: () => {
          pinch.current = null;
        },
      }),
    [],
  );

  const onContextCreate = (gl: ExpoWebGLRenderingContext) => {
    try {
    const renderer = new THREE.WebGLRenderer({
      canvas: {
        width: gl.drawingBufferWidth,
        height: gl.drawingBufferHeight,
        style: {},
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        clientHeight: gl.drawingBufferHeight,
        getContext: () => gl,
      } as unknown as HTMLCanvasElement,
      context: gl as unknown as WebGLRenderingContext,
    });
    renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight);
    rendererRef.current = renderer;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#102018');
    const camera = new THREE.PerspectiveCamera(50, gl.drawingBufferWidth / gl.drawingBufferHeight, 0.1, 100);
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const light = new THREE.DirectionalLight(0xffffff, 0.8);
    light.position.set(3, 4, 5);
    scene.add(light);
    scene.add(new THREE.AxesHelper(2.2));

    const maxMag = Math.max(1, ...vectors.map((v) => Math.hypot(v.x, v.y, v.z)));
    vectors.forEach((v) => {
      const dir = new THREE.Vector3(v.x, v.y, v.z);
      const len = dir.length() / maxMag * 2.2;
      if (len < 1e-6) return;
      const arrow = new THREE.ArrowHelper(dir.normalize(), new THREE.Vector3(0, 0, 0), len, new THREE.Color(v.color).getHex(), 0.18, 0.1);
      scene.add(arrow);
    });

    if (parallelogram && vectors.length >= 2) {
      const a = vectors[0];
      const b = vectors[1];
      const s = 2.2 / maxMag;
      const geom = new THREE.BufferGeometry();
      const pts = new Float32Array([
        0, 0, 0, a.x * s, a.y * s, a.z * s, (a.x + b.x) * s, (a.y + b.y) * s, (a.z + b.z) * s,
        0, 0, 0, (a.x + b.x) * s, (a.y + b.y) * s, (a.z + b.z) * s, b.x * s, b.y * s, b.z * s,
      ]);
      geom.setAttribute('position', new THREE.BufferAttribute(pts, 3));
      scene.add(new THREE.Mesh(geom, new THREE.MeshStandardMaterial({ color: '#e8c468', side: THREE.DoubleSide, transparent: true, opacity: 0.35 })));
    }

    if (cross) {
      const dir = new THREE.Vector3(cross.x, cross.y, cross.z);
      const len = Math.min(2.4, dir.length() / (maxMag * maxMag) * 2.2);
      if (len > 1e-4) {
        scene.add(new THREE.ArrowHelper(dir.normalize(), new THREE.Vector3(0, 0, 0), len, 0xf0a0a0, 0.18, 0.1));
      }
    }

    const tick = () => {
      requestAnimationFrame(tick);
      camera.position.set(
        dist.current * Math.cos(rot.current.x) * Math.sin(rot.current.y),
        dist.current * Math.sin(rot.current.x),
        dist.current * Math.cos(rot.current.x) * Math.cos(rot.current.y),
      );
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      gl.endFrameEXP();
    };
    tick();
    } catch {
      setFailed(true);
    }
  };

  if (failed) {
    const iso = (x: number, y: number, z: number) => ({ x: 140 + (x - z) * 28, y: 150 - y * 28 - (x + z) * 12 });
    return (
      <View style={[styles.wrap, { height }]} accessibilityLabel="Isometric 3D fallback viewer">
        <Svg width="100%" height={height} viewBox="0 0 280 220">
          <Line x1={140} y1={150} x2={220} y2={170} stroke="#7ed6ba" />
          <Line x1={140} y1={150} x2={140} y2={60} stroke="#e8c468" />
          <Line x1={140} y1={150} x2={70} y2={170} stroke="#f0a0a0" />
          {vectors.map((v, i) => {
            const p = iso(v.x, v.y, v.z);
            return <Line key={i} x1={140} y1={150} x2={p.x} y2={p.y} stroke={v.color} strokeWidth={3} />;
          })}
          {parallelogram && vectors.length >= 2 ? (
            <Polygon
              points={`${iso(0, 0, 0).x},${iso(0, 0, 0).y} ${iso(vectors[0].x, vectors[0].y, vectors[0].z).x},${iso(vectors[0].x, vectors[0].y, vectors[0].z).y} ${iso(vectors[0].x + vectors[1].x, vectors[0].y + vectors[1].y, vectors[0].z + vectors[1].z).x},${iso(vectors[0].x + vectors[1].x, vectors[0].y + vectors[1].y, vectors[0].z + vectors[1].z).y} ${iso(vectors[1].x, vectors[1].y, vectors[1].z).x},${iso(vectors[1].x, vectors[1].y, vectors[1].z).y}`}
              fill="#e8c46855"
            />
          ) : null}
        </Svg>
      </View>
    );
  }

  return (
    <View style={[styles.wrap, { height }]} {...responder.panHandlers} accessibilityLabel="3D vector viewer. Drag to orbit, pinch to zoom.">
      <GLView style={StyleSheet.absoluteFill} onContextCreate={onContextCreate} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', borderRadius: 12, overflow: 'hidden' },
});
