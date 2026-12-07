
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native'

import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import React, { useState, useEffect, useRef } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../../../firebase.config'
import { enrollCourse, checkEnrollment } from '../../../services'

const cleanDescription = (value) =>
  String(value || 'No description available.')
    .replace(/^#+\s*/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')

const MetaItem = ({ icon, text, onPress }) => (
  <Pressable
    disabled={!onPress}
    onPress={onPress}
    style={({ pressed }) => [
      styles.metaItem,
      pressed && styles.metaPressed
    ]}
  >
    <Ionicons name={icon} size={16} color="#4d5870" />

    <Text numberOfLines={1} style={styles.metaText}>
      {text}
    </Text>
  </Pressable>
)

const DetailsSection = ({
  course,
  onBack,
  children,
  onEnrollmentChange
}) => {

  const insets = useSafeAreaInsets()

  // Enrollment states
  const [isEnrolling, setIsEnrolling] = useState(false)
  const [isEnrolled, setIsEnrolled] = useState(false)
  const [isChecking, setIsChecking] = useState(true)
  const [authReady, setAuthReady] = useState(false)
  const [enrollmentMessage, setEnrollmentMessage] = useState('')

  const [userEmail, setUserEmail] = useState(
    auth.currentUser?.email || ''
  )

  const enrollmentLock = useRef(false)
  const requestVersion = useRef(0)
  const enrollmentCallback = useRef(onEnrollmentChange)

  useEffect(() => {
    enrollmentCallback.current = onEnrollmentChange
  }, [onEnrollmentChange])

  // Course information
  const price = String(course?.price ?? '').trim()

  const numericPrice = Number(
    price.replace(/[^0-9.]/g, '')
  )

  const isFree =
    /^free$/i.test(price) ||
    (/\d/.test(price) && numericPrice === 0)

  const currencySymbol = String.fromCharCode(0x20B9)

  const displayPrice =
    price.includes(currencySymbol) ||
    /[$€£]/.test(price)
      ? price
      : `${currencySymbol}${price}`

  const description = cleanDescription(
    course?.description?.markdown ||
    course?.description
  )

  // Listen for Firebase authentication changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        setUserEmail(user?.email || '')
        setAuthReady(true)
      }
    )

    return unsubscribe
  }, [])

  // Check existing enrollment in Hygraph
  useEffect(() => {
    const version = ++requestVersion.current
    let active = true

    const verifyEnrollment = async () => {
      setIsChecking(true)
      setIsEnrolled(false)
      setIsEnrolling(false)
      setEnrollmentMessage('')
      enrollmentLock.current = false

      enrollmentCallback.current?.(false)

      try {
        if (!authReady || !userEmail || !course?.id) {
          return
        }

        const enrollment = await checkEnrollment(
          course.id,
          userEmail
        )

        if (active && version === requestVersion.current) {
          const enrolled = Boolean(enrollment)
          setIsEnrolled(enrolled)
          enrollmentCallback.current?.(enrolled)
        }

      } catch (error) {
        if (active) {
          setEnrollmentMessage(
            error?.response?.errors?.[0]?.message ||
            error.message ||
            'Unable to check enrollment status.'
          )
        }
      } finally {
        if (active) {
          setIsChecking(false)
        }
      }
    }

    verifyEnrollment()

    return () => {
      active = false
      requestVersion.current += 1
    }

  }, [course?.id, userEmail, authReady])

  // Handle course enrollment
  const handleEnroll = async () => {

    if (
      enrollmentLock.current ||
      isEnrolling ||
      isEnrolled ||
      isChecking ||
      !authReady
    ) {
      return
    }

    const currentEmail = auth.currentUser?.email

    if (!currentEmail || currentEmail !== userEmail) {
      setEnrollmentMessage(
        'Please sign in before enrolling in a course.'
      )
      return
    }

    if (!course?.id) {
      setEnrollmentMessage(
        'This course is missing its ID.'
      )
      return
    }

    // Paid courses require payment integration
    if (!isFree) {
      setEnrollmentMessage(
        'Payment integration is coming soon.'
      )
      return
    }

    const version = requestVersion.current

    enrollmentLock.current = true
    setIsEnrolling(true)
    setEnrollmentMessage('')

    try {

      // Authorization token is handled automatically
      // inside services/index.js
      const result = await enrollCourse(
        course.id,
        currentEmail
      )

      if (version !== requestVersion.current) {
        return
      }

      if (!result?.success) {
        throw new Error('Enrollment was not completed.')
      }

      setIsEnrolled(true)

      enrollmentCallback.current?.(true)

      setEnrollmentMessage(
        result.alreadyEnrolled
          ? 'You are already enrolled in this course.'
          : 'Enrollment successful. Happy learning!'
      )

    } catch (error) {

      if (version === requestVersion.current) {
        setEnrollmentMessage(
          error?.response?.errors?.[0]?.message ||
          error.message ||
          'Enrollment failed. Please try again.'
        )
      }

    } finally {

      if (version === requestVersion.current) {
        enrollmentLock.current = false
        setIsEnrolling(false)
      }

    }
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator
      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"
    >

      {/* Hero Section */}
      <View style={styles.heroSection}>

        <View
          style={[
            styles.topBar,
            {
              paddingTop: Math.max(insets.top, 12) + 8
            }
          ]}
        >

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={onBack}
            style={styles.backButton}
          >
            <Ionicons
              name="arrow-back"
              size={19}
              color="#5265d6"
            />
          </Pressable>

          <Text style={styles.topBarTitle}>
            Course details
          </Text>

          <View style={styles.topBarSpacer} />

        </View>

        <View style={styles.hero}>

          <Image
            source={
              course?.banner?.url
                ? { uri: course.banner.url }
                : undefined
            }
            style={styles.banner}
            resizeMode="cover"
          />

          <View
            style={[
              styles.statusBadge,
              isFree
                ? styles.freeBadge
                : styles.paidBadge
            ]}
          >
            <Text
              style={[
                styles.statusText,
                isFree
                  ? styles.freeText
                  : styles.paidText
              ]}
            >
              {isFree ? 'Free course' : displayPrice}
            </Text>
          </View>

        </View>

      </View>

      {/* Course Details */}
      <View style={styles.details}>

        <Text style={styles.title}>
          {course?.name ||
            course?.title ||
            'Course Details'}
        </Text>

        <View style={styles.metaGrid}>

          <MetaItem
            icon="person-circle-outline"
            text={course?.author || 'Mentora'}
          />

          <MetaItem
            icon="time-outline"
            text={course?.time || 'Self-paced'}
          />

          <MetaItem
            icon="book-outline"
            text={`${course?.chapters?.length ?? 0} Chapter${
              course?.chapters?.length === 1 ? '' : 's'
            }`}
          />

          <MetaItem
            icon="bar-chart-outline"
            text={course?.level || 'All levels'}
          />

        </View>

        <Text style={styles.sectionTitle}>
          Description
        </Text>

        <Text style={styles.description}>
          {description}
        </Text>

        {/* Enrollment and Membership Buttons */}
        <View style={styles.actionRow}>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isEnrolled
                ? 'Course enrolled'
                : isFree
                  ? 'Enroll for free'
                  : `Enroll at ${displayPrice}`
            }
            disabled={
              isEnrolling ||
              isEnrolled ||
              isChecking ||
              !authReady
            }
            onPress={handleEnroll}
            style={({ pressed }) => [
              styles.enrollButton,
              !isFree && styles.paidEnrollButton,
              isEnrolled && styles.enrolledButton,
              pressed && styles.pressed,
              (isEnrolling || isChecking || !authReady) &&
                styles.disabledButton
            ]}
          >

            <Text style={styles.enrollText}>
              {!authReady || isChecking
                ? 'Checking...'
                : isEnrolling
                  ? 'Enrolling...'
                  : isEnrolled
                    ? 'Enrolled'
                    : isFree
                      ? 'Enroll For Free'
                      : `Enroll at ${displayPrice}`}
            </Text>

            {!isEnrolling && !isChecking && authReady && (
              <Ionicons
                name={
                  isEnrolled
                    ? 'checkmark-circle'
                    : 'arrow-forward'
                }
                size={18}
                color="#ffffff"
              />
            )}

          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Membership for 1999 rupees"
            onPress={() =>
              setEnrollmentMessage(
                'Membership integration is coming soon.'
              )
            }
            style={({ pressed }) => [
              styles.membershipButton,
              pressed && styles.pressed
            ]}
          >
            <Text style={styles.enrollText}>
              Join Membership {currencySymbol}1999
            </Text>
          </Pressable>

        </View>

        {/* Enrollment Status Message */}
        {enrollmentMessage ? (
          <Text
            style={[
              styles.enrollmentMessage,
              isEnrolled && styles.successMessage
            ]}
          >
            {enrollmentMessage}
          </Text>
        ) : null}

      </View>

      {/* Course Chapters */}
      {typeof children === 'function'
        ? children({ isEnrolled, isChecking })
        : children}

    </ScrollView>
  )
}

export default DetailsSection

const styles = StyleSheet.create({

  screen: {
    flex: 1,
    backgroundColor: '#f4f5ff'
  },

  content: {
    flexGrow: 1,
    paddingBottom: 30
  },

  heroSection: {
    backgroundColor: '#07142f',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingBottom: 28,
  },

  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingBottom: 16,
    paddingHorizontal: 20,
  },

  backButton: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },

  topBarTitle: {
    color: '#ffffff',
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center'
  },

  topBarSpacer: {
    width: 36
  },

  hero: {
    aspectRatio: 1.72,
    backgroundColor: '#dfe5f2',
    borderRadius: 14,
    marginHorizontal: 16,
    overflow: 'hidden',
  },

  banner: {
    height: '100%',
    width: '100%'
  },

  statusBadge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    position: 'absolute',
    right: 12,
    top: 12
  },

  freeBadge: {
    backgroundColor: '#e7faec'
  },

  paidBadge: {
    backgroundColor: '#fff2e4'
  },

  statusText: {
    fontSize: 11,
    fontWeight: '800'
  },

  freeText: {
    color: '#149447'
  },

  paidText: {
    color: '#d66e13'
  },

  details: {
    backgroundColor: '#f4f5ff',
    marginTop: 0,
    paddingBottom: 20,
    paddingHorizontal: 20,
    paddingTop: 22,
  },

  title: {
    color: '#17213b',
    fontSize: 19,
    fontWeight: '800',
    lineHeight: 25
  },

  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 16,
    rowGap: 13
  },

  metaItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    paddingRight: 8,
    width: '50%'
  },

  metaPressed: {
    opacity: 0.65
  },

  metaText: {
    color: '#4d5870',
    flex: 1,
    fontSize: 11,
    textTransform: 'capitalize'
  },

  sectionTitle: {
    color: '#17213b',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 21
  },

  description: {
    color: '#7b8495',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8
  },

  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 21
  },

  enrollButton: {
    alignItems: 'center',
    backgroundColor: '#5b4bd8',
    borderRadius: 11,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    flex: 1,
    minHeight: 47,
    shadowColor: '#5b4bd8',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },

  membershipButton: {
    alignItems: 'center',
    backgroundColor: '#08b7dd',
    borderRadius: 11,
    flex: 1,
    justifyContent: 'center',
    minHeight: 47,
    paddingHorizontal: 6,
    shadowColor: '#08b7dd',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },

  paidEnrollButton: {
    backgroundColor: '#08a9e7',
    shadowColor: '#08a9e7'
  },

  enrolledButton: {
    backgroundColor: '#16a34a',
    shadowColor: '#16a34a'
  },

  enrollText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800'
  },

  disabledButton: {
    opacity: 0.65
  },

  enrollmentMessage: {
    color: '#4d5870',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 10
  },

  successMessage: {
    color: '#149447',
    fontWeight: '600'
  },

  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }]
  },

})
