import { StyleSheet, Text, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import DetailsSection from '../coursedetailspage/detailsection'
import ChapterSection from '../coursedetailspage/chaptersection'

const CourseDetails = () => {
  const router = useRouter()
  const params = useLocalSearchParams()
  const [course, setCourse] = useState(null)

  useEffect(() => {
    if (!params.course) {
      // console.log('course params not ready yet')
      return
    }

    try {
      const parsedCourse = JSON.parse(params.course)
      setCourse(parsedCourse)
      // console.log('course data:', parsedCourse)
    } catch (error) {
      // console.log('course parse error:', error)
    }
  }, [params.course])

  if (!course) {
    return <View style={styles.loading}><Text>Loading course...</Text></View>
  }

  return (
    <DetailsSection course={course} onBack={() => router.back()}>
      {({ isEnrolled, isChecking }) => (
        <ChapterSection
          chapterList={course?.chapters ?? []}
          isEnrolled={isEnrolled}
          isChecking={isChecking}
        />
      )}
    </DetailsSection>
  )
}

export default CourseDetails

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f4f5ff',
  },
})
