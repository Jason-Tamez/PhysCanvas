import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  children: React.ReactNode;
  fallbackColor?: string;
}

interface State {
  error: string | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error: error.message || 'This module hit an unexpected error.' };
  }

  render() {
    if (this.state.error) {
      return (
        <View style={styles.box} accessibilityLabel="Module error">
          <Text style={[styles.title, { color: this.props.fallbackColor ?? '#f0a0a0' }]}>Could not draw this case</Text>
          <Text style={styles.body}>{this.state.error}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  box: { padding: 16, gap: 8 },
  title: { fontSize: 18, fontWeight: '700' },
  body: { color: '#ddd', fontSize: 15, lineHeight: 22 },
});
