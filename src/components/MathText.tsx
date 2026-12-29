import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { toSubscript, toSuperscript } from '../core/format';

interface Props {
  expression: string;
  color?: string;
  size?: number;
}

function renderInline(expr: string, color: string, size: number): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const re = /sqrt\(([^)]+)\)|([A-Za-zμθωβΣΔ]+)_\{?([A-Za-z0-9+\-]+)\}?|\^\{?([A-Za-z0-9+\-n]+)\}?/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(expr))) {
    if (m.index > last) {
      nodes.push(
        <Text key={`t${k++}`} style={{ color, fontSize: size, fontFamily: 'Georgia' }}>
          {expr.slice(last, m.index)}
        </Text>,
      );
    }
    if (m[1] !== undefined) {
      nodes.push(
        <Text key={`r${k++}`} style={{ color, fontSize: size, fontFamily: 'Georgia' }}>
          √({m[1]})
        </Text>,
      );
    } else if (m[3] !== undefined) {
      nodes.push(
        <Text key={`s${k++}`} style={{ color, fontSize: size, fontFamily: 'Georgia' }}>
          {m[2]}
          <Text style={{ fontSize: size * 0.7 }}>{toSubscript(m[3])}</Text>
        </Text>,
      );
    } else if (m[4] !== undefined) {
      nodes.push(
        <Text key={`p${k++}`} style={{ color, fontSize: size * 0.75, fontFamily: 'Georgia' }}>
          {toSuperscript(m[4])}
        </Text>,
      );
    }
    last = m.index + m[0].length;
  }
  if (last < expr.length) {
    nodes.push(
      <Text key={`e${k++}`} style={{ color, fontSize: size, fontFamily: 'Georgia' }}>
        {expr.slice(last)}
      </Text>,
    );
  }
  return nodes;
}

export function MathText({ expression, color = '#f3efe2', size = 16 }: Props) {
  const frac = expression.match(/^(.*)\{([^}]+)\}\{([^}]+)\}(.*)$/) || expression.match(/^([^/]+)\/([^/]+)$/);
  if (expression.includes('{') && expression.includes('}/{')) {
    const parts = expression.split(/\{([^}]+)\}\/\{([^}]+)\}/);
    return (
      <View style={styles.row} accessibilityLabel={expression}>
        {parts.map((part, i) =>
          i % 3 === 1 ? (
            <View key={i} style={styles.frac}>
              <Text style={{ color, fontSize: size * 0.9, fontFamily: 'Georgia' }}>{part}</Text>
              <View style={[styles.bar, { backgroundColor: color }]} />
              <Text style={{ color, fontSize: size * 0.9, fontFamily: 'Georgia' }}>{parts[i + 1]}</Text>
            </View>
          ) : i % 3 === 2 ? null : (
            <Text key={i} style={{ color, fontSize: size, fontFamily: 'Georgia' }}>
              {part}
            </Text>
          ),
        )}
      </View>
    );
  }
  if (frac && frac.length === 3) {
    return (
      <View style={styles.frac} accessibilityLabel={expression}>
        <Text style={{ color, fontSize: size * 0.9 }}>{frac[1]}</Text>
        <View style={[styles.bar, { backgroundColor: color }]} />
        <Text style={{ color, fontSize: size * 0.9 }}>{frac[2]}</Text>
      </View>
    );
  }
  return (
    <Text style={styles.wrap} accessibilityLabel={expression}>
      {renderInline(expression, color, size)}
    </Text>
  );
}

const styles = StyleSheet.create({
  wrap: { flexWrap: 'wrap' },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  frac: { alignItems: 'center', marginHorizontal: 4 },
  bar: { height: 1, alignSelf: 'stretch', minWidth: 18, marginVertical: 2 },
});
