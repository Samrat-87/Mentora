import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'

const index = () => {
  const router = useRouter()

  return (
    <View style={styles.screen}>
      <StatusBar style="light" backgroundColor="#07142f" translucent={false} />
      <View style={styles.accentTop} />
      <View style={styles.accentSide} />

      <View style={styles.content}>
        <View style={styles.logoFrame}>
          <Image
            source={require('../assets/image/logo.jpeg')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <View style={styles.copy}>
          <Text style={styles.eyebrow}>LEARN. GROW. ACHIEVE.</Text>
          <Text style={styles.title}>Your next chapter starts here.</Text>
          <Text style={styles.description}>
            Mentora makes learning feel personal. Explore expert-led lessons,
            build better habits, and keep your progress moving forward every day.
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Get started with Mentora"
          onPress={() => router.push('/sign-up')}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        >
          <Text style={styles.buttonText}>Get started</Text>
          <Text style={styles.buttonArrow}>→</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Already have an account? Sign in"
          onPress={() => router.push('/sign-in')}
          style={({ pressed }) => [styles.signInButton, pressed && styles.signInPressed]}
        >
          <Text style={styles.signInPrompt}>Already have an account?</Text>
          <Text style={styles.signInText}>Sign in</Text>
        </Pressable>
      </View>
    </View>
  )
}

export default index

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#07142f',
    overflow: 'hidden',
  },
  accentTop: {
    position: 'absolute',
    top: -120,
    right: -70,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: '#233d9b',
    opacity: 0.7,
  },
  accentSide: {
    position: 'absolute',
    bottom: -95,
    left: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#5424bb',
    opacity: 0.45,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 36,
  },
  logoFrame: {
    width: 174,
    height: 174,
    marginBottom: 30,
    borderRadius: 42,
    backgroundColor: '#ffffff',
    padding: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.24,
    shadowRadius: 18,
    elevation: 8,
  },
  logo: {
    width: '100%',
    height: '100%',
    borderRadius: 34,
  },
  copy: {
    alignItems: 'center',
    maxWidth: 420,
  },
  eyebrow: {
    marginBottom: 14,
    color: '#62c9ff',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2.2,
  },
  title: {
    color: '#ffffff',
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    textAlign: 'center',
  },
  description: {
    marginTop: 16,
    color: '#c2cce1',
    fontSize: 16,
    lineHeight: 25,
    textAlign: 'center',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 360,
    minHeight: 58,
    marginTop: 32,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  buttonText: {
    color: '#15256b',
    fontSize: 16,
    fontWeight: '800',
  },
  buttonArrow: {
    marginLeft: 12,
    color: '#5424bb',
    fontSize: 24,
    lineHeight: 24,
  },
  signInButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 360,
    minHeight: 52,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#7182df',
    borderRadius: 17,
    backgroundColor: 'rgba(82, 101, 214, 0.12)',
  },
  signInPressed: {
    transform: [{ scale: 0.98 }],
    backgroundColor: 'rgba(82, 101, 214, 0.24)',
  },
  signInPrompt: {
    color: '#c2cce1',
    fontSize: 14,
  },
  signInText: {
    marginLeft: 5,
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
})