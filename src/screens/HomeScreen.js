import React, { useCallback, useContext, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert, RefreshControl, Share } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import { AuthContext } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { fetchActiveQuotes } from '../services/quoteService';
import FeatureTile from '../components/FeatureTile';
import SideMenu from '../components/SideMenu';
import { isApprovedMember as checkApprovedMember } from '../utils/membership';
import { PARTY_NAME } from '../config/membership';
import { SECTIONS } from '../config/sections';
import theme from '../config/theme';
import useHeaderPadding from '../hooks/useHeaderPadding';

const HomeScreen = ({ navigation }) => {
  const { user, mode, signOut, refreshProfile } = useContext(AuthContext);
  const headerPadding = useHeaderPadding();
  const { lang, toggleLang, loc } = useLanguage();
  const [menuVisible, setMenuVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [todayMsg, setTodayMsg] = useState(null);

  const isGuest = mode === 'guest';

  const loadToday = useCallback(() => {
    fetchActiveQuotes()
      .then((d) => setTodayMsg(d?.active?.today_message || null))
      .catch(() => {});
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (mode === 'authenticated') {
        refreshProfile();
      }
      loadToday();
    }, [mode, refreshProfile, loadToday]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    loadToday();
    if (mode === 'authenticated') await refreshProfile();
    setRefreshing(false);
  }, [mode, refreshProfile, loadToday]);

  const handleShareReferral = useCallback(async () => {
    if (!user?.referralCode) return;
    try {
      await Share.share({
        message: `Join ${PARTY_NAME} with my referral code: ${user.referralCode}\n\nDownload the ${PARTY_NAME} app and use this code when registering as a member.`,
      });
    } catch (err) {
      // User dismissed the sheet or sharing isn't available — no-op.
    }
  }, [user?.referralCode]);

  const goToProfile = useCallback(() => {
    if (mode !== 'authenticated') return;
    navigation.navigate('Profile');
  }, [mode, navigation]);
  const isApprovedMember = checkApprovedMember(user);
  const isPending = user?.membershipStatus === 'pending';
  const isRejected = user?.membershipStatus === 'rejected';

  const badge = useMemo(() => {
    if (isGuest) return { label: 'GUEST MODE', tone: 'muted' };
    if (isApprovedMember && user?.role === 'leader') return { label: 'LEADER', tone: 'success' };
    if (isApprovedMember) return { label: 'MEMBER', tone: 'success' };
    if (isPending) return { label: 'MEMBER · PENDING', tone: 'warn' };
    if (isRejected) return { label: 'SUPPORTER', tone: 'muted' };
    return { label: 'SUPPORTER', tone: 'muted' };
  }, [isGuest, isApprovedMember, isPending, isRejected, user?.role]);

  const avatarLetter = isGuest ? 'G' : (user?.fullName?.[0] || 'S').toUpperCase();

  const openSection = ({ screen, params }) => {
    setMenuVisible(false);
    navigation.navigate(screen, params);
  };

  const goToChat = () => {
    if (isGuest || !user) {
      Alert.alert('Sign in required', 'Please sign in to chat with our team.');
      return;
    }
    if (user.role === 'admin') {
      navigation.navigate('AdminChatList');
    } else {
      navigation.navigate('Chat', { partnerName: 'Admin Support' });
    }
  };

  const handleSignInOut = () => {
    setMenuVisible(false);
    if (isGuest) {
      signOut(); // leaves guest mode and opens the login screen
      return;
    }
    Alert.alert('Sign Out', 'Sign out of your account?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Yes', style: 'destructive', onPress: () => signOut() },
    ]);
  };

  return (
    <View style={styles.page}>
      <View style={[styles.header, headerPadding]}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => setMenuVisible(true)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Open menu"
        >
          <MaterialCommunityIcons name="menu" size={24} color={theme.colors.textHigh} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.avatar, isGuest && styles.avatarGuest]}
          onPress={goToProfile}
          disabled={isGuest}
          activeOpacity={0.7}
        >
          <Text style={styles.avatarLetter}>{avatarLetter}</Text>
        </TouchableOpacity>

        <View style={[styles.badge, styles[`badge_${badge.tone}`]]}>
          <Text style={[styles.badgeText, styles[`badgeText_${badge.tone}`]]}>{badge.label}</Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.langButton} onPress={toggleLang} activeOpacity={0.7}>
            <Text style={styles.langText}>{lang === 'en' ? 'اردو' : 'EN'}</Text>
          </TouchableOpacity>
          {(!isGuest && isApprovedMember) && (
            <TouchableOpacity style={styles.chatButton} onPress={goToChat} activeOpacity={0.7}>
              <MaterialCommunityIcons name="chat-outline" size={20} color={theme.colors.textHigh} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {isPending ? (
        <View style={styles.pendingBanner}>
          <MaterialCommunityIcons name="clock-outline" size={18} color={theme.colors.notification} />
          <Text style={styles.pendingText}>
            Your member application is under review. An admin will approve it shortly.
          </Text>
        </View>
      ) : null}

      {isApprovedMember && user?.referralCode ? (
        <View style={styles.referralBanner}>
          <MaterialCommunityIcons name="ticket-confirmation-outline" size={18} color={theme.colors.success} />
          <Text style={styles.referralText}>
            Your referral code: <Text style={styles.referralCode}>{user.referralCode}</Text>
            {'  '}·{'  '}
            <Text style={styles.referralCount}>{user.referralCount || 0}</Text> referrals
          </Text>
          <TouchableOpacity onPress={handleShareReferral} style={styles.shareButton} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <MaterialCommunityIcons name="share-variant" size={18} color={theme.colors.success} />
          </TouchableOpacity>
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.grid}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
      >
        <View style={styles.welcome}>
          <Text style={styles.welcomeTitle}>
            {isGuest ? 'Welcome, Guest' : `Welcome, ${user?.fullName?.split(' ')[0] || 'friend'}`}
          </Text>
          <Text style={styles.welcomeSubtitle}>
            {isApprovedMember
              ? 'Full member access. Explore all features below.'
              : 'Explore the party, its news and its activities.'}
          </Text>
        </View>

        {todayMsg ? (
          <View style={styles.todayCard}>
            <Text style={styles.todayLabel}>TODAY&apos;S MESSAGE</Text>
            <Text style={styles.todayText}>{loc(todayMsg.text)}</Text>
            {loc(todayMsg.attribution) ? (
              <Text style={styles.todayAttr}>— {loc(todayMsg.attribution)}</Text>
            ) : null}
          </View>
        ) : null}

        <View style={styles.gridRows}>
          {SECTIONS.reduce((rows, feature, i) => {
            if (i % 2 === 0) rows.push([feature]);
            else rows[rows.length - 1].push(feature);
            return rows;
          }, []).map((row, rowIdx) => (
            <View key={rowIdx} style={styles.row}>
              {row.map((feature) => (
                <FeatureTile
                  key={feature.id}
                  title={feature.title}
                  icon={feature.icon}
                  tint={feature.tint}
                  onPress={() => openSection(feature)}
                />
              ))}
              {row.length === 1 ? <View style={styles.emptyTile} /> : null}
            </View>
          ))}
        </View>
      </ScrollView>

      <SideMenu
        visible={menuVisible}
        userName={isGuest ? 'Guest' : user?.fullName}
        isGuest={isGuest}
        onClose={() => setMenuVisible(false)}
        onSelect={openSection}
        onSignInOut={handleSignInOut}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.xl,
    paddingBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarGuest: {
    backgroundColor: theme.colors.success,
  },
  avatarLetter: {
    color: theme.colors.surface,
    fontWeight: theme.fontWeight.bold,
    fontSize: theme.fontSize.label,
  },
  badge: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#E2E8F0',
  },
  badge_muted: { backgroundColor: '#E2E8F0' },
  badge_success: { backgroundColor: '#DCFCE7' },
  badge_warn: { backgroundColor: '#FEF3C7' },
  badgeText: {
    fontSize: 11,
    fontWeight: theme.fontWeight.bold,
    letterSpacing: 1,
  },
  badgeText_muted: { color: theme.colors.textMedium },
  badgeText_success: { color: theme.colors.success },
  badgeText_warn: { color: '#92400E' },
  headerActions: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.button,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
  },
  chatButton: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.button,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
  },
  langButton: {
    height: 40,
    minWidth: 44,
    paddingHorizontal: 12,
    borderRadius: theme.radius.button,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
  },
  langText: {
    fontSize: theme.fontSize.small,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
  todayCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.card,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  todayLabel: {
    color: theme.colors.accent,
    fontSize: 11,
    fontWeight: theme.fontWeight.bold,
    letterSpacing: 1.2,
  },
  todayText: {
    color: theme.colors.surface,
    fontSize: theme.fontSize.label,
    fontWeight: theme.fontWeight.semi,
    lineHeight: 24,
    marginTop: 8,
  },
  todayAttr: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: theme.fontSize.small,
    marginTop: 8,
  },
  pendingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    marginHorizontal: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.small,
    gap: 8,
  },
  pendingText: {
    flex: 1,
    color: '#92400E',
    fontSize: theme.fontSize.small,
    lineHeight: 18,
  },
  referralBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    marginHorizontal: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.small,
    gap: 8,
  },
  referralText: {
    flex: 1,
    color: '#166534',
    fontSize: theme.fontSize.small,
  },
  shareButton: {
    marginLeft: 6,
    padding: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(22,101,52,0.08)',
  },
  referralCode: {
    fontWeight: theme.fontWeight.bold,
    letterSpacing: 1,
  },
  referralCount: {
    fontWeight: theme.fontWeight.bold,
  },
  grid: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  welcome: {
    marginBottom: theme.spacing.md,
  },
  welcomeTitle: {
    fontSize: theme.fontSize.title,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textHigh,
  },
  welcomeSubtitle: {
    marginTop: 4,
    fontSize: theme.fontSize.small,
    color: theme.colors.textMedium,
  },
  gridRows: {
    gap: theme.spacing.md,
  },
  // Same padding and border as FeatureTile, so a tile alone in its row keeps its size.
  emptyTile: { flex: 1, padding: theme.spacing.md, borderWidth: 1, borderColor: 'transparent' },
  row: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
});

export default HomeScreen;
