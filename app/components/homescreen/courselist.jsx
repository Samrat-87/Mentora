import { FlatList, Image, Text, TouchableOpacity, View,Pressable } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import React, { useEffect, useState } from 'react'
import { getCourseList } from '../../../services'
import SubHeading from '../subheading'
import CourseItem from './courseitem'
import { useRouter } from 'expo-router'
const CourseList = ({ level = 'basic' }) => {
    const [courseList, setCourseList] = useState([])
  const router = useRouter()

    useEffect(() => {
      getCourses()
    }, [])

    const getCourses = () => {
      getCourseList(level).then((resp) => {
        setCourseList(resp.courses ?? [])
      })
    }

    return (
      <View style={{ paddingTop: 6, paddingBottom: 8 }}>
        <View style={{ marginHorizontal: 20 }}>
          <SubHeading text={`${level.charAt(0).toUpperCase()}${level.slice(1)} Courses`}/>
        </View>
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
