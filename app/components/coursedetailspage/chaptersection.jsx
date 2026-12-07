import React, { useMemo, useState } from 'react'
import { useRouter } from 'expo-router'
import {
  Alert,
  Image,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  ToastAndroid,
  View
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

const asText = (value) => {
  if (typeof value === 'string') return value
  if (value && typeof value.markdown === 'string') return value.markdown
  if (value && typeof value.html === 'string') return value.html
  return ''
}

const getUrl = (value) => {
  if (typeof value === 'string') return value
  return value?.url || value?.src || ''
}

const showEnrollmentMessage = () => {
  const message = 'First, enroll in this course to access chapters.'

  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT)
    return
  }

  Alert.alert('Enrollment required', message)
}

const renderMarkdown = (markdown, keyPrefix) => {
  const text = asText(markdown)
  if (!text.trim()) return null

  return text.split(/```/g).map((block, index) => {
    if (index % 2 === 1) {
      return (
        <Text key={`${keyPrefix}-code-${index}`} style={styles.codeBlock}>
          {block.replace(/^\w+\s*\n/, '').trim()}
        </Text>
      )
    }

    return block.split(/\n\s*\n/).map((paragraph, paragraphIndex) => {
      const value = paragraph.trim()
      if (!value) return null
      return (
        <Text key={`${keyPrefix}-text-${index}-${paragraphIndex}`} style={styles.bodyText}>
          {value.replace(/^#{1,6}\s+/gm, '')}
        </Text>
      )
    })
  })
}

const ContentBlock = ({ block, index }) => {
  const heading = asText(block?.heading || block?.title)
  const description = block?.description || block?.markdown
  const code = block?.code || block?.codeSnippet
  const imageUrl = getUrl(block?.image || block?.imageUrl)
  const videoUrl = getUrl(block?.video || block?.videoUrl)

  return (
    <View style={styles.contentBlock}>
      {heading ? <Text style={styles.contentHeading}>{heading}</Text> : null}
      {renderMarkdown(description, `description-${index}`)}
      {code ? <Text style={styles.codeBlock}>{asText(code)}</Text> : null}
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          accessibilityLabel={heading || 'Chapter image'}
          resizeMode="contain"
          style={styles.contentImage}
        />
      ) : null}
      {videoUrl ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Play ${heading || 'chapter'} video`}
          onPress={() => Linking.openURL(videoUrl)}
          style={({ pressed }) => [styles.videoButton, pressed && styles.pressed]}
        >
          <Ionicons name="play-circle-outline" size={22} color="#16a34a" />
          <Text style={styles.videoText}>Watch video</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

const ChapterSection = ({ chapterList = [], isEnrolled = false, isChecking = false }) => {
  const router = useRouter()
  const [activeChapterId, setActiveChapterId] = useState(null)
  const chapters = useMemo(
    () => (Array.isArray(chapterList) ? chapterList : []),
    [chapterList]
  )
  const activeChapter = chapters.find((chapter) => chapter?.id === activeChapterId)

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Chapters</Text>
      {isChecking ? <Text style={styles.statusText}>Checking your enrollment...</Text> : null}
      {!isChecking && !isEnrolled ? (
        <Text style={styles.statusText}>Enroll in this course to unlock the chapters.</Text>
      ) : null}
      {!chapters.length ? <Text style={styles.statusText}>No chapters are available yet.</Text> : null}

      {chapters.map((chapter, index) => {
        const isActive = chapter?.id === activeChapterId
        const isLocked = !isEnrolled
        return (
          <Pressable
            key={chapter?.id ?? `${chapter?.title ?? 'chapter'}-${index}`}
            accessibilityRole="button"
            accessibilityLabel={isLocked ? `${chapter?.title || 'Chapter'} locked` : `Open ${chapter?.title || 'chapter'}`}
            onPress={() => {
              if (isLocked) {
                showEnrollmentMessage()
                return
              }

              if (chapter?.id) {
                setActiveChapterId(chapter.id)
                router.push({
                  pathname: '/course/chapter-content',
                  params: {
                    chapter: JSON.stringify(chapter),
                    chapters: JSON.stringify(chapters),
                    chapterIndex: String(index)
                  }
                })
              }
            }}
            style={({ pressed }) => [styles.chapterItem, isActive && styles.activeChapter, pressed && styles.pressed]}
          >
            <Text style={[styles.index, isActive && styles.activeText]}>{index + 1}</Text>
            <View style={styles.chapterCopy}>
              <Text style={[styles.title, isActive && styles.activeText]}>{chapter?.title || 'Untitled chapter'}</Text>
              {isActive ? <Text style={styles.nowLearning}>Now Learning</Text> : null}
            </View>
            <View style={[styles.actionWrap, isActive && styles.activeActionWrap]}>
              <Ionicons name={isLocked ? 'lock-closed' : 'play'} size={18} color={isActive ? '#16a34a' : '#6c6c76'} />
            </View>
          </Pressable>
        )
      })}

      {isEnrolled && activeChapter ? (
        <View style={styles.contentCard}>
          <Text style={styles.contentTitle}>{activeChapter.title || 'Chapter'}</Text>
          {Array.isArray(activeChapter.content) && activeChapter.content.length ? (
            activeChapter.content.map((block, index) => (
              <ContentBlock key={block?.id ?? `content-${index}`} block={block} index={index} />
            ))
          ) : (
            <Text style={styles.statusText}>This chapter has no content yet.</Text>
          )}
        </View>
      ) : null}
    </View>
  )
}

export default ChapterSection

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingTop: 8 },
  heading: { fontSize: 22, fontWeight: '700', color: '#1b1b1f', marginBottom: 12 },
  statusText: { color: '#6c6c76', fontSize: 14, lineHeight: 21, marginBottom: 12 },
  chapterItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 12, marginBottom: 10, borderRadius: 12, borderWidth: 1, borderColor: '#d9d9e0', backgroundColor: '#f2f2f5' },
  activeChapter: { borderColor: '#16a34a', borderWidth: 2, backgroundColor: '#f0fdf4' },
  index: { width: 28, marginRight: 10, fontSize: 18, fontWeight: '700', color: '#1d1d2d' },
  chapterCopy: { flex: 1 },
  title: { fontSize: 17, fontWeight: '500', color: '#1d1d2d' },
  activeText: { color: '#16a34a' },
  nowLearning: { marginTop: 3, fontSize: 12, fontWeight: '700', color: '#16a34a' },
  actionWrap: { width: 30, height: 30, borderRadius: 8, backgroundColor: '#d9d9df', alignItems: 'center', justifyContent: 'center' },
  activeActionWrap: { backgroundColor: '#dcfce7' },
  pressed: { opacity: 0.78 },
  contentCard: { marginTop: 8, marginBottom: 18, padding: 16, borderRadius: 14, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e1e5ee' },
  contentTitle: { fontSize: 20, fontWeight: '700', color: '#1b1b1f', marginBottom: 8 },
  contentBlock: { marginTop: 8 },
  contentHeading: { fontSize: 17, fontWeight: '700', color: '#27344d', marginBottom: 6 },
  bodyText: { color: '#4d5870', fontSize: 15, lineHeight: 23, marginBottom: 10 },
  codeBlock: { marginVertical: 6, padding: 12, borderRadius: 8, backgroundColor: '#07142f', color: '#e5edff', fontFamily: 'monospace', fontSize: 13, lineHeight: 19 },
  contentImage: { width: '100%', height: 190, marginVertical: 8, borderRadius: 10 },
  videoButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 },
  videoText: { color: '#16a34a', fontWeight: '700' }
})
