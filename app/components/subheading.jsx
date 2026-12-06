import { StyleSheet, Text, View } from 'react-native'
import React from 'react'

const SubHeading = ({text}) => {
  return (
    <View>
      <Text style={{ fontWeight: 'bold', fontSize: 18 }}>{text}</Text>
    </View>
  )
}

export default SubHeading

const styles = StyleSheet.create({})