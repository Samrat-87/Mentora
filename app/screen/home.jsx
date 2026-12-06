import { ScrollView, StyleSheet, View } from 'react-native'
import React from 'react'
import Header from '../components/header'
import Practices from '../components/practices'
import CourseList from '../components/homescreen/courselist'

const Home = () => {
  return (
    <View style={styles.screen}>
      <Header/>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        <Practices/>
        <CourseList level={"basic"}/>
        <CourseList level={"moderate"}/>
        <CourseList level={"advance"}/>
      </ScrollView>
    </View>
  )
}

export default Home

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 100,
  },
})