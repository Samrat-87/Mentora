import { FlatList, Image, Text, TouchableOpacity, View,Pressable } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import React, { useEffect, useState } from 'react'
import { getCourseList } from '../../../services'
import SubHeading from '../subheading'
import CourseItem from './courseitem'
import { useRouter } from 'expo-router'
const CourseList = ({ level = 'basic' }) => {
    const [courseList, setCourseList] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
  const router = useRouter()

    useEffect(() => {
      getCourses()
    }, [])

    const getCourses = () => {
      setIsLoading(true)
      setErrorMessage('')
      getCourseList(level)
        .then((resp) => setCourseList(resp.courses ?? []))
        .catch(() => setErrorMessage('Unable to load courses.'))
        .finally(() => setIsLoading(false))
    }

    return (
      <View style={{ paddingTop: 6, paddingBottom: 8 }}>
        <View style={{ marginHorizontal: 20 }}>
          <SubHeading text={`${level.charAt(0).toUpperCase()}${level.slice(1)} Courses`}/>
        </View>
        {isLoading ? <Text style={{ marginHorizontal: 20, color: '#6c6c76' }}>Loading courses...</Text> : null}
        {errorMessage ? (
          <Pressable onPress={getCourses} style={{ marginHorizontal: 20 }}>
            <Text style={{ color: '#b42318' }}>{errorMessage} Tap to retry.</Text>
          </Pressable>
        ) : null}
        <FlatList
          data={courseList}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: 6,
            paddingBottom: 2,
            paddingLeft: 20,
            paddingRight: 20,
          }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: '/course',
                  params: { course: JSON.stringify(item) },
                })
              }
            >
              <CourseItem item={item} />
            </TouchableOpacity>
          )}
        />
      </View>
    )
}

export default CourseList
