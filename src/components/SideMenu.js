import React, { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { PARTY_NAME } from '../config/membership';
import { SECTIONS } from '../config/sections';
import theme from '../config/theme';

const WIDTH = 310;

const MenuItem = ({ icon, title, active, onPress }) => (
  <TouchableOpacity
    style={[styles.item, active && styles.itemActive]}
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={title}
  >
    <MaterialCommunityIcons name={icon} size={22} color={theme.colors.primary} />
    <Text style={[styles.itemText, active && styles.itemTextActive]}>{title}</Text>
  </TouchableOpacity>
);

/** The main menu: slides in from the left over the Home screen. */
const SideMenu = ({ visible, userName, isGuest, onClose, onSelect, onSignInOut }) => {
  const insets = useSafeAreaInsets(); // SafeAreaView gets no insets inside a Modal
  const progress = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) setMounted(true);
    const animation = Animated.timing(progress, { toValue: visible ? 1 : 0, duration: 200, useNativeDriver: true });
    animation.start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
    return () => animation.stop();
  }, [visible, progress]);

  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [-WIDTH, 0] });

  return (
    <Modal visible={mounted} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <Animated.View style={[styles.backdrop, { opacity: progress }]}>
        <Pressable style={styles.fill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close menu" />
      </Animated.View>
      <Animated.View style={[styles.panel, { transform: [{ translateX }] }]}>
        <View style={[styles.header, { paddingTop: insets.top + theme.spacing.lg }]}>
          <Text style={styles.party}>{PARTY_NAME}</Text>
          <Text style={styles.user} numberOfLines={1}>{userName}</Text>
        </View>
        <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + theme.spacing.md }]}>
          <MenuItem icon="home-outline" title="Home" active onPress={onClose} />
          {SECTIONS.map((section) => (
            <MenuItem key={section.id} icon={section.icon} title={section.title} onPress={() => onSelect(section)} />
          ))}
          <View style={styles.divider} />
          <MenuItem
            icon={isGuest ? 'login' : 'logout'}
            title={isGuest ? 'Sign In' : 'Sign Out'}
            onPress={onSignInOut}
          />
        </ScrollView>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(20,24,31,0.5)' },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: WIDTH,
    maxWidth: '85%',
    backgroundColor: theme.colors.surface,
  },
  header: { backgroundColor: theme.colors.primary, padding: theme.spacing.md },
  party: { color: theme.colors.surface, fontSize: 20, fontWeight: theme.fontWeight.bold },
  user: { marginTop: 4, color: 'rgba(255,255,255,0.8)', fontSize: theme.fontSize.small },
  list: { padding: theme.spacing.xs },
  item: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.radius.small,
  },
  itemActive: { backgroundColor: theme.colors.primarySoft },
  itemText: { flex: 1, color: theme.colors.textHigh, fontSize: theme.fontSize.body, fontWeight: theme.fontWeight.medium },
  itemTextActive: { color: theme.colors.primary, fontWeight: theme.fontWeight.bold },
  divider: { height: 1, backgroundColor: theme.colors.border, marginVertical: theme.spacing.xs },
});

export default SideMenu;
