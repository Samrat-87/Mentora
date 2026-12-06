import { Ionicons } from '@expo/vector-icons'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { useRouter } from 'expo-router'

const Practices = () => {
  const router = useRouter()
  const practiceItems = [
    {
      title: 'Quiz',
      route: '/practices/quize',
      icon: 'help-circle',
      accent: '#f32f87',
      iconBackground: '#ff79af',
    },
    {
      title: 'Flashcards',
      route: '/practices/flashcard',
      icon: 'copy',
      accent: '#ff7142',
      iconBackground: '#ffb13b',
    },
    {
      title: 'Question &\nAnswer',
      route: '/practices/question-ans',
      icon: 'trophy',
      accent: '#6252d8',
      iconBackground: '#8f83ff',
    },
  ]

  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Practices</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >
        {practiceItems.map((item) => (
          <Pressable
            key={item.title}
            accessibilityRole="button"
            accessibilityLabel={`Open ${item.title.replace('\n', ' ')}`}
            onPress={() => router.push(item.route)}
            style={({ pressed }) => [styles.card, { backgroundColor: item.accent }, pressed && styles.cardPressed]}
          >
            <Text style={styles.cardTitle}>{item.title}</Text>
            <View style={[styles.iconOrb, { backgroundColor: item.iconBackground }]}>
              <Ionicons name={item.icon} size={42} color="#ffffff" />
            </View>
            <View style={styles.sparkleOne} />
            <View style={styles.sparkleTwo} />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  )
}

export default Practices

const styles = StyleSheet.create({
  section: {
    paddingTop: 18,
    paddingBottom: 4,
    backgroundColor: '#f7f9ff',
  },
  heading: {
    marginHorizontal: 20,
    marginBottom: 12,
    color: '#101d43',
    fontSize: 20,
    fontWeight: '800',
  },
  list: {
    paddingHorizontal: 20,
    gap: 10,
  },
  card: {
    width: 116,
    height: 114,
    justifyContent: 'space-between',
    overflow: 'hidden',
    padding: 12,
    borderRadius: 13,
  },
  cardPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.97 }],
  },
  cardTitle: {
    zIndex: 2,
    color: '#ffffff',
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '700',
  },
  iconOrb: {
    position: 'absolute',
    right: -8,
    bottom: -8,
    width: 70,
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 35,
    transform: [{ rotate: '-12deg' }],
  },
  sparkleOne: {
    position: 'absolute',
    right: 65,
    bottom: 24,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  sparkleTwo: {
    position: 'absolute',
    right: 48,
    bottom: 14,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
})