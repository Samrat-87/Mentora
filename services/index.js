
import { request, gql, GraphQLClient } from 'graphql-request'

const MASTER_URL = process.env.EXPO_PUBLIC_HYGRAPH_API_URL
const TOKEN = process.env.EXPO_PUBLIC_HYGRAPH_TOKEN

// ==========================================
// ENVIRONMENT VALIDATION
// ==========================================

if (!MASTER_URL) {
  throw new Error('Missing Hygraph API URL')
}

console.log('[Mentora] Updated services loaded')
console.log('[Hygraph] API URL loaded:', !!MASTER_URL)
console.log('[Hygraph] Token loaded:', !!TOKEN)

// ==========================================
// AUTHORIZED HYGRAPH CLIENT
// ==========================================

const getClient = () => {
  if (!__DEV__) {
    throw new Error('Direct enrollment is for testing only')
  }

  if (!TOKEN) {
    throw new Error('Missing Hygraph authorization token')
  }

  return new GraphQLClient(MASTER_URL, {
    headers: {
      Authorization: `Bearer ${TOKEN.trim()}`
    }
  })
}

// ==========================================
// GET COURSE LIST
// ==========================================

export const getCourseList = async (level) => {
  const query = gql`
    query CourseList($level: CourseLevel!) {
      courses(
        where: { level: $level }
        stage: PUBLISHED
      ) {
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
            id
            heading
            description {
              markdown
              html
              raw
            }
            output {
              markdown
              html
              raw
              text
            }
          }
        }
      }
    }
  `

  try {
    const result = await request(
      MASTER_URL,
      query,
      { level }
    )

    return result

  } catch (error) {
    console.error(
      '[Hygraph] Course fetching failed:',
      error.message
    )

    throw error
  }
}

// ==========================================
// CHECK EXISTING ENROLLMENT
// ==========================================

export const checkEnrollment = async (
  courseId,
  userEmail
) => {

  if (!courseId || !userEmail) {
    return false
  }

  const query = gql`
    query GetUserEnrolledCourse(
      $courseId: String!
      $userEmail: String!
    ) {
      userEnrolledCourses(
        where: {
          courseId: $courseId
          userEmail: $userEmail
        }
      ) {
        id
        courseId
        completedChapter {
          chapterId
        }
      }
    }
  `

  try {
    console.log('[Hygraph] Checking enrollment status')

    const result = await getClient().request(
      query,
      {
        courseId,
        userEmail
      }
    )

    const enrolledCourses =
      Array.isArray(result?.userEnrolledCourses)
        ? result.userEnrolledCourses
        : []

    const isEnrolled = enrolledCourses.length > 0

    console.log('[Hygraph] Already enrolled:', isEnrolled)

    return isEnrolled

  } catch (error) {
    console.error(
      '[Hygraph] Enrollment check failed:',
      error?.response?.errors?.[0]?.message ||
      error.message
    )

    throw error
  }
}

// ==========================================
// ENROLL COURSE
// ==========================================

export const enrollCourse = async (
  courseId,
  userEmail
) => {

  if (!courseId || !userEmail) {
    throw new Error('Course ID or user email is missing')
  }

  const client = getClient()

  try {

    console.log('[Hygraph] Enrollment started')

    // Check if the user is already enrolled
    const alreadyEnrolled = await checkEnrollment(
      courseId,
      userEmail
    )

    if (alreadyEnrolled) {
      console.log('[Hygraph] User is already enrolled')

      return {
        success: true,
        alreadyEnrolled: true
      }
    }

    // ======================================
    // CHECK EXISTING DRAFT
    // ======================================

    const draftQuery = gql`
      query CheckDraft(
        $courseId: String!
        $userEmail: String!
      ) {
        userEnrolledCourses(
          stage: DRAFT
          where: {
            courseId: $courseId
            userEmail: $userEmail
          }
        ) {
          id
        }
      }
    `

    console.log('[Hygraph] Checking existing drafts')

    const drafts = await client.request(
      draftQuery,
      {
        courseId,
        userEmail
      }
    )

    let enrollmentId =
      drafts.userEnrolledCourses[0]?.id

    // ======================================
    // CREATE NEW ENROLLMENT
    // ======================================

    if (!enrollmentId) {

      console.log('[Hygraph] Creating enrollment')

      const mutationQuery = gql`
        mutation EnrollCourse(
          $courseId: String!
          $userEmail: String!
          $connectedId: ID!
        ) {
          createUserEnrolledCourse(
            data: {
              courseId: $courseId
              userEmail: $userEmail
              course: {
                connect: {
                  id: $connectedId
                }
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
      `

      const result = await client.request(
        mutationQuery,
        {
          courseId,
          userEmail,
          connectedId: courseId
        }
      )

      enrollmentId =
        result.createUserEnrolledCourse.id

      console.log(
        '[Hygraph] Enrollment created:',
        enrollmentId
      )

    } else {

      console.log(
        '[Hygraph] Existing draft found:',
        enrollmentId
      )

    }

    if (!enrollmentId) {
      throw new Error('Enrollment ID was not generated')
    }

    // ======================================
    // PUBLISH ENROLLMENT
    // ======================================

    const publishQuery = gql`
      mutation PublishEnrollment($id: ID!) {
        publishUserEnrolledCourse(
          where: { id: $id }
          to: PUBLISHED
        ) {
          id
        }
      }
    `

    console.log('[Hygraph] Publishing enrollment')

    const publishResult = await client.request(
      publishQuery,
      {
        id: enrollmentId
      }
    )

    if (!publishResult?.publishUserEnrolledCourse?.id) {
      throw new Error('Enrollment publishing failed')
    }

    console.log('[Hygraph] Enrollment successful')

    return {
      success: true,
      alreadyEnrolled: false,
      enrollmentId
    }

  } catch (error) {

    console.error(
      '[Hygraph] Enrollment failed:',
      error?.response?.errors?.[0]?.message ||
      error.message
    )

    console.log(
      '[Hygraph] Error status:',
      error?.response?.status
    )

    console.log(
      '[Hygraph] Failed actions:',
      error?.response?.errors?.[0]?.extensions?.failedActions
    )

    throw error
  }
}

// ==========================================
// GET USER ENROLLED COURSES
// ==========================================

export const getUserEnrolledCourses = async (
  userEmail
) => {

  if (!userEmail) {
    throw new Error('User email is missing')
  }

  const query = gql`
    query GetUserEnrolledCourses(
      $userEmail: String!
    ) {
      userEnrolledCourses(
        stage: PUBLISHED
        where: {
          userEmail: $userEmail
        }
      ) {
        id
        courseId
        userEmail
        course {
          id
          name
          level
          price
          time
          author
          tags
          description {
            markdown
          }
          banner {
            url
          }
          chapters {
            id
            title
            content {
              id
              heading
              description {
                markdown
                html
                raw
              }
              output {
                markdown
                html
                raw
                text
              }
            }
          }
        }
      }
    }
  `

  try {

    console.log('[Hygraph] Fetching enrolled courses')

    const result = await getClient().request(
      query,
      {
        userEmail
      }
    )

    console.log(
      '[Hygraph] Enrolled courses found:',
      result.userEnrolledCourses.length
    )

    return result

  } catch (error) {

    console.error(
      '[Hygraph] Fetching enrolled courses failed:',
      error?.response?.errors?.[0]?.message ||
      error.message
    )

    throw error
  }
}
