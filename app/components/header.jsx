import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../../firebase.config'

const getNameFromUser = (user) => {
  if (user?.displayName) return user.displayName

  const emailName = user?.email?.split('@')[0]
  if (emailName) {
    return emailName
      .replace(/[._-]+/g, ' ')
      .split(' ')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ')
  }

  return 'Learner'
}

const Header = ({ points = 3500, onSearch }) => {
  const insets = useSafeAreaInsets()
  const [name, setName] = useState('Learner')

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setName(getNameFromUser(user))
    })

    return unsubscribe
  }, [])

  return (
    <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) + 8 }]}>
      <View style={styles.topRow}>
        <View style={styles.profileArea}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={23} color="#5265d6" />
          </View>
          <View style={styles.greeting}>
            <Text style={styles.welcome}>Welcome,</Text>
            <Text style={styles.name} numberOfLines={1}>{name}</Text>
          </View>
        </View>

        <View style={styles.pointsBadge}>
          <View style={styles.coin}>
            <Ionicons name="star" size={14} color="#fff4a3" />
          </View>
          <Text style={styles.points}>{points}</Text>
        </View>
      </View>

      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search Projects"
          placeholderTextColor="#9a9aa8"
          onChangeText={onSearch}
          returnKeyType="search"
          accessibilityLabel="Search projects"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Search"
          onPress={() => onSearch?.('')}
          style={({ pressed }) => [styles.searchButton, pressed && styles.searchPressed]}
        >
          <Ionicons name="search" size={23} color="#ffffff" />
        </Pressable>
      </View>
    </View>
  )
}

export default Header

const styles = StyleSheet.create({
  header: {
    width: '100%',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    backgroundColor: '#07142f',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
  },
  profileArea: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  avatar: {
    width: 43,
    height: 43,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: '#f3f1ff',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  greeting: {
    marginLeft: 10,
    minWidth: 0,
  },
  welcome: {
    color: '#aab8d3',
    fontSize: 12,
    fontWeight: '600',
  },
  name: {
    maxWidth: 170,
    marginTop: 2,
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 5,
    paddingRight: 11,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: 'rgba(82, 101, 214, 0.32)',
  },
  coin: {
    width: 29,
    height: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
    borderRadius: 15,
    backgroundColor: '#f2a928',
    borderWidth: 2,
    borderColor: '#ffd765',
  },
  points: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    marginTop: 18,
    paddingLeft: 16,
    paddingRight: 5,
    borderRadius: 25,
    backgroundColor: '#ffffff',
  },
  searchInput: {
    flex: 1,
    height: 48,
    paddingVertical: 0,
    color: '#252342',
    fontSize: 14,
  },
  searchButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: '#5265d6',
  },
  searchPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
})