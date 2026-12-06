import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { Ionicons } from '@expo/vector-icons'

const ChapterSection = ({ chapterList = [] }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Chapters</Text>

      {chapterList.map((item, index) => (
        <View
          key={item?.id ?? `${item?.title ?? 'chapter'}-${index}`}
          style={styles.chapterItem}
        >
          <Text style={styles.index}>{index + 1}</Text>
          <Text style={styles.title}>{item?.title ?? 'Untitled chapter'}</Text>

          <View style={styles.lockWrap}>
            <Ionicons name="lock-closed" size={18} color="#6c6c76" />
          </View>
        </View>
      ))}
    </View>
  )
}

export default ChapterSection

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1b1b1f',
    marginBottom: 12,
  },
  chapterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d9d9e0',
    backgroundColor: '#f2f2f5',
  },
  index: {
    width: 28,
    marginRight: 10,
    fontSize: 18,
    fontWeight: '700',
    color: '#1d1d2d',
  },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: '500',
    color: '#1d1d2d',
  },
  lockWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#d9d9df',
    alignItems: 'center',
    justifyContent: 'center',
  },
})