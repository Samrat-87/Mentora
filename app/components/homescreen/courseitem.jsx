import { View, Text, Image } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import React from 'react'

const CourseItem = ({item}) => {
  return (
    <View style={{
              width: 160,
              marginRight: 14,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: '#dedede',
              borderRadius: 10,
              backgroundColor: '#fff',
            }}>
              <Image
                source={{ uri: item.banner?.url }}
                style={{
                  width: '100%',
                  height: 96,
                  objectFit: 'cover',
                  objectPosition: 'center top',
                  borderTopLeftRadius: 10,
                  borderTopRightRadius: 10,
                  backgroundColor: '#f2f2f2',
                }}
              />
              <View style={{ padding: 8 }}>
                <Text
                  style={{
                    color: '#111',
                    fontSize: 13,
                    fontWeight: '700',
                  }}
                  numberOfLines={1}
                >
                  {item.name}
                </Text>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: 8,
                }}>
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 3,
                  }}>
                    <Ionicons name="book-outline" size={14} color="#222" />
                    <Text style={{ color: '#222', fontSize: 9 }}>
                      {item.chapters?.length ?? 0} Chapter{item.chapters?.length === 1 ? '' : 's'}
                    </Text>
                  </View>
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 3,
                  }}>
                    <Ionicons name="time-outline" size={14} color="#222" />
                    <Text style={{ color: '#222', fontSize: 9 }}>
                      {item.time || '2h 30 min'}
                    </Text>
                  </View>
                </View>
                <Text style={{
                  marginTop: 8,
                  color: '#4d4db8',
                  fontSize: 12,
                  fontWeight: '600',
                }}>
                  {item.price && !/^0(?:\s|$)/.test(String(item.price).trim())
                    ? String(item.price).trim()
                    : 'Free'}
                </Text>
              </View>
            </View>
  )
}

export default CourseItem