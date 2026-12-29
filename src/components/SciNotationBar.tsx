import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
  visible: boolean;
  onInsert: (token: string) => void;
  ink: string;
  panel: string;
}

export function SciNotationBar({ visible, onInsert, ink, panel }: Props) {
  if (!visible) return null;
  const keys = ['×10ⁿ', '±', 'e', '7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', '⌫'];
  return (
    <View style={[styles.bar, { backgroundColor: panel }]} accessibilityLabel="Scientific notation helper">
      {keys.map((k) => (
        <Pressable
          key={k}
          onPress={() => onInsert(k)}
          style={styles.key}
          accessibilityLabel={`Insert ${k}`}
          accessibilityRole="button"
        >
          <Text style={[styles.label, { color: ink }]}>{k}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', flexWrap: 'wrap', padding: 6, gap: 6 },
  key: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8, minWidth: 40, alignItems: 'center' },
  label: { fontSize: 16, fontWeight: '600' },
});
