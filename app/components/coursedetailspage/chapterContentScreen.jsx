import React, { useMemo, useState } from 'react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

const asText = (value) => {
  if (typeof value === 'string') return value
  if (value?.markdown) return value.markdown
  if (value?.html) return value.html
  if (value?.text) return value.text
  return ''
}

const getRawChildren = (richText) => {
  if (!richText?.raw) return []
  if (Array.isArray(richText.raw?.children)) return richText.raw.children

  try {
    const raw = typeof richText.raw === 'string' ? JSON.parse(richText.raw) : richText.raw
    return Array.isArray(raw?.children) ? raw.children : []
  } catch (error) {
    return []
  }
}

const getNodeText = (node) => {
  if (!node) return ''
  if (typeof node.text === 'string') return node.text
  return Array.isArray(node.children) ? node.children.map(getNodeText).join('') : ''
}

const getDescriptionFromRichText = (richText) => getRawChildren(richText)
  .filter((node) => node.type === 'paragraph' || node.type === 'heading')
  .map(getNodeText)
  .filter(Boolean)
  .join('\n\n')

const getCodeFromRichText = (richText) => getRawChildren(richText)
  .filter((node) => node.type === 'code-block')
  .map(getNodeText)
  .join('\n')

const getOutputFromRichText = (richText) => getRawChildren(richText)
  .map(getNodeText)
  .join('\n')

const getUrl = (value) => (
  typeof value === 'string' ? value : value?.url || value?.src || ''
)

const getFencedBlocks = (value) => {
  const markdown = asText(value)
  const fenced = [...markdown.matchAll(/```(?:[\w+-]+)?\s*\n?([\s\S]*?)```/g)]
    .map((match) => match[1].trim())

  if (fenced.length) return fenced

  const htmlBlocks = [...markdown.matchAll(/<pre><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi)]
    .map((match) => match[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim())

  if (htmlBlocks.length) return htmlBlocks

  return [...markdown.matchAll(/(?:^|\n)((?: {4}.+(?:\n|$))+)/g)]
    .map((match) => match[1].replace(/^ {4}/gm, '').trim())
}

const removeCodeBlocks = (value) => asText(value)
  .replace(/```(?:[\w+-]+)?\s*\n?[\s\S]*?```/g, '')
  .replace(/<pre><code[^>]*>[\s\S]*?<\/code><\/pre>/gi, '')
  .replace(/(?:^|\n)((?: {4}.+(?:\n|$))+)/g, '\n')
  .trim()

const MarkdownContent = ({ value }) => {
  const markdown = asText(value)
  if (!markdown.trim()) return null

  return markdown.split(/```/g).map((part, index) => {
    if (index % 2 === 1) {
      return (
        <Text key={`code-${index}`} style={styles.codeCard}>
          {part.replace(/^\w+\s*\n/, '').trim()}
        </Text>
      )
    }

    return part.split(/\n\s*\n/).map((paragraph, paragraphIndex) => {
      const text = paragraph.trim()
      if (!text) return null

      return (
        <Text key={`paragraph-${index}-${paragraphIndex}`} style={styles.description}>
          {text.replace(/^#{1,6}\s+/gm, '')}
        </Text>
      )
    })
  })
}

const ContentBlock = ({ block, index }) => {
  const heading = asText(block?.heading || block?.title)
  const description = block?.description || block?.markdown
  const descriptionText = getDescriptionFromRichText(description) || asText(description)
  const fencedBlocks = getFencedBlocks(description)
  const looksLikeCode = /(^|\n)\s*(const|let|var|def|class|import|from|print\s*\(|[A-Za-z_$][\w$]*\s*=)/m.test(descriptionText)
  const code = asText(block?.code || block?.codeSnippet) || getCodeFromRichText(description) || fencedBlocks[0] || (looksLikeCode ? descriptionText : '')
  const output = getOutputFromRichText(block?.output) || asText(block?.output) || fencedBlocks[1] || ''
  const imageUrl = getUrl(block?.image || block?.imageUrl)
  const videoUrl = getUrl(block?.video || block?.videoUrl)
  const [isRunning, setIsRunning] = useState(false)
  const [showOutput, setShowOutput] = useState(false)

  const runCode = () => {
    setIsRunning(true)
    setShowOutput(false)
    setTimeout(() => {
      setIsRunning(false)
      setShowOutput(true)
    }, 250)
  }

  return (
    <View key={block?.id || `block-${index}`}>
      {heading ? <Text style={styles.blockHeading}>{heading}</Text> : null}
      <MarkdownContent value={looksLikeCode && !fencedBlocks.length ? '' : removeCodeBlocks(descriptionText)} />
      <View style={styles.codeSection}>
        <View style={styles.codeHeader}>
          <View style={styles.trafficLights}>
            <View style={styles.trafficLight} />
            <View style={styles.trafficLight} />
            <View style={styles.trafficLight} />
          </View>
          <Text style={styles.codeTitle}>{heading || 'Code'}</Text>
          <View style={styles.headerSpacer} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <Text style={styles.codeText}>{code || 'No code is available for this content.'}</Text>
        </ScrollView>
        <View style={styles.runRow}>
          <Pressable onPress={runCode} style={styles.runButton}>
            {isRunning ? <ActivityIndicator size="small" color="#ffffff" /> : <Text style={styles.runText}>Run</Text>}
            {!isRunning ? <View style={styles.runIconCircle}><Ionicons name="play" size={8} color="#5b4bd8" /></View> : null}
          </Pressable>
        </View>
      </View>
      <View style={styles.outputSection}>
        <Text style={styles.outputHeading}>Output</Text>
        {showOutput ? <Text style={styles.outputCard}>{output || 'No output is available for this content.'}</Text> : <View style={styles.emptyOutputBox} />}
      </View>
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          accessibilityLabel={heading || 'Chapter image'}
          resizeMode="contain"
          style={styles.image}
        />
      ) : null}
      {videoUrl ? (
        <Pressable onPress={() => Linking.openURL(videoUrl)} style={styles.videoButton}>
          <Text style={styles.videoText}>▶ Watch video</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

const ChapterContentScreen = () => {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams()
  const [currentIndex, setCurrentIndex] = useState(
    Number.parseInt(params.chapterIndex || '0', 10) || 0
  )

  const chapters = useMemo(() => {
    try {
      const parsed = params.chapters ? JSON.parse(params.chapters) : []
      return Array.isArray(parsed) ? parsed : []
    } catch (error) {
      return []
    }
  }, [params.chapters])

  const initialChapter = useMemo(() => {
    try {
      return params.chapter ? JSON.parse(params.chapter) : null
    } catch (error) {
      return null
    }
  }, [params.chapter])

  const chapter = chapters[currentIndex] || initialChapter
  const progressCount = chapters.length || 1
  const isLastChapter = currentIndex >= progressCount - 1

  const goToNextChapter = () => {
    if (!isLastChapter) {
      setCurrentIndex((index) => index + 1)
    } else {
      router.back()
    }
  }

  if (!chapter) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>Chapter unavailable</Text>
        <Text style={styles.emptyText}>This chapter could not be loaded.</Text>
      </View>
    )
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top, 12) + 10 }
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.progressRow}>
          {Array.from({ length: progressCount }).map((_, index) => (
            <View
              key={`progress-${index}`}
              style={[styles.progressSegment, index <= currentIndex && styles.progressActive]}
            />
          ))}
        </View>

        <Text style={styles.title}>{chapter.title || 'Chapter'}</Text>
        <View style={styles.chapterCard}>
          {Array.isArray(chapter.content) && chapter.content.length ? (
            chapter.content.map((block, index) => (
              <ContentBlock key={block?.id || `content-${index}`} block={block} index={index} />
            ))
          ) : (
            <Text style={styles.emptyText}>No content is available for this chapter yet.</Text>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable onPress={goToNextChapter} style={({ pressed }) => [styles.nextButton, pressed && styles.pressed]}>
          <Text style={styles.nextText}>{isLastChapter ? 'Finish' : 'Next'}</Text>
        </Pressable>
      </View>
    </View>
  )
}

export default ChapterContentScreen

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f2f2f2' },
  content: { padding: 16, paddingBottom: 120 },
  backButton: { marginBottom: 18 },
  backText: { color: '#5265d6', fontSize: 15, fontWeight: '700' },
  progressRow: { flexDirection: 'row', gap: 5, marginBottom: 30 },
  progressSegment: { flex: 1, height: 6, borderRadius: 4, backgroundColor: '#d1d1d1' },
  progressActive: { backgroundColor: '#56c4e5' },
  title: { color: '#171717', fontSize: 24, fontWeight: '800', marginBottom: 12 },
  chapterCard: { backgroundColor: '#ffffff', borderRadius: 18, overflow: 'hidden', padding: 16, minHeight: 430 },
  blockHeading: { color: '#171717', fontSize: 18, fontWeight: '800', marginBottom: 10 },
  description: { color: '#303030', fontSize: 15, lineHeight: 23, marginBottom: 12 },
  codeCard: { backgroundColor: '#373737', borderRadius: 7, color: '#f4f4f4', fontFamily: 'monospace', fontSize: 13, lineHeight: 19, padding: 14, marginBottom: 12 },
  codeSection: { backgroundColor: '#373737', borderRadius: 7, padding: 10, marginBottom: 8 },
  codeHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 9 },
  trafficLights: { flexDirection: 'row', gap: 5, width: 55 },
  trafficLight: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#777777' },
  codeTitle: { color: '#bdbdbd', fontSize: 10, textAlign: 'center' },
  headerSpacer: { width: 55 },
  codeText: { color: '#f4f4f4', fontFamily: 'monospace', fontSize: 13, lineHeight: 20, minWidth: 260 },
  runRow: { alignItems: 'flex-end', marginTop: 9 },
  runButton: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#5b4bd8', borderRadius: 5, paddingHorizontal: 8, paddingVertical: 5 },
  runText: { color: '#ffffff', fontSize: 12, fontWeight: '700' },
  runIconCircle: { width: 15, height: 15, borderRadius: 8, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' },
  outputSection: { marginTop: 5, marginBottom: 14 },
  outputHeading: { color: '#171717', fontSize: 17, fontWeight: '800', marginBottom: 8 },
  emptyOutputBox: { height: 60, backgroundColor: '#373737', borderRadius: 7 },
  outputCard: { backgroundColor: '#373737', borderRadius: 7, color: '#ffffff', fontFamily: 'monospace', fontSize: 13, lineHeight: 19, padding: 14, marginBottom: 12 },
  outputText: { color: '#ffffff', fontFamily: 'monospace', fontSize: 13, lineHeight: 19 },
  image: { width: '100%', height: 220, marginBottom: 12 },
  videoButton: { paddingVertical: 8 },
  videoText: { color: '#16a34a', fontWeight: '700' },
  footer: { paddingHorizontal: 29, paddingTop: 10, paddingBottom: 18, backgroundColor: '#f2f2f2' },
  nextButton: { alignItems: 'center', backgroundColor: '#5b4bd8', borderRadius: 7, paddingVertical: 14 },
  nextText: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
  pressed: { opacity: 0.8 },
  emptyState: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f2f2f2' },
  emptyTitle: { color: '#171717', fontSize: 22, fontWeight: '800', marginBottom: 8 },
  emptyText: { color: '#6c6c76', fontSize: 15, lineHeight: 22 }
})
