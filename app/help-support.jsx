import React, { useState } from 'react'
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const faqs = [
  {
    question: 'How do I enroll in a course?',
    answer: 'Open a course from Home and tap Enroll For Free. Your enrolled course will appear in My Courses after the enrollment is completed.',
  },
  {
    question: 'Where can I find my enrolled courses?',
    answer: 'Open the My Courses tab from the bottom navigation. It shows the courses connected to your signed-in account.',
  },
  {
    question: 'Why can’t I sign in?',
    answer: 'Check your email and password, confirm your email address, and try again. If the problem continues, use the support option below.',
  },
  {
    question: 'How do I change the app theme?',
    answer: 'Open Profile and choose System, Light, or Dark under the Theme preference.',
  },
]

const HelpSupport = () => {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [openFaq, setOpenFaq] = useState(null)

  const contactSupport = () => {
    Linking.openURL('mailto:support@mentora.app?subject=Mentora%20support%20request').catch(() => {})
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top, 14) + 8 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={20} color="#5265d6" />
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={styles.kicker}>MENTORA CARE</Text>
          <Text style={styles.title}>How can we help?</Text>
          <Text style={styles.subtitle}>Find quick answers or contact our support team.</Text>
        </View>
        <View style={styles.headerIcon}>
          <Ionicons name="help-buoy-outline" size={30} color="#ffffff" />
        </View>
      </View>

      <Text style={styles.sectionTitle}>Frequently asked questions</Text>
      <View style={styles.faqCard}>
        {faqs.map((faq, index) => {
          const isOpen = openFaq === index
          return (
            <View key={faq.question}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={faq.question}
                onPress={() => setOpenFaq(isOpen ? null : index)}
                style={({ pressed }) => [styles.faqRow, pressed && styles.pressed]}
              >
                <Text style={styles.question}>{faq.question}</Text>
                <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={19} color="#5265d6" />
              </Pressable>
              {isOpen ? <Text style={styles.answer}>{faq.answer}</Text> : null}
              {index < faqs.length - 1 ? <View style={styles.divider} /> : null}
            </View>
          )
        })}
      </View>

      <View style={styles.contactCard}>
        <View style={styles.contactIcon}>
          <Ionicons name="chatbubbles-outline" size={25} color="#ffffff" />
        </View>
        <Text style={styles.contactTitle}>Still need help?</Text>
        <Text style={styles.contactText}>Send us a message and we’ll help you get back to learning.</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Contact Mentora support"
          onPress={contactSupport}
          style={({ pressed }) => [styles.contactButton, pressed && styles.pressed]}
        >
          <Text style={styles.contactButtonText}>Contact support</Text>
          <Ionicons name="arrow-forward" size={18} color="#5265d6" />
        </Pressable>
      </View>

      <Text style={styles.footer}>Mentora · Learn with purpose</Text>
    </ScrollView>
  )
}

export default HelpSupport

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f7f9ff' },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 24, backgroundColor: '#07142f' },
  backButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 19, backgroundColor: '#ffffff' },
  headerCopy: { flex: 1, marginLeft: 14 },
  kicker: { color: '#62c9ff', fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  title: { color: '#ffffff', fontSize: 24, fontWeight: '800', marginTop: 5 },
  subtitle: { color: '#c2cce1', fontSize: 12, lineHeight: 18, marginTop: 5 },
  headerIcon: { width: 55, height: 55, alignItems: 'center', justifyContent: 'center', borderRadius: 28, backgroundColor: '#5265d6' },
  sectionTitle: { color: '#17213b', fontSize: 19, fontWeight: '800', marginTop: 26, marginBottom: 12 },
  faqCard: { paddingHorizontal: 16, borderRadius: 18, backgroundColor: '#ffffff' },
  faqRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 58 },
  question: { flex: 1, color: '#17213b', fontSize: 14, fontWeight: '700', paddingRight: 14 },
  answer: { color: '#78849a', fontSize: 13, lineHeight: 20, paddingBottom: 15, paddingRight: 25 },
  divider: { height: 1, backgroundColor: '#edf0f6' },
  contactCard: { alignItems: 'center', marginTop: 18, padding: 22, borderRadius: 20, backgroundColor: '#5265d6' },
  contactIcon: { width: 50, height: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.2)' },
  contactTitle: { color: '#ffffff', fontSize: 18, fontWeight: '800', marginTop: 12 },
  contactText: { maxWidth: 270, color: '#dce2ff', fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 6 },
  contactButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 46, width: '100%', marginTop: 17, borderRadius: 13, backgroundColor: '#ffffff' },
  contactButtonText: { color: '#5265d6', fontSize: 14, fontWeight: '800', marginRight: 9 },
  footer: { color: '#9aa5bb', fontSize: 11, textAlign: 'center', marginTop: 20 },
  pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
})
