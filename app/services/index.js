import { request, gql } from 'graphql-request'

const MASTER_URL = process.env.EXPO_PUBLIC_HYGRAPH_API_URL

if (!MASTER_URL) {
  throw new Error('Missing EXPO_PUBLIC_HYGRAPH_API_URL environment variable')
}

export const getCourseList = async (level) =>{
    const query = gql`
   query CourseList {
      courses(where: { level: ${level} }) {
        id
        name
        level
        price
        tags
        time
        author
        description {
         markdown
        }
        banner {
           url
        }
      chapters {
         title
         id
         content {
         heading
         description {
          markdown
        }
      }
         title
           id
         }
      }
    }
    `
   const result = await request(MASTER_URL, query)
    return result;
}

const CREATE_ENROLLMENT = gql`
  mutation EnrollCourse(
    $courseId: ID!
    $userEmail: String!
  ) {
    createUserEnrolledCourse(
      data: {
        courseId: $courseId
        userEmail: $userEmail
        course: {
          connect: { id: $courseId }
        }
      }
    ) {
      id
      courseId
      userEmail
      course {
        id
        name
      }
    }
  }
`;