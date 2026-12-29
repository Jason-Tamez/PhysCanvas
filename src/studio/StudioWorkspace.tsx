import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { MathText } from '../components/MathText';
import { SciNotationBar } from '../components/SciNotationBar';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { Viewer3D } from '../components/Viewer3D';
import { useAppState } from '../state/AppState';
import { INCLINE_DEFAULTS, INCLINE_TARGETS, type InclineParams } from '../modules/incline_fbd/schema';
import { INCLINE_PRESETS } from '../modules/incline_fbd/presets';
import { solveIncline } from '../modules/incline_fbd/solver';
import { InclineDiagram } from '../modules/incline_fbd/Diagram';
import { PULLEY_DEFAULTS, PULLEY_TARGETS, type PulleyParams } from '../modules/pulley_system/schema';
import { PULLEY_PRESETS } from '../modules/pulley_system/presets';
import { solvePulley } from '../modules/pulley_system/solver';
import { PulleyDiagram } from '../modules/pulley_system/Diagram';
import { VECTOR_DEFAULTS, VECTOR_TARGETS, type VectorsParams } from '../modules/vectors/schema';
import { VECTORS_PRESETS } from '../modules/vectors/presets';
import { solveVectors } from '../modules/vectors/solver';
import { VectorsDiagram } from '../modules/vectors/Diagram';
import { TORQUE_DEFAULTS, TORQUE_TARGETS, type TorqueParams } from '../modules/torque_rotation/schema';
import { TORQUE_PRESETS } from '../modules/torque_rotation/presets';
import { solveTorque } from '../modules/torque_rotation/solver';
import { TorqueDiagram } from '../modules/torque_rotation/Diagram';
import { TorqueViewer3D } from '../modules/torque_rotation/Viewer3D';
import { EQ_DEFAULTS, EQ_TARGETS, type EqParams } from '../modules/equilibrium_beam/schema';
import { EQ_PRESETS } from '../modules/equilibrium_beam/presets';
import { solveEquilibrium } from '../modules/equilibrium_beam/solver';
import { EquilibriumDiagram } from '../modules/equilibrium_beam/Diagram';
import { MOM_DEFAULTS, MOM_TARGETS, type MomParams } from '../modules/momentum_collision/schema';
import { MOM_PRESETS } from '../modules/momentum_collision/presets';
import { solveMomentum } from '../modules/momentum_collision/solver';
import { MomentumDiagram } from '../modules/momentum_collision/Diagram';
import { UNITS_DEFAULTS, UNITS_TARGETS, type UnitsParams } from '../modules/units_dim/schema';
import { UNITS_PRESETS } from '../modules/units_dim/presets';
import { solveUnits } from '../modules/units_dim/solver';
import { UnitsDiagram } from '../modules/units_dim/Diagram';
import { KIN_DEFAULTS, KIN_TARGETS, type KinParams } from '../modules/kinematics/schema';
import { KIN_PRESETS } from '../modules/kinematics/presets';
import { solveKinematics } from '../modules/kinematics/solver';
import { KinematicsDiagram } from '../modules/kinematics/Diagram';
import { ENERGY_DEFAULTS, ENERGY_TARGETS, type EnergyParams } from '../modules/work_energy/schema';
import { ENERGY_PRESETS } from '../modules/work_energy/presets';
import { solveEnergy } from '../modules/work_energy/solver';
import { EnergyDiagram } from '../modules/work_energy/Diagram';
import { ORBIT_DEFAULTS, ORBIT_TARGETS, type OrbitParams } from '../modules/gravitation_orbit/schema';
import { ORBIT_PRESETS } from '../modules/gravitation_orbit/presets';
import { solveOrbit } from '../modules/gravitation_orbit/solver';
import { OrbitDiagram } from '../modules/gravitation_orbit/Diagram';
import { FLUID_DEFAULTS, FLUID_TARGETS, type FluidParams } from '../modules/fluids/schema';
import { FLUID_PRESETS } from '../modules/fluids/presets';
import { solveFluids } from '../modules/fluids/solver';
import { FluidsDiagram } from '../modules/fluids/Diagram';
import { OSC_DEFAULTS, OSC_TARGETS, type OscParams } from '../modules/oscillations/schema';
import { OSC_PRESETS } from '../modules/oscillations/presets';
import { solveOscillation } from '../modules/oscillations/solver';
import { OscillationDiagram } from '../modules/oscillations/Diagram';
import { WAVE_DEFAULTS, WAVE_TARGETS, type WaveParams } from '../modules/waves/schema';
import { WAVE_PRESETS } from '../modules/waves/presets';
import { solveWaves } from '../modules/waves/solver';
import { WavesDiagram } from '../modules/waves/Diagram';
import { SOUND_DEFAULTS, SOUND_TARGETS, type SoundParams } from '../modules/sound/schema';
import { SOUND_PRESETS } from '../modules/sound/presets';
import { solveSound } from '../modules/sound/solver';
import { SoundDiagram } from '../modules/sound/Diagram';
import { gradePractice } from './practice';
import { File, Paths } from 'expo-file-system';
import { ExplainPanel } from '../components/ExplainPanel';
import { MODULES } from '../modules/registry';
import { generateIncline } from '../modules/incline_fbd/generator';
import { generateVectors } from '../modules/vectors/generator';
import { generatePulley } from '../modules/pulley_system/generator';
import type { SolverResult } from '../core/types';
import type { ModuleId } from '../modules/registry';

type AnyParams = VectorsParams | InclineParams | PulleyParams;

function Field({
  label,
  value,
  onChange,
  ink,
  panel,
  border,
  onFocus,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  ink: string;
  panel: string;
  border: string;
  onFocus: () => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={{ color: ink, marginBottom: 4 }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        onFocus={onFocus}
        keyboardType="decimal-pad"
        accessibilityLabel={label}
        style={[styles.input, { color: ink, backgroundColor: panel, borderColor: border }]}
      />
    </View>
  );
}

export function StudioWorkspace({ moduleId }: { moduleId: ModuleId }) {
  const { theme, practiceMode, savePreset, settings, recordPractice } = useAppState();
  const [explain, setExplain] = useState(false);
  const [beat, setBeat] = useState<string | null>(null);
  const [reveal, setReveal] = useState(0);
  const history = useRef<string[]>([]);
  const { width } = useWindowDimensions();
  const wide = width >= 800;
  const diagramRef = useRef<React.ComponentRef<typeof View>>(null);
  const [sci, setSci] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showComponents, setShowComponents] = useState(true);
  const [rotateAxes, setRotateAxes] = useState(false);
  const [isolate, setIsolate] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [pred, setPred] = useState('');
  const [gradeNote, setGradeNote] = useState('');

  const [vParams, setVParams] = useState<VectorsParams>(VECTOR_DEFAULTS);
  const [iParams, setIParams] = useState<InclineParams>(INCLINE_DEFAULTS);
  const [pParams, setPParams] = useState<PulleyParams>(PULLEY_DEFAULTS);
  const [tParams, setTParams] = useState<TorqueParams>(TORQUE_DEFAULTS);
  const [eParams, setEParams] = useState<EqParams>(EQ_DEFAULTS);
  const [mParams, setMParams] = useState<MomParams>(MOM_DEFAULTS);
  const [uParams, setUParams] = useState<UnitsParams>(UNITS_DEFAULTS);
  const [kParams, setKParams] = useState<KinParams>(KIN_DEFAULTS);
  const [wParams, setWParams] = useState<EnergyParams>(ENERGY_DEFAULTS);
  const [oParams, setOParams] = useState<OrbitParams>(ORBIT_DEFAULTS);
  const [fParams, setFParams] = useState<FluidParams>(FLUID_DEFAULTS);
  const [oscParams, setOscParams] = useState<OscParams>(OSC_DEFAULTS);
  const [waveParams, setWaveParams] = useState<WaveParams>(WAVE_DEFAULTS);
  const [sndParams, setSndParams] = useState<SoundParams>(SOUND_DEFAULTS);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setT((x) => x + 0.05), 50);
    return () => clearInterval(id);
  }, [playing]);

  const result: SolverResult = useMemo(() => {
    try {
      if (moduleId === 'vectors') return solveVectors(vParams);
      if (moduleId === 'incline_fbd') return solveIncline(iParams);
      if (moduleId === 'pulley_system') return solvePulley(pParams);
      if (moduleId === 'torque_rotation') return solveTorque(tParams);
      if (moduleId === 'equilibrium_beam') return solveEquilibrium(eParams);
      if (moduleId === 'momentum_collision') return solveMomentum(mParams);
      if (moduleId === 'units_dim') return solveUnits(uParams);
      if (moduleId === 'kinematics') return solveKinematics(kParams);
      if (moduleId === 'work_energy') return solveEnergy(wParams);
      if (moduleId === 'gravitation_orbit') return solveOrbit(oParams);
      if (moduleId === 'fluids') return solveFluids(fParams);
      if (moduleId === 'oscillations') return solveOscillation(oscParams);
      if (moduleId === 'waves') return solveWaves(waveParams);
      if (moduleId === 'sound') return solveSound(sndParams);
      return {
        ok: false,
        status: 'NOSOLUTION',
        values: [],
        steps: [],
        warnings: ['This module is not loaded in the current build phase.'],
        sanity: [],
        crossChecks: [],
        error: 'Module not in this phase',
        geometry: {},
        unique: false,
        thinking: {
          problemClues: ['This module is not loaded.'],
          whyThisLaw: '',
          whyThisAxis: '',
          commonMistakes: [],
          checkMethod: '',
          thoughtChain: [],
        },
      };
    } catch (e) {
      return {
        ok: false,
        status: 'NOSOLUTION',
        values: [],
        steps: [],
        warnings: [e instanceof Error ? e.message : 'Solve failed'],
        sanity: [],
        crossChecks: [],
        error: e instanceof Error ? e.message : 'Solve failed',
        geometry: {},
        unique: false,
        thinking: {
          problemClues: [e instanceof Error ? e.message : 'Solve failed'],
          whyThisLaw: '',
          whyThisAxis: '',
          commonMistakes: [],
          checkMethod: '',
          thoughtChain: [],
        },
      };
    }
  }, [moduleId, vParams, iParams, pParams, tParams, eParams, mParams, uParams, kParams, wParams, oParams, fParams, oscParams, waveParams, sndParams]);

  const hideSolution = practiceMode;

  const diagram = (
    <View ref={diagramRef} collapsable={false} style={[styles.diagram, { backgroundColor: theme.panel, borderColor: theme.border }]}>
      {moduleId === 'vectors' ? (
        <VectorsDiagram result={result} theme={theme} showGrid={showGrid} showLabels={showLabels} showComponents={showComponents} hideSolution={hideSolution} />
      ) : null}
      {beat ? <Text style={{ color: theme.accent2, padding: 6 }}>{`Walkthrough highlight: ${beat}`}</Text> : null}
      {moduleId === 'incline_fbd' ? (
        <InclineDiagram result={result} theme={theme} showGrid={showGrid} showLabels={showLabels} isolate={isolate} rotateAxes={rotateAxes} hideSolution={hideSolution} t={t} />
      ) : null}
      {moduleId === 'pulley_system' ? (
        <PulleyDiagram result={result} theme={theme} showGrid={showGrid} showLabels={showLabels} isolate={isolate} hideSolution={hideSolution} t={t} />
      ) : null}
      {moduleId === 'torque_rotation' ? (
        <TorqueDiagram result={result} theme={theme} showGrid={showGrid} showLabels={showLabels} hideSolution={hideSolution} />
      ) : null}
      {moduleId === 'equilibrium_beam' ? (
        <EquilibriumDiagram result={result} theme={theme} showGrid={showGrid} showLabels={showLabels} hideSolution={hideSolution} />
      ) : null}
      {moduleId === 'momentum_collision' ? (
        <MomentumDiagram result={result} theme={theme} showGrid={showGrid} showLabels={showLabels} hideSolution={hideSolution} t={t} />
      ) : null}
      {moduleId === 'units_dim' ? <UnitsDiagram result={result} theme={theme} showGrid={showGrid} /> : null}
      {moduleId === 'kinematics' ? (
        <KinematicsDiagram result={result} theme={theme} showGrid={showGrid} showLabels={showLabels} hideSolution={hideSolution} t={t} />
      ) : null}
      {moduleId === 'work_energy' ? <EnergyDiagram result={result} theme={theme} showGrid={showGrid} hideSolution={hideSolution} /> : null}
      {moduleId === 'gravitation_orbit' ? <OrbitDiagram result={result} theme={theme} showGrid={showGrid} hideSolution={hideSolution} t={t} /> : null}
      {moduleId === 'fluids' ? <FluidsDiagram result={result} theme={theme} showGrid={showGrid} showLabels={showLabels} hideSolution={hideSolution} t={t} /> : null}
      {moduleId === 'oscillations' ? <OscillationDiagram result={result} theme={theme} showGrid={showGrid} hideSolution={hideSolution} t={t} /> : null}
      {moduleId === 'waves' ? <WavesDiagram result={result} theme={theme} showGrid={showGrid} hideSolution={hideSolution} t={t} /> : null}
      {moduleId === 'sound' ? <SoundDiagram result={result} theme={theme} showGrid={showGrid} hideSolution={hideSolution} t={t} /> : null}
    </View>
  );

  const insertSci = (token: string) => {
    if (!focused) return;
    const apply = (cur: string) => {
      if (token === '⌫') return cur.slice(0, -1);
      if (token === '±') return cur.startsWith('-') ? cur.slice(1) : `-${cur}`;
      if (token === '×10ⁿ') return `${cur || '1'}e`;
      return cur + token;
    };
    if (moduleId === 'incline_fbd' && focused in iParams) {
      const cur = String((iParams as unknown as Record<string, unknown>)[focused] ?? '');
      setIParams({ ...iParams, [focused]: Number(apply(cur)) || apply(cur) } as InclineParams);
    }
  };

  const controls = (
    <ScrollView style={styles.controls} contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={[styles.h, { color: theme.ink }]}>Studio controls</Text>
      <View style={styles.row}>
        <Pressable accessibilityRole="button" accessibilityLabel="Undo last edit" onPress={() => { history.current.pop(); }}>
          <Text style={{ color: theme.accent }}>Undo</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Reset module inputs" onPress={() => { setVParams(VECTOR_DEFAULTS); setIParams(INCLINE_DEFAULTS); setPParams(PULLEY_DEFAULTS); }}>
          <Text style={{ color: theme.accent }}>Reset</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Generate random problem"
          onPress={() => {
            const seed = Date.now() % 100000;
            if (moduleId === 'vectors') setVParams(generateVectors(seed));
            if (moduleId === 'incline_fbd') setIParams(generateIncline(seed));
            if (moduleId === 'pulley_system') setPParams(generatePulley(seed));
          }}
        >
          <Text style={{ color: theme.accent }}>Generate Random Problem</Text>
        </Pressable>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Explain How to Solve This" onPress={() => setExplain(true)}>
        <Text style={{ color: theme.accent2, fontWeight: '800', marginBottom: 8 }}>Explain How to Solve This</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Reveal next solution step" onPress={() => setReveal((n) => Math.min(4, n + 1))}>
        <Text style={{ color: theme.ink }}>{`Reveal step ${reveal}/4`}</Text>
      </Pressable>
      {moduleId === 'vectors' ? (
        <>
          <Field label="Vector count (1-6)" value={String(vParams.count)} onChange={(s) => setVParams({ ...vParams, count: Number(s) || 1 })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => { setSci(true); setFocused('count'); }} />
          {vParams.vectors.slice(0, vParams.count).map((vec, idx) => (
            <View key={vec.label} style={{ gap: 6, marginBottom: 8 }}>
              <Text style={{ color: theme.accent }}>{`Vector ${vec.label} (${vec.mode})`}</Text>
              <Field label={`${vec.label} magnitude`} value={String(vec.mag)} onChange={(s) => {
                const vectors = vParams.vectors.map((v, i) => (i === idx ? { ...v, mag: Number(s) || 0 } : v));
                setVParams({ ...vParams, vectors });
              }} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
              <Field label={`${vec.label} angle deg`} value={String(vec.angleDeg)} onChange={(s) => {
                const vectors = vParams.vectors.map((v, i) => (i === idx ? { ...v, angleDeg: Number(s) || 0 } : v));
                setVParams({ ...vParams, vectors });
              }} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
              <Field label={`${vec.label} x`} value={String(vec.x)} onChange={(s) => {
                const vectors = vParams.vectors.map((v, i) => (i === idx ? { ...v, x: Number(s) || 0, mode: 'cartesian' as const } : v));
                setVParams({ ...vParams, vectors });
              }} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
              <Field label={`${vec.label} y`} value={String(vec.y)} onChange={(s) => {
                const vectors = vParams.vectors.map((v, i) => (i === idx ? { ...v, y: Number(s) || 0, mode: 'cartesian' as const } : v));
                setVParams({ ...vParams, vectors });
              }} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
              <Field label={`${vec.label} z`} value={String(vec.z)} onChange={(s) => {
                const vectors = vParams.vectors.map((v, i) => (i === idx ? { ...v, z: Number(s) || 0, mode: 'cartesian' as const } : v));
                setVParams({ ...vParams, vectors });
              }} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
            </View>
          ))}
          <Text style={{ color: theme.muted }}>Target unknown</Text>
          {VECTOR_TARGETS.map((tg) => (
            <Pressable key={tg.id} onPress={() => setVParams({ ...vParams, targetUnknown: tg.id })} accessibilityLabel={tg.label} accessibilityRole="button">
              <Text style={{ color: vParams.targetUnknown === tg.id ? theme.accent : theme.ink, paddingVertical: 4 }}>{tg.label}</Text>
            </Pressable>
          ))}
          {VECTORS_PRESETS.map((pr) => (
            <Pressable key={pr.id} onPress={() => setVParams(pr.params)} accessibilityLabel={pr.title} style={[styles.preset, { borderColor: theme.border }]}>
              <Text style={{ color: theme.ink, fontWeight: '700' }}>{pr.title}</Text>
              <Text style={{ color: theme.muted }}>{pr.prompt}</Text>
            </Pressable>
          ))}
          <Viewer3D
            vectors={((result.geometry.xs as number[]) || []).map((x, i) => ({
              x,
              y: ((result.geometry.ys as number[]) || [])[i] ?? 0,
              z: ((result.geometry.zs as number[]) || [])[i] ?? 0,
              color: i % 2 ? '#e8c468' : '#7ed6ba',
            }))}
            parallelogram
            cross={{ x: Number(result.geometry.cx) || 0, y: Number(result.geometry.cy) || 0, z: Number(result.geometry.cz) || 0 }}
          />
        </>
      ) : null}

      {moduleId === 'incline_fbd' ? (
        <>
          {(['flat', 'elevator', 'banked', 'stacked', 'incline', 'drag'] as const).map((m) => (
            <Pressable key={m} onPress={() => setIParams({ ...iParams, mode: m })} accessibilityLabel={`Mode ${m}`}>
              <Text style={{ color: iParams.mode === m ? theme.accent : theme.ink, paddingVertical: 3 }}>{m}</Text>
            </Pressable>
          ))}
          <Field label="mass m (kg)" value={String(iParams.m)} onChange={(s) => setIParams({ ...iParams, m: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => { setSci(true); setFocused('m'); }} />
          <Field label="angle θ" value={String(iParams.theta)} onChange={(s) => setIParams({ ...iParams, theta: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => { setSci(true); setFocused('theta'); }} />
          {(['deg', 'rad', 'grade'] as const).map((u) => (
            <Pressable key={u} onPress={() => setIParams({ ...iParams, angleUnit: u })} accessibilityLabel={`Angle unit ${u}`}>
              <Text style={{ color: iParams.angleUnit === u ? theme.accent : theme.muted }}>{u}</Text>
            </Pressable>
          ))}
          <Field label="μ_s" value={String(iParams.mu_s)} onChange={(s) => setIParams({ ...iParams, mu_s: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="μ_k" value={String(iParams.mu_k)} onChange={(s) => setIParams({ ...iParams, mu_k: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="F applied (N)" value={String(iParams.F_applied)} onChange={(s) => setIParams({ ...iParams, F_applied: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Pressable
            accessibilityLabel="Add Force"
            onPress={() =>
              setIParams({
                ...iParams,
                customForces: [...iParams.customForces, { id: `${Date.now()}`, label: 'F*', magnitude: 5, angleDeg: 0, relativeTo: 'surface' }],
              })
            }
          >
            <Text style={{ color: theme.accent, fontWeight: '700' }}>+ Add Force</Text>
          </Pressable>
          {INCLINE_TARGETS.map((tg) => (
            <Pressable key={tg.id} onPress={() => setIParams({ ...iParams, targetUnknown: tg.id })} accessibilityLabel={tg.label}>
              <Text style={{ color: iParams.targetUnknown === tg.id ? theme.accent : theme.ink }}>{tg.label}</Text>
            </Pressable>
          ))}
          {INCLINE_PRESETS.map((pr) => (
            <Pressable key={pr.id} onPress={() => setIParams(pr.params)} accessibilityLabel={pr.title} style={[styles.preset, { borderColor: theme.border }]}>
              <Text style={{ color: theme.ink, fontWeight: '700' }}>{pr.title}</Text>
              <Text style={{ color: theme.muted }}>{pr.prompt}</Text>
            </Pressable>
          ))}
        </>
      ) : null}

      {moduleId === 'pulley_system' ? (
        <>
          {(['atwood', 'table', 'incline', 'double', 'ima'] as const).map((m) => (
            <Pressable key={m} onPress={() => setPParams({ ...pParams, mode: m })} accessibilityLabel={`Pulley mode ${m}`}>
              <Text style={{ color: pParams.mode === m ? theme.accent : theme.ink }}>{m}</Text>
            </Pressable>
          ))}
          <Field label="m1 (kg)" value={String(pParams.m1)} onChange={(s) => setPParams({ ...pParams, m1: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="m2 (kg)" value={String(pParams.m2)} onChange={(s) => setPParams({ ...pParams, m2: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="μ_k" value={String(pParams.mu_k)} onChange={(s) => setPParams({ ...pParams, mu_k: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="θ1" value={String(pParams.theta1)} onChange={(s) => setPParams({ ...pParams, theta1: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="strands 1-4" value={String(pParams.strands)} onChange={(s) => setPParams({ ...pParams, strands: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Pressable
            accessibilityLabel="Add Force"
            onPress={() =>
              setPParams({
                ...pParams,
                customForces: [...pParams.customForces, { id: `${Date.now()}`, label: 'F*', magnitude: 4, angleDeg: 0, relativeTo: 'horizontal' }],
              })
            }
          >
            <Text style={{ color: theme.accent, fontWeight: '700' }}>+ Add Force</Text>
          </Pressable>
          {PULLEY_TARGETS.map((tg) => (
            <Pressable key={tg.id} onPress={() => setPParams({ ...pParams, targetUnknown: tg.id })} accessibilityLabel={tg.label}>
              <Text style={{ color: pParams.targetUnknown === tg.id ? theme.accent : theme.ink }}>{tg.label}</Text>
            </Pressable>
          ))}
          {PULLEY_PRESETS.map((pr) => (
            <Pressable key={pr.id} onPress={() => setPParams(pr.params)} accessibilityLabel={pr.title} style={[styles.preset, { borderColor: theme.border }]}>
              <Text style={{ color: theme.ink, fontWeight: '700' }}>{pr.title}</Text>
              <Text style={{ color: theme.muted }}>{pr.prompt}</Text>
            </Pressable>
          ))}
        </>
      ) : null}

      {moduleId === 'torque_rotation' ? (
        <>
          {(['lever', 'inertia', 'rolling'] as const).map((m) => (
            <Pressable key={m} onPress={() => setTParams({ ...tParams, mode: m })} accessibilityLabel={`Torque mode ${m}`}>
              <Text style={{ color: tParams.mode === m ? theme.accent : theme.ink }}>{m}</Text>
            </Pressable>
          ))}
          <Field label="F1 (N)" value={String(tParams.forces[0].F)} onChange={(s) => setTParams({ ...tParams, forces: tParams.forces.map((f, i) => (i === 0 ? { ...f, F: Number(s) } : f)) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="r1 (m)" value={String(tParams.forces[0].r)} onChange={(s) => setTParams({ ...tParams, forces: tParams.forces.map((f, i) => (i === 0 ? { ...f, r: Number(s) } : f)) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="θ1 (deg)" value={String(tParams.forces[0].thetaDeg)} onChange={(s) => setTParams({ ...tParams, forces: tParams.forces.map((f, i) => (i === 0 ? { ...f, thetaDeg: Number(s) } : f)) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="mass (kg)" value={String(tParams.mass)} onChange={(s) => setTParams({ ...tParams, mass: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="radius (m)" value={String(tParams.radius)} onChange={(s) => setTParams({ ...tParams, radius: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Pressable accessibilityLabel="Add Force" onPress={() => setTParams({ ...tParams, customForces: [...tParams.customForces, { id: `${Date.now()}`, label: 'F*', magnitude: 6, angleDeg: 90, relativeTo: 'horizontal' }] })}>
            <Text style={{ color: theme.accent, fontWeight: '700' }}>+ Add Force</Text>
          </Pressable>
          {TORQUE_TARGETS.map((tg) => (
            <Pressable key={tg.id} onPress={() => setTParams({ ...tParams, targetUnknown: tg.id })} accessibilityLabel={tg.label}>
              <Text style={{ color: tParams.targetUnknown === tg.id ? theme.accent : theme.ink }}>{tg.label}</Text>
            </Pressable>
          ))}
          {TORQUE_PRESETS.map((pr) => (
            <Pressable key={pr.id} onPress={() => setTParams(pr.params)} accessibilityLabel={pr.title} style={[styles.preset, { borderColor: theme.border }]}>
              <Text style={{ color: theme.ink, fontWeight: '700' }}>{pr.title}</Text>
              <Text style={{ color: theme.muted }}>{pr.prompt}</Text>
            </Pressable>
          ))}
          <TorqueViewer3D result={result} />
        </>
      ) : null}

      {moduleId === 'equilibrium_beam' ? (
        <>
          {(['beam', 'ladder', 'elasticity'] as const).map((m) => (
            <Pressable key={m} onPress={() => setEParams({ ...eParams, mode: m })} accessibilityLabel={`Equilibrium mode ${m}`}>
              <Text style={{ color: eParams.mode === m ? theme.accent : theme.ink }}>{m}</Text>
            </Pressable>
          ))}
          <Field label="beam L (m)" value={String(eParams.L)} onChange={(s) => setEParams({ ...eParams, L: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="uniform w (N/m)" value={String(eParams.wUniform)} onChange={(s) => setEParams({ ...eParams, wUniform: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="ladder θ (deg)" value={String(eParams.ladderTheta)} onChange={(s) => setEParams({ ...eParams, ladderTheta: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="axial F (N)" value={String(eParams.forceAxial)} onChange={(s) => setEParams({ ...eParams, forceAxial: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Pressable accessibilityLabel="Add Force" onPress={() => setEParams({ ...eParams, customForces: [...eParams.customForces, { id: `${Date.now()}`, label: 'F*', magnitude: 50, angleDeg: 270, relativeTo: 'horizontal' }] })}>
            <Text style={{ color: theme.accent, fontWeight: '700' }}>+ Add Force</Text>
          </Pressable>
          {EQ_TARGETS.map((tg) => (
            <Pressable key={tg.id} onPress={() => setEParams({ ...eParams, targetUnknown: tg.id })} accessibilityLabel={tg.label}>
              <Text style={{ color: eParams.targetUnknown === tg.id ? theme.accent : theme.ink }}>{tg.label}</Text>
            </Pressable>
          ))}
          {EQ_PRESETS.map((pr) => (
            <Pressable key={pr.id} onPress={() => setEParams(pr.params)} accessibilityLabel={pr.title} style={[styles.preset, { borderColor: theme.border }]}>
              <Text style={{ color: theme.ink, fontWeight: '700' }}>{pr.title}</Text>
              <Text style={{ color: theme.muted }}>{pr.prompt}</Text>
            </Pressable>
          ))}
        </>
      ) : null}

      {moduleId === 'momentum_collision' ? (
        <>
          {(['elastic', 'inelastic', 'restitution', 'explosion', 'glancing'] as const).map((m) => (
            <Pressable key={m} onPress={() => setMParams({ ...mParams, mode: m })} accessibilityLabel={`Collision mode ${m}`}>
              <Text style={{ color: mParams.mode === m ? theme.accent : theme.ink }}>{m}</Text>
            </Pressable>
          ))}
          <Field label="m1 (kg)" value={String(mParams.m1)} onChange={(s) => setMParams({ ...mParams, m1: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="m2 (kg)" value={String(mParams.m2)} onChange={(s) => setMParams({ ...mParams, m2: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="v1 (m/s)" value={String(mParams.v1)} onChange={(s) => setMParams({ ...mParams, v1: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="v2 (m/s)" value={String(mParams.v2)} onChange={(s) => setMParams({ ...mParams, v2: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="e" value={String(mParams.e)} onChange={(s) => setMParams({ ...mParams, e: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          {MOM_TARGETS.map((tg) => (
            <Pressable key={tg.id} onPress={() => setMParams({ ...mParams, targetUnknown: tg.id })} accessibilityLabel={tg.label}>
              <Text style={{ color: mParams.targetUnknown === tg.id ? theme.accent : theme.ink }}>{tg.label}</Text>
            </Pressable>
          ))}
          {MOM_PRESETS.map((pr) => (
            <Pressable key={pr.id} onPress={() => setMParams(pr.params)} accessibilityLabel={pr.title} style={[styles.preset, { borderColor: theme.border }]}>
              <Text style={{ color: theme.ink, fontWeight: '700' }}>{pr.title}</Text>
              <Text style={{ color: theme.muted }}>{pr.prompt}</Text>
            </Pressable>
          ))}
        </>
      ) : null}

      {moduleId === 'units_dim' ? (
        <>
          {(['convert', 'dimension', 'fermi', 'sigfig'] as const).map((m) => (
            <Pressable key={m} onPress={() => setUParams({ ...uParams, mode: m })} accessibilityLabel={`Units mode ${m}`}>
              <Text style={{ color: uParams.mode === m ? theme.accent : theme.ink }}>{m}</Text>
            </Pressable>
          ))}
          <Field label="value" value={String(uParams.value)} onChange={(s) => setUParams({ ...uParams, value: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="from unit" value={uParams.fromUnit} onChange={(s) => setUParams({ ...uParams, fromUnit: s })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(false)} />
          <Field label="to unit" value={uParams.toUnit} onChange={(s) => setUParams({ ...uParams, toUnit: s })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(false)} />
          {UNITS_TARGETS.map((tg) => (
            <Pressable key={tg.id} onPress={() => setUParams({ ...uParams, targetUnknown: tg.id })} accessibilityLabel={tg.label}>
              <Text style={{ color: uParams.targetUnknown === tg.id ? theme.accent : theme.ink }}>{tg.label}</Text>
            </Pressable>
          ))}
          {UNITS_PRESETS.map((pr) => (
            <Pressable key={pr.id} onPress={() => setUParams(pr.params)} accessibilityLabel={pr.title} style={[styles.preset, { borderColor: theme.border }]}>
              <Text style={{ color: theme.ink, fontWeight: '700' }}>{pr.title}</Text>
              <Text style={{ color: theme.muted }}>{pr.prompt}</Text>
            </Pressable>
          ))}
        </>
      ) : null}

      {moduleId === 'kinematics' ? (
        <>
          {(['track1d', 'projectile', 'circular', 'relative'] as const).map((m) => (
            <Pressable key={m} onPress={() => setKParams({ ...kParams, mode: m })} accessibilityLabel={`Kinematics mode ${m}`}>
              <Text style={{ color: kParams.mode === m ? theme.accent : theme.ink }}>{m}</Text>
            </Pressable>
          ))}
          <Field label="v0 (m/s)" value={String(kParams.v0)} onChange={(s) => setKParams({ ...kParams, v0: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="angle (deg)" value={String(kParams.angleDeg)} onChange={(s) => setKParams({ ...kParams, angleDeg: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="h0 (m)" value={String(kParams.h0)} onChange={(s) => setKParams({ ...kParams, h0: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="a (m/s²)" value={String(kParams.a)} onChange={(s) => setKParams({ ...kParams, a: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="boat speed" value={String(kParams.vBoat)} onChange={(s) => setKParams({ ...kParams, vBoat: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          {KIN_TARGETS.map((tg) => (
            <Pressable key={tg.id} onPress={() => setKParams({ ...kParams, targetUnknown: tg.id })} accessibilityLabel={tg.label}>
              <Text style={{ color: kParams.targetUnknown === tg.id ? theme.accent : theme.ink }}>{tg.label}</Text>
            </Pressable>
          ))}
          {KIN_PRESETS.map((pr) => (
            <Pressable key={pr.id} onPress={() => setKParams(pr.params)} accessibilityLabel={pr.title} style={[styles.preset, { borderColor: theme.border }]}>
              <Text style={{ color: theme.ink, fontWeight: '700' }}>{pr.title}</Text>
              <Text style={{ color: theme.muted }}>{pr.prompt}</Text>
            </Pressable>
          ))}
        </>
      ) : null}

      {moduleId === 'work_energy' ? (
        <>
          <Field label="mass (kg)" value={String(wParams.m)} onChange={(s) => setWParams({ ...wParams, m: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="h1 (m)" value={String(wParams.h1)} onChange={(s) => setWParams({ ...wParams, h1: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="h2 (m)" value={String(wParams.h2)} onChange={(s) => setWParams({ ...wParams, h2: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="k (N/m)" value={String(wParams.k)} onChange={(s) => setWParams({ ...wParams, k: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="μ_k" value={String(wParams.mu_k)} onChange={(s) => setWParams({ ...wParams, mu_k: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          {ENERGY_TARGETS.map((tg) => (
            <Pressable key={tg.id} onPress={() => setWParams({ ...wParams, targetUnknown: tg.id })} accessibilityLabel={tg.label}>
              <Text style={{ color: wParams.targetUnknown === tg.id ? theme.accent : theme.ink }}>{tg.label}</Text>
            </Pressable>
          ))}
          {ENERGY_PRESETS.map((pr) => (
            <Pressable key={pr.id} onPress={() => setWParams(pr.params)} accessibilityLabel={pr.title} style={[styles.preset, { borderColor: theme.border }]}>
              <Text style={{ color: theme.ink, fontWeight: '700' }}>{pr.title}</Text>
              <Text style={{ color: theme.muted }}>{pr.prompt}</Text>
            </Pressable>
          ))}
        </>
      ) : null}

      {moduleId === 'gravitation_orbit' ? (
        <>
          {(['twobody', 'circular', 'elliptical'] as const).map((m) => (
            <Pressable key={m} onPress={() => setOParams({ ...oParams, mode: m })} accessibilityLabel={`Orbit mode ${m}`}>
              <Text style={{ color: oParams.mode === m ? theme.accent : theme.ink }}>{m}</Text>
            </Pressable>
          ))}
          {(['Earth', 'Moon', 'Sun', 'Mars', 'Jupiter', 'custom'] as const).map((b) => (
            <Pressable key={b} onPress={() => setOParams({ ...oParams, body: b })} accessibilityLabel={`Central body ${b}`}>
              <Text style={{ color: oParams.body === b ? theme.accent : theme.ink }}>{b}</Text>
            </Pressable>
          ))}
          <Field label="satellite m (kg)" value={String(oParams.m)} onChange={(s) => setOParams({ ...oParams, m: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="r (m)" value={String(oParams.r)} onChange={(s) => setOParams({ ...oParams, r: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="a (m)" value={String(oParams.a)} onChange={(s) => setOParams({ ...oParams, a: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="e" value={String(oParams.e)} onChange={(s) => setOParams({ ...oParams, e: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          {ORBIT_TARGETS.map((tg) => (
            <Pressable key={tg.id} onPress={() => setOParams({ ...oParams, targetUnknown: tg.id })} accessibilityLabel={tg.label}>
              <Text style={{ color: oParams.targetUnknown === tg.id ? theme.accent : theme.ink }}>{tg.label}</Text>
            </Pressable>
          ))}
          {ORBIT_PRESETS.map((pr) => (
            <Pressable key={pr.id} onPress={() => setOParams(pr.params)} accessibilityLabel={pr.title} style={[styles.preset, { borderColor: theme.border }]}>
              <Text style={{ color: theme.ink, fontWeight: '700' }}>{pr.title}</Text>
              <Text style={{ color: theme.muted }}>{pr.prompt}</Text>
            </Pressable>
          ))}
        </>
      ) : null}

      {moduleId === 'fluids' ? (
        <>
          {(['buoyancy', 'hydrostatic', 'bernoulli', 'hydraulic'] as const).map((m) => (
            <Pressable key={m} onPress={() => setFParams({ ...fParams, mode: m })} accessibilityLabel={`Fluids mode ${m}`}>
              <Text style={{ color: fParams.mode === m ? theme.accent : theme.ink }}>{m}</Text>
            </Pressable>
          ))}
          <Field label="ρ object" value={String(fParams.rhoObj)} onChange={(s) => setFParams({ ...fParams, rhoObj: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="depth h (m)" value={String(fParams.h)} onChange={(s) => setFParams({ ...fParams, h: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="d1 (m)" value={String(fParams.d1)} onChange={(s) => setFParams({ ...fParams, d1: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="F1 (N)" value={String(fParams.F1)} onChange={(s) => setFParams({ ...fParams, F1: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          {FLUID_TARGETS.map((tg) => (
            <Pressable key={tg.id} onPress={() => setFParams({ ...fParams, targetUnknown: tg.id })} accessibilityLabel={tg.label}>
              <Text style={{ color: fParams.targetUnknown === tg.id ? theme.accent : theme.ink }}>{tg.label}</Text>
            </Pressable>
          ))}
          {FLUID_PRESETS.map((pr) => (
            <Pressable key={pr.id} onPress={() => setFParams(pr.params)} accessibilityLabel={pr.title} style={[styles.preset, { borderColor: theme.border }]}>
              <Text style={{ color: theme.ink, fontWeight: '700' }}>{pr.title}</Text>
              <Text style={{ color: theme.muted }}>{pr.prompt}</Text>
            </Pressable>
          ))}
        </>
      ) : null}

      {moduleId === 'oscillations' ? (
        <>
          {(['spring_h', 'spring_v', 'simple', 'physical', 'damped'] as const).map((m) => (
            <Pressable key={m} onPress={() => setOscParams({ ...oscParams, mode: m })} accessibilityLabel={`Oscillation mode ${m}`}>
              <Text style={{ color: oscParams.mode === m ? theme.accent : theme.ink }}>{m}</Text>
            </Pressable>
          ))}
          <Field label="m (kg)" value={String(oscParams.m)} onChange={(s) => setOscParams({ ...oscParams, m: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="k (N/m)" value={String(oscParams.k)} onChange={(s) => setOscParams({ ...oscParams, k: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="L (m)" value={String(oscParams.L)} onChange={(s) => setOscParams({ ...oscParams, L: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="b damping" value={String(oscParams.b)} onChange={(s) => setOscParams({ ...oscParams, b: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          {OSC_TARGETS.map((tg) => (
            <Pressable key={tg.id} onPress={() => setOscParams({ ...oscParams, targetUnknown: tg.id })} accessibilityLabel={tg.label}>
              <Text style={{ color: oscParams.targetUnknown === tg.id ? theme.accent : theme.ink }}>{tg.label}</Text>
            </Pressable>
          ))}
          {OSC_PRESETS.map((pr) => (
            <Pressable key={pr.id} onPress={() => setOscParams(pr.params)} accessibilityLabel={pr.title} style={[styles.preset, { borderColor: theme.border }]}>
              <Text style={{ color: theme.ink, fontWeight: '700' }}>{pr.title}</Text>
              <Text style={{ color: theme.muted }}>{pr.prompt}</Text>
            </Pressable>
          ))}
        </>
      ) : null}

      {moduleId === 'waves' ? (
        <>
          {(['traveling', 'standing', 'superposition', 'beats'] as const).map((m) => (
            <Pressable key={m} onPress={() => setWaveParams({ ...waveParams, mode: m })} accessibilityLabel={`Wave mode ${m}`}>
              <Text style={{ color: waveParams.mode === m ? theme.accent : theme.ink }}>{m}</Text>
            </Pressable>
          ))}
          <Field label="tension T (N)" value={String(waveParams.T)} onChange={(s) => setWaveParams({ ...waveParams, T: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="μ (kg/m)" value={String(waveParams.mu)} onChange={(s) => setWaveParams({ ...waveParams, mu: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="f (Hz)" value={String(waveParams.f)} onChange={(s) => setWaveParams({ ...waveParams, f: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="harmonic n" value={String(waveParams.n)} onChange={(s) => setWaveParams({ ...waveParams, n: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          {WAVE_TARGETS.map((tg) => (
            <Pressable key={tg.id} onPress={() => setWaveParams({ ...waveParams, targetUnknown: tg.id })} accessibilityLabel={tg.label}>
              <Text style={{ color: waveParams.targetUnknown === tg.id ? theme.accent : theme.ink }}>{tg.label}</Text>
            </Pressable>
          ))}
          {WAVE_PRESETS.map((pr) => (
            <Pressable key={pr.id} onPress={() => setWaveParams(pr.params)} accessibilityLabel={pr.title} style={[styles.preset, { borderColor: theme.border }]}>
              <Text style={{ color: theme.ink, fontWeight: '700' }}>{pr.title}</Text>
              <Text style={{ color: theme.muted }}>{pr.prompt}</Text>
            </Pressable>
          ))}
        </>
      ) : null}

      {moduleId === 'sound' ? (
        <>
          {(['pipe', 'decibel', 'doppler', 'shock'] as const).map((m) => (
            <Pressable key={m} onPress={() => setSndParams({ ...sndParams, mode: m })} accessibilityLabel={`Sound mode ${m}`}>
              <Text style={{ color: sndParams.mode === m ? theme.accent : theme.ink }}>{m}</Text>
            </Pressable>
          ))}
          <Field label="pipe L (m)" value={String(sndParams.L)} onChange={(s) => setSndParams({ ...sndParams, L: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="source f (Hz)" value={String(sndParams.fSource)} onChange={(s) => setSndParams({ ...sndParams, fSource: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="source speed" value={String(sndParams.vSource)} onChange={(s) => setSndParams({ ...sndParams, vSource: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Field label="intensity I" value={String(sndParams.I)} onChange={(s) => setSndParams({ ...sndParams, I: Number(s) })} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          {SOUND_TARGETS.map((tg) => (
            <Pressable key={tg.id} onPress={() => setSndParams({ ...sndParams, targetUnknown: tg.id })} accessibilityLabel={tg.label}>
              <Text style={{ color: sndParams.targetUnknown === tg.id ? theme.accent : theme.ink }}>{tg.label}</Text>
            </Pressable>
          ))}
          {SOUND_PRESETS.map((pr) => (
            <Pressable key={pr.id} onPress={() => setSndParams(pr.params)} accessibilityLabel={pr.title} style={[styles.preset, { borderColor: theme.border }]}>
              <Text style={{ color: theme.ink, fontWeight: '700' }}>{pr.title}</Text>
              <Text style={{ color: theme.muted }}>{pr.prompt}</Text>
            </Pressable>
          ))}
        </>
      ) : null}

      <View style={styles.row}>
        <Text style={{ color: theme.ink }}>Grid</Text>
        <Switch value={showGrid} onValueChange={setShowGrid} accessibilityLabel="Toggle grid" />
        <Text style={{ color: theme.ink }}>Labels</Text>
        <Switch value={showLabels} onValueChange={setShowLabels} accessibilityLabel="Toggle numeric labels" />
      </View>
      <View style={styles.row}>
        <Text style={{ color: theme.ink }}>Components</Text>
        <Switch value={showComponents} onValueChange={setShowComponents} accessibilityLabel="Toggle components" />
        <Text style={{ color: theme.ink }}>Rotate axes</Text>
        <Switch value={rotateAxes} onValueChange={setRotateAxes} accessibilityLabel="Toggle rotate axes" />
      </View>
      <View style={styles.row}>
        <Text style={{ color: theme.ink }}>Isolate FBD</Text>
        <Switch value={isolate} onValueChange={setIsolate} accessibilityLabel="Toggle isolate FBD" />
        <Pressable onPress={() => setPlaying((p) => !p)} accessibilityLabel="Play or pause timeline">
          <Text style={{ color: theme.accent }}>{playing ? 'Pause' : 'Play'}</Text>
        </Pressable>
      </View>
      <Field label="Scrub time t (s)" value={t.toFixed(2)} onChange={(s) => setT(Number(s) || 0)} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />

      {practiceMode ? (
        <View style={{ gap: 8 }}>
          <Field label="Predicted answer" value={pred} onChange={setPred} ink={theme.ink} panel={theme.card} border={theme.border} onFocus={() => setSci(true)} />
          <Pressable
            accessibilityLabel="Grade practice answer"
            onPress={async () => {
              const actual = result.values[0]?.value ?? 0;
              const g = gradePractice({ predicted: Number(pred), actual, forceGuesses: [], expectedForces: [] });
              setGradeNote(g.notes.join(' '));
              await Haptics.notificationAsync(g.passed ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
              await recordPractice(moduleId, g.passed);
            }}
          >
            <Text style={{ color: theme.accent, fontWeight: '700' }}>Check my answer</Text>
          </Pressable>
          {gradeNote ? <Text style={{ color: theme.ink }}>{gradeNote}</Text> : null}
        </View>
      ) : (
        <View style={{ gap: 6 }}>
          <Text style={[styles.h, { color: theme.ink }]}>{`Status: ${result.status}`}</Text>
          {result.error ? <Text style={{ color: theme.danger }}>{result.error}</Text> : null}
          {result.values.map((v) => (
            <Text key={v.key} style={{ color: theme.ink }}>{`${v.label}: ${v.formatted}`}</Text>
          ))}
          {result.steps.filter((_, i) => reveal === 0 || i < reveal).map((s, i) => (
            <View key={i} style={{ marginTop: 6 }}>
              <Text style={{ color: theme.accent2 }}>{s.title}</Text>
              <MathText expression={s.expression} color={theme.ink} />
            </View>
          ))}
          {result.warnings.map((w) => (
            <Text key={w} style={{ color: theme.danger }}>{w}</Text>
          ))}
        </View>
      )}

      <Pressable
        accessibilityLabel="Export PNG diagram"
        onPress={async () => {
          try {
            const uri = await captureRef(diagramRef, { format: 'png', quality: 1 });
            if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri);
          } catch {
            /* sharing may be unavailable on web */
          }
        }}
      >
        <Text style={{ color: theme.accent, marginTop: 12 }}>Export PNG</Text>
      </Pressable>
      <Pressable
        accessibilityLabel="Export Markdown study sheet"
        onPress={async () => {
          const md = [
            `# PhysCanvas study sheet — ${moduleId}`,
            '',
            `Status: ${result.status}`,
            '',
            ...result.values.map((v) => `- ${v.label}: ${v.formatted}`),
            '',
            '## Steps',
            ...result.steps.map((s) => `- **${s.title}**: ${s.expression}`),
          ].join('\n');
          const file = new File(Paths.cache, 'physcanvas-study.md');
          await file.write(md);
          if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri);
        }}
      >
        <Text style={{ color: theme.accent }}>Export Markdown</Text>
      </Pressable>
      <Pressable
        accessibilityLabel="Save preset"
        onPress={() => {
          const params =
            moduleId === 'vectors' ? vParams :
            moduleId === 'incline_fbd' ? iParams :
            moduleId === 'pulley_system' ? pParams :
            moduleId === 'torque_rotation' ? tParams :
            moduleId === 'equilibrium_beam' ? eParams :
            moduleId === 'momentum_collision' ? mParams :
            moduleId === 'units_dim' ? uParams :
            moduleId === 'kinematics' ? kParams :
            moduleId === 'work_energy' ? wParams :
            moduleId === 'gravitation_orbit' ? oParams :
            moduleId === 'fluids' ? fParams :
            moduleId === 'oscillations' ? oscParams :
            moduleId === 'waves' ? waveParams : sndParams;
          savePreset({ moduleId, title: `${moduleId} snapshot`, json: JSON.stringify(params) }).catch(() => undefined);
        }}
      >
        <Text style={{ color: theme.accent }}>Save preset</Text>
      </Pressable>
    </ScrollView>
  );

  return (
    <ErrorBoundary>
      <View style={[styles.root, { backgroundColor: theme.bg, flexDirection: wide ? 'row' : 'column' }]}>
        <View style={{ flex: wide ? 1.1 : undefined }}>{diagram}</View>
        <View style={{ flex: 1 }}>{controls}</View>
        <SciNotationBar visible={sci} onInsert={insertSci} ink={theme.ink} panel={theme.panel} />
        <ExplainPanel
          visible={explain}
          moduleTitle={MODULES.find((m) => m.id === moduleId)?.title ?? moduleId}
          problem={MODULES.find((m) => m.id === moduleId)?.blurb ?? ''}
          result={result}
          styleName={settings.teachingStyle}
          theme={theme}
          onClose={() => setExplain(false)}
          onBeat={setBeat}
        />
      </View>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  diagram: { margin: 8, borderWidth: 1, borderRadius: 12, overflow: 'hidden', minHeight: 280 },
  controls: { flex: 1, paddingHorizontal: 12 },
  h: { fontSize: 18, fontWeight: '700', marginVertical: 8 },
  field: { marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 6, flexWrap: 'wrap' },
  preset: { borderWidth: 1, borderRadius: 10, padding: 8, marginVertical: 6 },
});
