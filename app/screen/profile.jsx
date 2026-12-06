import React, { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Appearance,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from '../../firebase.config'

const THEME_KEY = '@mentora/theme-mode'
const NOTIFICATIONS_KEY = '@mentora/notifications-enabled'

const getDisplayName = (user) => {
  if (user?.displayName) return user.displayName
  const emailName = user?.email?.split('@')[0]
  if (!emailName) return 'Learner'

  return emailName
    .replace(/[._-]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

const getInitials = (name) => name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()

const Profile = () => {
  const router = useRouter()
  const { width } = useWindowDimensions()
  const isCompact = width < 380
  const horizontalInset = width >= 600 ? 28 : isCompact ? 14 : 20
  const [user, setUser] = useState(auth.currentUser)
  const [themeMode, setThemeMode] = useState('system')
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  useEffect(() => {
    const loadPreferences = async () => {
      const [savedTheme, savedNotifications] = await Promise.all([
        AsyncStorage.getItem(THEME_KEY),
        AsyncStorage.getItem(NOTIFICATIONS_KEY),
      ])

      if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
        setThemeMode(savedTheme)
        Appearance.setColorScheme(savedTheme === 'system' ? 'unspecified' : savedTheme)
      }
      if (savedNotifications !== null) setNotificationsEnabled(savedNotifications === 'true')
    }

    loadPreferences()
  }, [])

  const setTheme = async (mode) => {
    setThemeMode(mode)
    Appearance.setColorScheme(mode === 'system' ? 'unspecified' : mode)
    await AsyncStorage.setItem(THEME_KEY, mode)
  }

  const setNotifications = async (enabled) => {
    setNotificationsEnabled(enabled)
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, String(enabled))
  }

  const handleLogout = () => {
    Alert.alert('Log out of Mentora?', 'You can sign back in whenever you are ready.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          setIsLoggingOut(true)
          try {
            await signOut(auth)
            router.replace('/sign-in')
          } catch {
            Alert.alert('Could not log out', 'Please try again.')
          } finally {
            setIsLoggingOut(false)
          }
        },
      },
    ])
  }

  const name = getDisplayName(user)
  const initials = useMemo(() => getInitials(name), [name])
  const isDark = themeMode === 'dark'
  const palette = isDark ? darkPalette : lightPalette

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: palette.screen }]}
      contentContainerStyle={[styles.content, width >= 600 && styles.wideContent]}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.hero, { backgroundColor: palette.hero, paddingHorizontal: horizontalInset }]}>
        <View style={styles.identityRow}>
          <View style={[styles.avatar, isCompact && styles.compactAvatar]}>
            <Text style={[styles.avatarText, isCompact && styles.compactAvatarText]}>{initials}</Text>
          </View>
          <View style={styles.identityCopy}>
            <Text style={[styles.name, isCompact && styles.compactName]} numberOfLines={1}>{name}</Text>
            <Text style={styles.email} numberOfLines={1}>{user?.email || 'Not signed in'}</Text>
            <View style={styles.verifiedRow}>
              <Ionicons name={user?.emailVerified ? 'checkmark-circle' : 'information-circle'} size={14} color="#9ce6c0" />
              <Text style={styles.verifiedText}>{user?.emailVerified ? 'Verified account' : 'Email verification pending'}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={[styles.sectionHeader, { paddingHorizontal: horizontalInset }]}>
        <Text style={[styles.sectionTitle, { color: palette.title }]}>Preferences</Text>
        <Text style={[styles.sectionHint, { color: palette.muted }]}>Make Mentora feel like yours</Text>
      </View>

      <View style={[styles.card, { backgroundColor: palette.card, marginHorizontal: horizontalInset }]}>
        <View style={styles.settingHeader}>
          <View style={[styles.settingIcon, { backgroundColor: '#ece9ff' }]}>
            <Ionicons name="color-palette-outline" size={20} color="#5b4bd8" />
          </View>
          <View style={styles.settingCopy}>
            <Text style={[styles.settingTitle, { color: palette.title }]}>Theme</Text>
            <Text style={[styles.settingDescription, { color: palette.muted }]}>Choose your preferred appearance</Text>
          </View>
        </View>
        <View style={[styles.themeOptions, { backgroundColor: palette.optionBackground }]}>
          {[
            ['system', 'phone-portrait-outline', 'System'],
            ['light', 'sunny-outline', 'Light'],
            ['dark', 'moon-outline', 'Dark'],
          ].map(([mode, icon, label]) => (
            <Pressable
              key={mode}
              onPress={() => setTheme(mode)}
              style={[styles.themeOption, themeMode === mode && styles.activeThemeOption]}
            >
              <Ionicons name={icon} size={17} color={themeMode === mode ? '#ffffff' : palette.muted} />
              <Text style={[styles.themeLabel, { color: themeMode === mode ? '#ffffff' : palette.muted }]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: palette.card, marginHorizontal: horizontalInset }]}>
        <View style={styles.settingHeader}>
          <View style={[styles.settingIcon, { backgroundColor: '#e5f7ff' }]}>
            <Ionicons name="notifications-outline" size={20} color="#08a9e7" />
          </View>
          <View style={styles.settingCopy}>
            <Text style={[styles.settingTitle, { color: palette.title }]}>Notifications</Text>
            <Text style={[styles.settingDescription, { color: palette.muted }]}>Learning reminders and updates</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotifications}
            trackColor={{ false: '#d7dce8', true: '#aeb8ff' }}
            thumbColor={notificationsEnabled ? '#5265d6' : '#f7f9ff'}
          />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: palette.card, marginHorizontal: horizontalInset }]}>
        <Pressable style={styles.actionRow} onPress={() => router.push('/help-support')}>
          <View style={[styles.settingIcon, { backgroundColor: '#fff0df' }]}>
            <Ionicons name="help-circle-outline" size={20} color="#ec8c35" />
          </View>
          <View style={styles.settingCopy}>
            <Text style={[styles.settingTitle, { color: palette.title }]}>Help & Support</Text>
            <Text style={[styles.settingDescription, { color: palette.muted }]}>Get help with your learning journey</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={palette.muted} />
        </Pressable>
        <View style={[styles.divider, { backgroundColor: palette.divider }]} />
        <Pressable style={styles.actionRow} onPress={() => Alert.alert('Mentora', 'Learn with purpose. Grow at your pace.')}>
          <View style={[styles.settingIcon, { backgroundColor: '#e9f8ec' }]}>
            <Ionicons name="information-circle-outline" size={20} color="#2eaa62" />
          </View>
          <View style={styles.settingCopy}>
            <Text style={[styles.settingTitle, { color: palette.title }]}>About Mentora</Text>
            <Text style={[styles.settingDescription, { color: palette.muted }]}>Version 1.0.0</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={palette.muted} />
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Log out of Mentora"
        disabled={isLoggingOut}
        onPress={handleLogout}
        style={({ pressed }) => [styles.logoutButton, { marginHorizontal: horizontalInset }, pressed && styles.pressed, isLoggingOut && styles.disabled]}
      >
        <Ionicons name="log-out-outline" size={20} color="#d94c63" />
        <Text style={styles.logoutText}>{isLoggingOut ? 'Logging out...' : 'Log out'}</Text>
      </Pressable>

      <Text style={[styles.footer, { color: palette.muted }]}>Mentora · Learn with purpose</Text>
    </ScrollView>
  )
}

export default Profile

const lightPalette = {
  screen: '#f7f9ff',
  card: '#ffffff',
  title: '#17213b',
  muted: '#78849a',
  hero: '#07142f',
  optionBackground: '#f1f3fa',
  divider: '#edf0f6',
}

const darkPalette = {
  screen: '#10182e',
  card: '#1a2643',
  title: '#ffffff',
  muted: '#aeb9d0',
  hero: '#070f25',
  optionBackground: '#263452',
  divider: '#2c3a59',
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: 110 },
  wideContent: { width: '100%', maxWidth: 620, alignSelf: 'center' },
  hero: { borderBottomLeftRadius: 30, borderBottomRightRadius: 30, paddingHorizontal: 22, paddingTop: 26, paddingBottom: 28 },
  heroTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroKicker: { color: '#9eadd0', fontSize: 11, fontWeight: '800', letterSpacing: 1.8 },
  identityRow: { flexDirection: 'row', alignItems: 'center', marginTop: 22 },
  avatar: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center', borderRadius: 36, backgroundColor: '#5265d6', borderWidth: 3, borderColor: '#ffffff' },
  compactAvatar: { width: 60, height: 60, borderRadius: 30 },
  avatarText: { color: '#ffffff', fontSize: 25, fontWeight: '800' },
  compactAvatarText: { fontSize: 21 },
  identityCopy: { flex: 1, marginLeft: 16 },
  name: { color: '#ffffff', fontSize: 24, fontWeight: '800' },
  compactName: { fontSize: 20 },
  email: { color: '#c2cce1', fontSize: 13, marginTop: 4 },
  verifiedRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  verifiedText: { color: '#9ce6c0', fontSize: 11, fontWeight: '700', marginLeft: 5 },
  sectionHeader: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 12 },
  sectionTitle: { fontSize: 20, fontWeight: '800' },
  sectionHint: { fontSize: 12, marginTop: 4 },
  card: { marginHorizontal: 20, marginBottom: 12, padding: 16, borderRadius: 18 },
  settingHeader: { flexDirection: 'row', alignItems: 'center' },
  settingIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 13 },
  settingCopy: { flex: 1, marginLeft: 12 },
  settingTitle: { fontSize: 15, fontWeight: '800' },
  settingDescription: { fontSize: 12, marginTop: 4 },
  themeOptions: { flexDirection: 'row', marginTop: 16, padding: 4, borderRadius: 13 },
  themeOption: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 38, borderRadius: 10 },
  activeThemeOption: { backgroundColor: '#5265d6' },
  themeLabel: { fontSize: 11, fontWeight: '700', marginLeft: 5 },
  actionRow: { flexDirection: 'row', alignItems: 'center', minHeight: 54 },
  divider: { height: 1, marginVertical: 8 },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 52, marginHorizontal: 20, marginTop: 8, borderWidth: 1, borderColor: '#f1b4bf', borderRadius: 15, backgroundColor: '#fff5f6' },
  logoutText: { color: '#d94c63', fontSize: 15, fontWeight: '800', marginLeft: 8 },
  footer: { fontSize: 11, textAlign: 'center', marginTop: 18 },
  pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
  disabled: { opacity: 0.55 },
})
