import React, { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from 'firebase/auth'
import { useRouter } from 'expo-router'
import { auth } from '../firebase.config'

const getAuthError = (error) => {
  const messages = {
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/weak-password': 'Your password should be at least 6 characters.',
  }

  return messages[error.code] || 'We could not create your account. Please try again.'
}

const SignUp = () => {
  const router = useRouter()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [noticeMessage, setNoticeMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)
  const confirmPasswordRef = useRef(null)
  const fadeIn = useRef(new Animated.Value(0)).current
  const slideUp = useRef(new Animated.Value(26)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(slideUp, {
        toValue: 0,
        tension: 46,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start()
  }, [fadeIn, slideUp])

  const clearMessages = () => {
    setErrorMessage('')
    setNoticeMessage('')
  }

  const handleSignUp = async () => {
    if (isSubmitting) return
    clearMessages()

    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setErrorMessage('Complete all fields to create your account.')
      return
    }

    if (password.length < 6) {
      setErrorMessage('Your password should be at least 6 characters.')
      return
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Check them and try again.')
      return
    }

    setIsSubmitting(true)
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password)
      await updateProfile(user, { displayName: fullName.trim() })
      await sendEmailVerification(user)
      setNoticeMessage('Verification email sent. Check your inbox before signing in.')
      setPassword('')
      setConfirmPassword('')
    } catch (error) {
      setErrorMessage(getAuthError(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" backgroundColor="#07142f" translucent={false} />
      <View style={styles.accentTop} />
      <View style={styles.accentBottom} />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={[styles.content, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}>
            <View style={styles.brandRow}>
              <View style={styles.brandMark}>
                <Image source={require('../assets/image/logo.jpeg')} style={styles.logo} resizeMode="contain" />
              </View>
              <Text style={styles.brandName}>mentora</Text>
            </View>

            <View style={styles.formCard}>
              <Text style={styles.kicker}>START YOUR JOURNEY</Text>
              <Text style={styles.title}>Create your account</Text>
              <Text style={styles.subtitle}>
                Build better learning habits with a space designed around your progress.
              </Text>

              <Text style={styles.label}>Full name</Text>
              <TextInput
                style={styles.input}
                placeholder="Your full name"
                placeholderTextColor="#8b98ae"
                value={fullName}
                onChangeText={(value) => {
                  setFullName(value)
                  clearMessages()
                }}
                autoCapitalize="words"
                autoCorrect={false}
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
              />

              <Text style={styles.label}>Email address</Text>
              <TextInput
                ref={emailRef}
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor="#8b98ae"
                value={email}
                onChangeText={(value) => {
                  setEmail(value)
                  clearMessages()
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
              />

              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  ref={passwordRef}
                  style={styles.passwordInput}
                  placeholder="At least 6 characters"
                  placeholderTextColor="#8b98ae"
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value)
                    clearMessages()
                  }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="new-password"
                  returnKeyType="next"
                  onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                />
                <Pressable onPress={() => setShowPassword((visible) => !visible)} hitSlop={10}>
                  <Text style={styles.toggle}>{showPassword ? 'HIDE' : 'SHOW'}</Text>
                </Pressable>
              </View>

              <Text style={styles.label}>Confirm password</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  ref={confirmPasswordRef}
                  style={styles.passwordInput}
                  placeholder="Re-enter your password"
                  placeholderTextColor="#8b98ae"
                  value={confirmPassword}
                  onChangeText={(value) => {
                    setConfirmPassword(value)
                    clearMessages()
                  }}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="new-password"
                  returnKeyType="done"
                  onSubmitEditing={handleSignUp}
                />
                <Pressable onPress={() => setShowConfirmPassword((visible) => !visible)} hitSlop={10}>
                  <Text style={styles.toggle}>{showConfirmPassword ? 'HIDE' : 'SHOW'}</Text>
                </Pressable>
              </View>

              {errorMessage ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{errorMessage}</Text>
                </View>
              ) : null}

              {noticeMessage ? (
                <View style={styles.successBox}>
                  <Text style={styles.successText}>{noticeMessage}</Text>
                </View>
              ) : null}

              {noticeMessage ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Go to sign in"
                  onPress={() => router.replace('/sign-in')}
                  style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
                >
                  <Text style={styles.buttonText}>Go to sign in</Text>
                  <Text style={styles.buttonArrow}>→</Text>
                </Pressable>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Create your Mentora account"
                  disabled={isSubmitting}
                  onPress={handleSignUp}
                  style={({ pressed }) => [
                    styles.button,
                    pressed && styles.buttonPressed,
                    isSubmitting && styles.buttonDisabled,
                  ]}
                >
                  <Text style={styles.buttonText}>{isSubmitting ? 'Creating account...' : 'Create account'}</Text>
                  {!isSubmitting && <Text style={styles.buttonArrow}>→</Text>}
                </Pressable>
              )}

              <View style={styles.footer}>
                <Text style={styles.footerText}>Already have an account?</Text>
                <Pressable onPress={() => router.push('/sign-in')} hitSlop={8}>
                  <Text style={styles.footerLink}>Sign in</Text>
                </Pressable>
              </View>
            </View>

            <Text style={styles.tagline}>Learn with purpose. Grow at your pace.</Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}

export default SignUp

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#07142f',
    overflow: 'hidden',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 30,
  },
  accentTop: {
    position: 'absolute',
    top: -125,
    right: -80,
    width: 290,
    height: 290,
    borderRadius: 145,
    backgroundColor: '#233d9b',
    opacity: 0.72,
  },
  accentBottom: {
    position: 'absolute',
    bottom: -115,
    left: -90,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#5424bb',
    opacity: 0.5,
  },
  content: {
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
    alignItems: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  brandMark: {
    width: 42,
    height: 42,
    padding: 4,
    borderRadius: 13,
    backgroundColor: '#ffffff',
  },
  logo: {
    width: '100%',
    height: '100%',
    borderRadius: 9,
  },
  brandName: {
    marginLeft: 10,
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
  },
  formCard: {
    width: '100%',
    padding: 25,
    borderRadius: 26,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    elevation: 8,
  },
  kicker: {
    marginBottom: 10,
    color: '#5265d6',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
  title: {
    color: '#101d43',
    fontSize: 29,
    lineHeight: 35,
    fontWeight: '800',
  },
  subtitle: {
    marginTop: 9,
    marginBottom: 23,
    color: '#6c7890',
    fontSize: 15,
    lineHeight: 22,
  },
  label: {
    marginBottom: 8,
    color: '#233154',
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    minHeight: 53,
    marginBottom: 17,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#dce3ee',
    borderRadius: 14,
    backgroundColor: '#f8faff',
    color: '#101d43',
    fontSize: 15,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 53,
    marginBottom: 17,
    paddingLeft: 15,
    paddingRight: 14,
    borderWidth: 1,
    borderColor: '#dce3ee',
    borderRadius: 14,
    backgroundColor: '#f8faff',
  },
  passwordInput: {
    flex: 1,
    minHeight: 51,
    color: '#101d43',
    fontSize: 15,
  },
  toggle: {
    color: '#5265d6',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  errorBox: {
    marginBottom: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#fff0f0',
  },
  errorText: {
    color: '#a53a49',
    fontSize: 13,
    lineHeight: 19,
  },
  successBox: {
    marginBottom: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#edfdf7',
  },
  successText: {
    color: '#16705a',
    fontSize: 13,
    lineHeight: 19,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    borderRadius: 15,
    backgroundColor: '#5265d6',
    shadowColor: '#5265d6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.27,
    shadowRadius: 12,
    elevation: 4,
  },
  buttonPressed: {
    transform: [{ scale: 0.985 }],
    opacity: 0.9,
  },
  buttonDisabled: {
    opacity: 0.66,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  buttonArrow: {
    marginLeft: 12,
    color: '#c9d4ff',
    fontSize: 23,
    lineHeight: 23,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },
  footerText: {
    color: '#78849a',
    fontSize: 14,
  },
  footerLink: {
    marginLeft: 5,
    color: '#5265d6',
    fontSize: 14,
    fontWeight: '800',
  },
  tagline: {
    marginTop: 16,
    color: '#aab8d3',
    fontSize: 12,
    fontWeight: '600',
  },
})
