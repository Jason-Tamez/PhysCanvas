import React, { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { buildExplanation, thinkingCard } from '../core/explainer';
import type { TeachingStyle } from '../core/constants';
import type { SolverResult } from '../core/types';
import type { ThemeColors } from '../theme/colors';

export function ExplainPanel({
  visible,
  moduleTitle,
  problem,
  result,
  styleName,
  theme,
  onClose,
  onBeat,
}: {
  visible: boolean;
  moduleTitle: string;
  problem: string;
  result: SolverResult;
  styleName: TeachingStyle;
  theme: ThemeColors;
  onClose: () => void;
  onBeat: (highlight: string | null) => void;
}) {
  const [style, setStyle] = useState<TeachingStyle>(styleName);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [reduce, setReduce] = useState(false);
  const explanation = useMemo(() => buildExplanation(moduleTitle, problem, result, style), [moduleTitle, problem, result, style]);
  const card = thinkingCard(result);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!visible) {
      onBeat(null);
      setPlaying(false);
      setIdx(0);
    }
  }, [visible, onBeat]);

  useEffect(() => {
    if (!visible) return;
    onBeat(explanation.beats[idx]?.highlight ?? null);
  }, [visible, idx, explanation, onBeat]);

  useEffect(() => {
    if (!playing || reduce) return;
    const id = setInterval(() => {
      setIdx((i) => {
        if (i >= explanation.beats.length - 1) {
          setPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, 1400 / speed);
    return () => clearInterval(id);
  }, [playing, speed, explanation.beats.length, reduce]);

  if (!visible) return null;
  const beat = explanation.beats[idx];
  return (
    <View style={[styles.sheet, { backgroundColor: theme.panel, borderColor: theme.border }]} accessibilityLabel="Explanation drawer">
      <ScrollView>
        <Text style={[styles.h, { color: theme.ink }]}>{explanation.title}</Text>
        <View style={styles.row}>
          <Pressable onPress={() => setStyle('concise')} accessibilityRole="button" accessibilityLabel="Concise Walkthrough">
            <Text style={{ color: style === 'concise' ? theme.accent : theme.muted }}>Concise Walkthrough</Text>
          </Pressable>
          <Pressable onPress={() => setStyle('deep')} accessibilityRole="button" accessibilityLabel="Deep Intuition">
            <Text style={{ color: style === 'deep' ? theme.accent : theme.muted }}>Deep Intuition</Text>
          </Pressable>
        </View>
        <View style={[styles.card, { borderColor: theme.border }]}>
          <Text style={{ color: theme.accent2, fontWeight: '700' }}>Thinking Process</Text>
          <Text style={{ color: theme.ink }}>Clues: {card.clues.join(' ')}</Text>
          <Text style={{ color: theme.ink }}>Why: {card.why}</Text>
          {card.chain.map((c) => (
            <Text key={c} style={{ color: theme.muted }}>• {c}</Text>
          ))}
          <Text style={{ color: theme.ink }}>Verify: {card.verify}</Text>
        </View>
        {beat ? (
          <View style={{ marginTop: 8 }}>
            <Text style={{ color: theme.accent, fontWeight: '700' }}>{beat.title}</Text>
            <Text style={{ color: theme.ink }}>{beat.body}</Text>
            {beat.predictPrompt ? <Text style={{ color: theme.accent2 }}>{beat.predictPrompt}</Text> : null}
          </View>
        ) : null}
        <View style={styles.row}>
          <Pressable onPress={() => setIdx((i) => Math.max(0, i - 1))} accessibilityRole="button" accessibilityLabel="Previous explanation beat">
            <Text style={{ color: theme.ink }}>Previous</Text>
          </Pressable>
          <Pressable onPress={() => setPlaying((p) => !p)} accessibilityRole="button" accessibilityLabel="Play or pause walkthrough">
            <Text style={{ color: theme.accent }}>{playing ? 'Pause' : 'Play'}</Text>
          </Pressable>
          <Pressable onPress={() => setIdx((i) => Math.min(explanation.beats.length - 1, i + 1))} accessibilityRole="button" accessibilityLabel="Next explanation beat">
            <Text style={{ color: theme.ink }}>Next</Text>
          </Pressable>
        </View>
        <View style={styles.row}>
          {[0.75, 1, 1.5].map((s) => (
            <Pressable key={s} onPress={() => setSpeed(s)} accessibilityRole="button" accessibilityLabel={`Walkthrough speed ${s}x`}>
              <Text style={{ color: speed === s ? theme.accent : theme.muted }}>{`${s}x`}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={{ color: theme.accent2, marginTop: 8 }}>{explanation.boxedAnswer}</Text>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close explanation">
          <Text style={{ color: theme.danger, marginTop: 8 }}>Close</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { position: 'absolute', left: 8, right: 8, bottom: 8, maxHeight: '62%', borderWidth: 1, borderRadius: 14, padding: 12 },
  h: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  row: { flexDirection: 'row', gap: 12, flexWrap: 'wrap', marginVertical: 6 },
  card: { borderWidth: 1, borderRadius: 10, padding: 8, gap: 4 },
});
