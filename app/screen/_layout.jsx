import React, { useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import PagerView from 'react-native-pager-view'
import { Ionicons } from '@expo/vector-icons'
import { usePathname } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Home from './home'
import Leaderboard from './leaderboard'
import MyCourses from './mycourses'
import Profile from './profile'

const tabs = [
  { key: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { key: 'leaderboard', label: 'Leaderboard', icon: 'trophy-outline', activeIcon: 'trophy' },
  { key: 'mycourses', label: 'My Courses', icon: 'book-outline', activeIcon: 'book' },
  { key: 'profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
]

const pages = [Home, Leaderboard, MyCourses, Profile]

const TabLayout = () => {
  const pathname = usePathname()
  const { width } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const pagerRef = useRef(null)
  const initialPage = Math.max(0, tabs.findIndex((tab) => pathname.endsWith(`/${tab.key}`)))
  const [activeIndex, setActiveIndex] = useState(initialPage)
  const tabBarWidth = Math.min(Math.max(width - 24, 0), 430)
  const isNarrowScreen = width < 360

  const goToPage = (index) => {
    setActiveIndex(index)
    pagerRef.current?.setPage(index)
  }

  return (
    <View style={styles.screen}>
      <PagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={initialPage}
        onPageSelected={({ nativeEvent }) => setActiveIndex(nativeEvent.position)}
        overScrollMode="never"
      >
        {pages.map((Page, index) => (
          <View key={tabs[index].key} style={styles.page}>
            <Page />
          </View>
        ))}
      </PagerView>

      <View
        style={[
          styles.tabBar,
          {
            width: tabBarWidth,
            left: Math.max((width - tabBarWidth) / 2, 12),
            bottom: Math.max(insets.bottom, 8) + 8,
          },
        ]}
      >
        {tabs.map((tab, index) => {
          const isActive = activeIndex === index
          return (
            <View key={tab.key} style={styles.tabSlot}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Open ${tab.label}`}
                onPress={() => goToPage(index)}
                style={[styles.tab, isNarrowScreen && styles.narrowTab, isActive && styles.activeTab]}
              >
                <Ionicons
                  name={isActive ? tab.activeIcon : tab.icon}
                  size={isNarrowScreen ? 18 : 19}
                  color={isActive ? '#ffffff' : '#8893aa'}
                />
                <Text style={[styles.tabLabel, isNarrowScreen && styles.narrowTabLabel, isActive && styles.activeTabLabel]}>
                  {tab.label}
                </Text>
              </Pressable>
            </View>
          )
        })}
      </View>
    </View>
  )
}

export default TabLayout

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f7f9ff',
  },
  pager: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  tabBar: {
    position: 'absolute',
    flexDirection: 'row',
    minHeight: 58,
    paddingHorizontal: 5,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: '#101d43',
    shadowColor: '#07142f',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 18,
    elevation: 12,
  },
  tabSlot: {
    flex: 1,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingVertical: 5,
    borderRadius: 15,
  },
  narrowTab: {
    paddingHorizontal: 1,
  },
  activeTab: {
    backgroundColor: '#5265d6',
    color: '#ffffff',
  },
  tabLabel: {
    marginTop: 2,
    color: '#8893aa',
    fontSize: 9,
    fontWeight: '700',
  },
  narrowTabLabel: {
    fontSize: 8,
  },
  activeTabLabel: {
    color: '#ffffff',
  },
})
