import { useLocalSearchParams } from 'expo-router'
import React from 'react'
import ChapterSection from '../components/coursedetailspage/chaptersection'

const ChapterScreen = () => {
  const params = useLocalSearchParams()
  let course = null

  try {
    course = params.course ? JSON.parse(params.course) : null
  } catch (error) {
    course = null
  }

  return <ChapterSection chapterList={course?.chapters ?? []} />
}

export default ChapterScreen