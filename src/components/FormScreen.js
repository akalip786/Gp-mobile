import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import theme from '../config/theme';

/** Shared layout of the member and leader application forms. */
const FormScreen = ({ title, subtitle, progress, error, submitLabel, onSubmit, onBack, busy, scrollRef, children }) => (
  <SafeAreaView style={styles.page}>
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} disabled={busy} accessibilityRole="button" accessibilityLabel="Back">
          <MaterialCommunityIcons name="chevron-left" size={30} color={theme.colors.textHigh} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </View>
      {progress ? (
        <View style={styles.track}>
          <View style={[styles.bar, { width: `${progress * 100}%` }]} />
        </View>
      ) : null}

      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>{children}</View>
      </ScrollView>

      <View style={styles.footer}>
        {error ? (
          <Text style={styles.error} accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}
        <TouchableOpacity
          style={[styles.button, busy && styles.buttonBusy]}
          onPress={onSubmit}
          disabled={busy}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>{submitLabel}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: theme.spacing.md },
  headerText: { flex: 1, marginLeft: theme.spacing.xs },
  title: { fontSize: theme.fontSize.subtitle, fontWeight: theme.fontWeight.bold, color: theme.colors.textHigh },
  subtitle: { marginTop: 2, fontSize: theme.fontSize.small, color: theme.colors.textMedium },
  track: { height: 4, backgroundColor: theme.colors.border },
  bar: { height: 4, backgroundColor: theme.colors.primary },
  content: { padding: theme.spacing.md },
  card: { backgroundColor: theme.colors.surface, borderRadius: theme.radius.card, padding: theme.spacing.md },
  footer: {
    padding: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  error: {
    color: theme.colors.error,
    fontSize: theme.fontSize.small,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  button: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.button,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  buttonBusy: { opacity: 0.6 },
  buttonText: { color: theme.colors.surface, fontSize: theme.fontSize.label, fontWeight: theme.fontWeight.bold },
});

export default FormScreen;
