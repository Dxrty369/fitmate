import '../polyfills';
import { Canvas, useFrame } from '@react-three/fiber/native';
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, PanResponder, StyleSheet, Text, View } from 'react-native';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import modelAsset from '../../assets/models/male.glb';
import { useI18n } from '../i18n/I18nContext';
import { colors, radius, space } from '../theme';
import type { MuscleGroup } from '../types';
import { MUSCLE_TARGETS, type Region } from '../data/muscleRegions';

/** Групи м'язів у GLB-моделі -> зони нашої карти. */
const GROUP_TO_REGION: Record<string, Region> = {
  'Deltoids': 'delts',
  'Rotator cuff': 'delts',
  'Teres major': 'lats',
  'Quadriceps': 'quads',
  'Hamstrings': 'hamstrings',
  'Sartorius': 'adductors',
  'Adductors': 'adductors',
  'Chest': 'chest',
  'Serratus': 'obliques',
  'Trapezius': 'traps',
  'Lats': 'lats',
  'Upper back': 'traps',
  'Spinal extensors': 'lowerBack',
  'Abdominals': 'abs',
  'Obliques': 'obliques',
  'Lower back': 'lowerBack',
  'Neck': 'traps',
  'Biceps': 'biceps',
  'Upper arms': 'biceps',
  'Triceps': 'triceps',
  'Forearms': 'forearms',
  'Glutes': 'glutes',
  'Hip flexors': 'quads',
  'Hip rotators': 'glutes',
  'Calves': 'calves',
  'Lower legs': 'shins',
};

const PRIMARY = '#C8F542';
const IDLE_MUSCLE = '#42505E';
const OTHER = '#3D4753';

interface GestureState {
  dragging: boolean;
  userY: number;
  userX: number;
  zoom: number;
  pinchStart: number;
  pinchZoom: number;
}

function useMuscleModel() {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const materials = useRef(new Map<string, THREE.MeshStandardMaterial>());

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const asset = Asset.fromModule(modelAsset);
        await asset.downloadAsync();
        const uri = asset.localUri ?? asset.uri;
        const data = await new File(uri).arrayBuffer();

        const loader = new GLTFLoader();
        loader.parse(
          data,
          '',
          (gltf) => {
            if (cancelled) return;
            const root = gltf.scene;

            // центруємо та масштабуємо під камеру
            const box = new THREE.Box3().setFromObject(root);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());
            const scale = 1.9 / Math.max(size.y, 0.001);
            root.scale.setScalar(scale);
            root.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

            // один матеріал на м'язову зону замість 221 окремого
            const getMaterial = (region?: Region) => {
              const key = region ?? '__other';
              let mat = materials.current.get(key);
              if (!mat) {
                mat = new THREE.MeshStandardMaterial({
                  color: region ? IDLE_MUSCLE : OTHER,
                  roughness: 0.6,
                  metalness: 0.1,
                });
                materials.current.set(key, mat);
              }
              return mat;
            };

            root.traverse((obj) => {
              const mesh = obj as THREE.Mesh;
              if (!mesh.isMesh) return;
              const group = mesh.userData?.group as string | undefined;
              mesh.material = getMaterial(group ? GROUP_TO_REGION[group] : undefined);
            });

            setScene(root);
            setStatus('ready');
          },
          () => {
            if (!cancelled) setStatus('error');
          },
        );
      } catch {
        if (!cancelled) setStatus('error');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return { scene, status, materials };
}

function Rig({
  gesture,
  children,
}: {
  gesture: React.RefObject<GestureState>;
  children: React.ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  const auto = useRef(0);

  useFrame((_, delta) => {
    if (!group.current) return;
    const state = gesture.current;
    if (!state.dragging) auto.current += delta * 0.35;
    group.current.rotation.y = auto.current + state.userY;
    group.current.rotation.x = state.userX * 0.5;
    group.current.scale.setScalar(state.zoom);
  });

  return <group ref={group}>{children}</group>;
}

export function Body3D({
  muscle,
  secondary = [],
  height = 240,
  fallback,
}: {
  muscle: MuscleGroup;
  secondary?: MuscleGroup[];
  height?: number;
  fallback?: React.ReactNode;
}) {
  const gesture = useRef<GestureState>({
    dragging: false,
    userY: 0,
    userX: 0,
    zoom: 1,
    pinchStart: 0,
    pinchZoom: 1,
  });
  const { scene, status, materials } = useMuscleModel();
  const { t } = useI18n();

  const panResponder = useMemo(
    () =>
      // PanResponder лише зберігає колбеки: gesture.current читається тільки в обробниках
      // жестів, а не під час рендеру.
      // eslint-disable-next-line react-hooks/refs
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          gesture.current.dragging = true;
        },
        onPanResponderMove: (evt, g) => {
          const state = gesture.current;
          const touches = evt.nativeEvent.touches;
          if (touches.length >= 2) {
            const [a, b] = touches;
            const dist = Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
            if (state.pinchStart === 0) {
              state.pinchStart = dist;
              state.pinchZoom = state.zoom;
            } else {
              const next = state.pinchZoom * (dist / Math.max(1, state.pinchStart));
              state.zoom = Math.max(0.55, Math.min(2.8, next));
            }
            return;
          }
          state.pinchStart = 0;
          state.userY += g.dx * 0.012;
          state.userX = Math.max(-0.8, Math.min(0.8, state.userX + g.dy * 0.006));
        },
        onPanResponderRelease: () => {
          gesture.current.dragging = false;
          gesture.current.pinchStart = 0;
        },
        onPanResponderTerminate: () => {
          gesture.current.dragging = false;
          gesture.current.pinchStart = 0;
        },
      }),
    [],
  );

  const primary = useMemo(() => new Set<Region>(MUSCLE_TARGETS[muscle]), [muscle]);
  const extra = useMemo(() => {
    const set = new Set<Region>();
    secondary.forEach((mg) => {
      if (mg === muscle) return;
      MUSCLE_TARGETS[mg].forEach((r) => {
        if (!primary.has(r)) set.add(r);
      });
    });
    return set;
  }, [secondary, muscle, primary]);

  useEffect(() => {
    materials.current.forEach((mat, key) => {
      if (key === '__other') {
        mat.color.set(OTHER);
        mat.opacity = 1;
        mat.transparent = false;
      } else {
        const region = key as Region;
        const isP = primary.has(region);
        const isS = !isP && extra.has(region);
        mat.color.set(isP || isS ? PRIMARY : IDLE_MUSCLE);
        mat.opacity = isS ? 0.45 : 1;
        mat.transparent = isS;
        mat.emissive.set(isP ? '#1B2600' : '#000000');
      }
      mat.needsUpdate = true;
    });
  }, [materials, primary, extra, scene]);

  if (status === 'error') {
    return <View>{fallback}</View>;
  }

  return (
    <View style={[styles.wrap, { height }]}>
      <View style={styles.canvasBox} {...panResponder.panHandlers}>
        <View style={styles.fill} pointerEvents="none">
          <Canvas camera={{ position: [0, 0, 2.85], fov: 40 }}>
            <color attach="background" args={['#0F1620']} />
            <ambientLight intensity={0.9} />
            <directionalLight position={[2, 4, 3]} intensity={1.7} />
            <directionalLight position={[-3, 1.5, -2]} intensity={0.7} color="#5AA7FF" />
            <Rig gesture={gesture}>{scene ? <primitive object={scene} /> : null}</Rig>
          </Canvas>
        </View>
      </View>
      {status === 'loading' ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.lime} />
          <Text style={{ color: colors.muted, fontSize: 11 }}>{t('exercise.loading')}</Text>
        </View>
      ) : null}
      <Text style={styles.hint}>{t('exercise.rotateHint')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#0F1620',
    alignSelf: 'stretch',
  },
  canvasBox: { flex: 1 },
  fill: { flex: 1 },
  loading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    backgroundColor: 'rgba(15,22,32,0.85)',
  },
  hint: {
    position: 'absolute',
    bottom: space.sm,
    alignSelf: 'center',
    color: colors.dim,
    fontSize: 10,
    backgroundColor: 'rgba(10,14,19,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
});
