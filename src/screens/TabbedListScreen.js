import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import NewsListScreen from './NewsListScreen';
import PostListScreen from './PostListScreen';
import theme from '../config/theme';
import useHeaderPadding from '../hooks/useHeaderPadding';

/** One section with several lists, e.g. News | Reports | Interviews. */
const TabbedListScreen = ({ navigation, route }) => {
  const headerPadding = useHeaderPadding();
  const { title, tabs } = route.params;
  const [active, setActive] = useState(tabs[0]);

  return (
    <View style={styles.page}>
      <View style={[styles.header, headerPadding]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <MaterialCommunityIcons name="chevron-left" size={28} color={theme.colors.textHigh} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.tabs}>
        {tabs.map((tab) => {
          const selected = tab.label === active.label;
          return (
            <TouchableOpacity
              key={tab.label}
              style={[styles.tab, selected && styles.tabSelected]}
              onPress={() => setActive(tab)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.tabText, selected && styles.tabTextSelected]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {active.source === 'news' ? (
        <NewsListScreen embedded navigation={navigation} />
      ) : (
        <PostListScreen
          key={active.type}
          embedded
          navigation={navigation}
          route={{ params: { type: active.type, title: active.label } }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    justifyContent: 'space-between',
  },
  backBtn: { padding: 4 },
  headerSpacer: { width: 28 },
  headerTitle: { fontSize: theme.fontSize.subtitle, fontWeight: theme.fontWeight.bold, color: theme.colors.textHigh },
  tabs: { flexDirection: 'row', gap: 8, paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.sm },
  tab: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.small,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  tabSelected: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  tabText: { color: theme.colors.textHigh, fontWeight: theme.fontWeight.semi },
  tabTextSelected: { color: theme.colors.surface },
});

export default TabbedListScreen;
