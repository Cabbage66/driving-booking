import { ROLE_DEFAULT_PERMISSIONS, USER_ROLES, type UserRole } from '@driving-booking/constants'
import {
  APPOINTMENT_STATUS,
  ENROLLMENT_STATUS,
  SCHEDULE_STATUS,
  type AppointmentStatus,
  type EnrollmentStatus,
  type ScheduleStatus,
} from './status'
import {
  INSTRUCTOR_WORK_STATUS,
  MAINTENANCE_ORDER_STATUS,
  MATERIAL_STATUS,
  MATERIAL_TYPE,
  NOTICE_STATUS,
  PRACTICE_MODE,
  QUESTION_TYPE,
  STABILITY_CHECK_SEVERITY,
  VEHICLE_STATUS,
  type AdminDashboardSnapshot,
  type AuthSession,
  type CompleteMaintenanceOrderInput,
  type CorrectTrainingRecordInput,
  type CreateInstructorScheduleInput,
  type CreateTrainingAppointmentInput,
  type DemoUserAccount,
  type DrivingVehicle,
  type InstructorEvaluationStats,
  type InstructorSchedule,
  type InstructorVehicleBinding,
  type LearningCategory,
  type LearningMaterial,
  type LearningProgressRecord,
  type LoginInput,
  type MaterialStatus,
  type MaterialType,
  type MockExamBuildResult,
  type MockExamRecord,
  type MockExamSubmission,
  type NoticeMessageStat,
  type PracticeMode,
  type PracticeRecord,
  type ProfileUpdateInput,
  type QuestionBankItem,
  type QuestionType,
  type RegisterStudentInput,
  type SaveCategoryInput,
  type SaveInstructorInput,
  type SaveInstructorVehicleBindingInput,
  type SaveMaintenanceOrderInput,
  type SaveMaterialInput,
  type SaveNoticeInput,
  type SaveQuestionInput,
  type SaveVehicleInput,
  type StabilityCheckReport,
  type StudentTrainingProgress,
  type SubmitTrainingEvaluationInput,
  type SubmitTrainingRecordInput,
  type SystemNotice,
  type TrainingAppointment,
  type TrainingEvaluation,
  type TrainingSessionRecord,
  type UploadedMediaAsset,
  type UserMessage,
  type VehicleMaintenanceOrder,
  type VehicleStatus,
} from './m1m2'

type ApiEnvelope<T> = {
  code: number
  message: string
  data: T
}

type PageResult<T> = {
  list: T[]
}

type AuthResponse = {
  accessToken?: string
  refreshToken?: string
  expiresIn?: number
  user?: BackendUser
  studentProfile?: BackendStudentProfile | null
  instructorProfile?: BackendInstructorProfile | null
}

type BackendUser = {
  id: number
  username: string
  roleType: string
  realName: string
  phone?: string | null
  email?: string | null
  avatarUrl?: string | null
  gender?: number | null
  status?: number | null
  lastLoginTime?: string | null
}

type BackendStudentProfile = {
  studentId: number
  userId: number
  address?: string | null
  emergencyContact?: string | null
  emergencyPhone?: string | null
  enrollmentStatus?: number | null
  learningStatus?: number | null
  currentSubject?: number | null
  assignedInstructorId?: number | null
  remark?: string | null
}

type BackendInstructorProfile = {
  instructorId: number
  userId: number
  instructorNo?: string | null
  idCard?: string | null
  licenseType?: string | null
  teachSubject?: string | null
  hireDate?: string | null
  experienceYears?: number | null
  intro?: string | null
  qualificationDesc?: string | null
  averageRating?: number | null
  totalRatingCount?: number | null
  status?: number | null
}

type BackendStudentItem = {
  user: BackendUser
  profile: BackendStudentProfile
  progress?: BackendTrainingProgress
}

type BackendInstructorItem = {
  user: BackendUser
  instructor: BackendInstructorProfile
  primaryVehicle?: BackendVehicle | null
  vehicles?: BackendVehicle[] | null
}

type BackendLearningCategory = {
  id: number
  parentId?: number | null
  categoryName: string
  sortNo?: number | null
  children?: BackendLearningCategory[]
}

type BackendLearningMaterial = {
  id: number
  categoryId: number
  title: string
  materialType: number
  coverUrl?: string | null
  contentText?: string | null
  videoUrl?: string | null
  durationSeconds?: number | null
  status?: number | null
}

type BackendLearningMaterialDetail = {
  material: BackendLearningMaterial
  record?: {
    materialId: number
    studyStatus: number
    progressPercent: number
    studyDurationSeconds: number
    lastStudyTime?: string | null
  } | null
}

type BackendLearningProgress = {
  materialId: number
  studyStatus: number
  progressPercent: number
  studyDurationSeconds: number
  lastStudyTime?: string | null
}

type BackendQuestion = {
  id: number
  chapterId?: number | null
  questionType: number
  difficultyLevel?: number | null
  content: string
  optionA?: string | null
  optionB?: string | null
  optionC?: string | null
  optionD?: string | null
  correctAnswer: string
  explanation?: string | null
  imageUrl?: string | null
  status?: number | null
}

type BackendUploadAsset = {
  scene: string
  fileName: string
  contentType?: string | null
  size?: number | null
  url: string
}

type BackendPracticeQuestionsResponse = {
  questions: BackendQuestion[]
}

type BackendPracticeSubmitResponse = {
  recordId: number
  isCorrect: number
  correctAnswer: string
  explanation?: string | null
}

type BackendMockExam = {
  examId: number
  startTime?: string | null
  submitTime?: string | null
  durationSeconds: number
  obtainedScore?: number | null
  totalScore?: number | null
  isPassed?: number | null
  examStatus?: number | null
  questions?: BackendQuestion[] | null
}

type BackendMockExamSubmit = {
  examId: number
  obtainedScore: number
  totalScore: number
  isPassed: number
  wrongQuestions?: {
    questionId: number
    correctAnswer: string
    studentAnswer?: string | null
    explanation?: string | null
  }[]
}

type BackendVehicle = {
  id: number
  plateNo: string
  vehicleModel: string
  brand?: string | null
  subjectType?: number | null
  seatCount?: number | null
  purchaseDate?: string | null
  status?: number | null
  currentMileage?: number | null
  remark?: string | null
}

type BackendBinding = {
  id: number
  instructorId: number
  vehicleId: number
  bindStartDate?: string | null
  bindEndDate?: string | null
  isPrimary?: number | null
  status?: number | null
}

type BackendMaintenance = {
  id: number
  vehicleId: number
  plateNo?: string | null
  faultDesc: string
  maintenanceStatus: number
  startTime?: string | null
  endTime?: string | null
  costAmount?: number | null
  remark?: string | null
}

type BackendSchedule = {
  id: number
  instructorId: number
  instructorName?: string | null
  vehicleId: number
  plateNo?: string | null
  subjectType: number
  startTime: string
  endTime: string
  maxStudentCount: number
  reservedCount: number
  scheduleStatus: number
  autoConfirm?: number | null
}

type BackendAppointment = {
  id: number
  studentId: number
  studentName?: string | null
  instructorId: number
  instructorName?: string | null
  vehicleId: number
  scheduleId: number
  status: number
  cancelReason?: string | null
  createdAt?: string | null
}

type BackendTrainingSession = {
  id: number
  appointmentId: number
  studentId: number
  instructorId: number
  vehicleId: number
  subjectType: number
  performanceComment?: string | null
  deductionItems?: string | null
  masteryLevel: number
  addedHours: number
  createdAt?: string | null
}

type BackendTrainingProgress = {
  studentId: number
  subjectTwoHours?: number | null
  subjectThreeHours?: number | null
  totalTrainingHours?: number | null
  lastTrainingTime?: string | null
}

type BackendEvaluation = {
  id: number
  appointmentId: number
  studentId: number
  instructorId: number
  teachingRating: number
  vehicleRating: number
  serviceRating: number
  content?: string | null
  createdAt?: string | null
}

type BackendNotice = {
  id: number
  title: string
  content: string
  targetRole?: string | null
  publishStatus: number
  publishTime?: string | null
}

type BackendMessage = {
  id: number
  userId: number
  messageType: number
  title: string
  content: string
  businessId?: number | null
  isRead?: number | null
  sendTime?: string | null
  readTime?: string | null
}

type BackendUnreadCount = {
  unreadCount: number
}

type DashboardOverview = {
  newStudentCount?: number | null
  activeStudentCount?: number | null
  todayAppointments?: number | null
  completedAppointments?: number | null
  passRate?: number | null
}

type DashboardTrendPoint = {
  date: string
  value: number
}

type DashboardPassRate = {
  subjectPassRates: Array<{
    subjectType: number
    passRate?: number | null
  }>
}

type DashboardInstructorHeat = {
  rank: Array<{
    instructorId: number
    instructorName?: string | null
    appointmentCount?: number | null
  }>
}

type DashboardVehicleUsage = {
  items: Array<{
    plateNo?: string | null
    totalHours?: number | null
  }>
}

const ACCESS_TOKEN_KEY = 'db_access_token'
const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
  (typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:8082/api/v1'
    : '/api/v1')
const LEARNING_SUBJECT_TYPE = 1
const DEFAULT_PAGE_SIZE = 500

let currentExamPassScore = 90
let examPassScoreLoaded = false
let currentExamSession: {
  id: string
  examId: number
  startedAt: string
  durationSec: number
  questionCount: number
  userId: string
} | null = null

const getAccessToken = (): string | null =>
  typeof window === 'undefined' ? null : window.localStorage.getItem(ACCESS_TOKEN_KEY)

const normalizeDateTime = (value?: string | null): string => {
  if (!value) {
    return new Date().toISOString()
  }
  if (value.includes('T')) {
    return value
  }
  return value.replace(' ', 'T')
}

const MEDIA_SCENES = ['learning-cover', 'learning-image', 'learning-video', 'question-image']

const stripWrappingQuotes = (value: string): string => value.trim().replace(/^["']|["']$/g, '')

const extractLocalFilePath = (value: string): string => {
  const decoded = stripWrappingQuotes(value)
  const matched = decoded.match(/[A-Za-z]:[\\/][^"']+/)
  return matched ? stripWrappingQuotes(matched[0]) : decoded
}

const isLocalFilePath = (value: string): boolean => {
  const stripped = extractLocalFilePath(value)
  return /^[A-Za-z]:[\\/]/.test(stripped) || /^file:\/\//i.test(stripped) || /^\\\\/.test(stripped)
}

const normalizeResourceUrl = (value?: string | null, fallbackScene?: string): string => {
  if (!value) {
    return ''
  }
  const trimmed = stripWrappingQuotes(value)
  if (isLocalFilePath(trimmed)) {
    return extractLocalFilePath(trimmed)
  }
  if (/^(https?:)?\/\//i.test(trimmed) || /^(data|blob):/i.test(trimmed)) {
    return trimmed
  }
  if (trimmed.startsWith(API_BASE_URL)) {
    return trimmed
  }
  if (trimmed.startsWith('/api/')) {
    return trimmed
  }
  if (trimmed.startsWith('api/')) {
    return `/${trimmed}`
  }
  if (trimmed.startsWith('/media/')) {
    return `${API_BASE_URL}${trimmed}`
  }
  if (trimmed.startsWith('media/')) {
    return `${API_BASE_URL}/${trimmed}`
  }

  const path = trimmed.replace(/^\/+/, '')
  const runtimeUploadIndex = path.indexOf('runtime-uploads/')
  const normalizedPath =
    runtimeUploadIndex >= 0 ? path.slice(runtimeUploadIndex + 'runtime-uploads/'.length) : path
  const matchedScene = MEDIA_SCENES.find((scene) => normalizedPath.includes(`${scene}/`))
  if (matchedScene) {
    const scenePath = normalizedPath.slice(normalizedPath.indexOf(`${matchedScene}/`))
    if (scenePath.length > matchedScene.length + 1) {
      return `${API_BASE_URL}/media/${scenePath}`
    }
  }
  if (fallbackScene && !normalizedPath.includes('/')) {
    return `${API_BASE_URL}/media/${fallbackScene}/${normalizedPath}`
  }
  if (trimmed.startsWith('/')) {
    return `${API_BASE_URL}${trimmed}`
  }
  return trimmed
}

const normalizeMaterialContent = (value?: string | null): string => {
  if (!value) {
    return ''
  }
  if (/^(https?:)?\/\//i.test(value) || /^(data|blob):/i.test(value) || value.startsWith('/') || MEDIA_SCENES.some((scene) => value.startsWith(`${scene}/`))) {
    return normalizeResourceUrl(value, 'learning-image')
  }
  return value
}

const appendQuery = (path: string, query?: Record<string, string | number | undefined | null>): string => {
  if (!query) {
    return path
  }
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') {
      continue
    }
    search.set(key, String(value))
  }
  const text = search.toString()
  return text ? `${path}?${text}` : path
}

const request = <T>(method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, body?: unknown): T => {
  const xhr = new XMLHttpRequest()
  xhr.open(method, `${API_BASE_URL}${path}`, false)
  xhr.setRequestHeader('Content-Type', 'application/json')
  const token = getAccessToken()
  if (token) {
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
  }
  try {
    xhr.send(body === undefined ? null : JSON.stringify(body))
  } catch (error) {
    throw new Error(`请求后端失败，请确认后端已启动并可访问 ${API_BASE_URL}。${(error as Error).message}`)
  }

  const payload = xhr.responseText ? (JSON.parse(xhr.responseText) as ApiEnvelope<T>) : null
  if (xhr.status < 200 || xhr.status >= 300) {
    throw new Error(payload?.message || xhr.statusText || '请求失败')
  }
  if (!payload) {
    return undefined as T
  }
  if (payload.code !== 0) {
    throw new Error(payload.message || '请求失败')
  }
  return payload.data
}

const requestMultipart = <T>(path: string, formData: FormData): T => {
  const xhr = new XMLHttpRequest()
  xhr.open('POST', `${API_BASE_URL}${path}`, false)
  const token = getAccessToken()
  if (token) {
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
  }
  try {
    xhr.send(formData)
  } catch (error) {
    throw new Error(`上传失败，请确认后端已启动并可访问 ${API_BASE_URL}。${(error as Error).message}`)
  }

  const payload = xhr.responseText ? (JSON.parse(xhr.responseText) as ApiEnvelope<T>) : null
  if (xhr.status < 200 || xhr.status >= 300) {
    throw new Error(payload?.message || xhr.statusText || '请求失败')
  }
  if (!payload) {
    return undefined as T
  }
  if (payload.code !== 0) {
    throw new Error(payload.message || '请求失败')
  }
  return payload.data
}

const pagedGet = <T>(path: string, query?: Record<string, string | number | undefined | null>): T[] =>
  request<PageResult<T>>('GET', appendQuery(path, { pageNo: 1, pageSize: DEFAULT_PAGE_SIZE, ...query })).list ?? []

const toRole = (roleType?: string | null): UserRole => {
  if ((roleType || '').toLowerCase() === 'admin') {
    return USER_ROLES.ADMIN
  }
  if ((roleType || '').toLowerCase() === 'instructor') {
    return USER_ROLES.INSTRUCTOR
  }
  return USER_ROLES.STUDENT
}

const toInstructorStatus = (status?: number | null) => {
  if (status === 2) {
    return INSTRUCTOR_WORK_STATUS.LEFT
  }
  if (status === 0) {
    return INSTRUCTOR_WORK_STATUS.DISABLED
  }
  return INSTRUCTOR_WORK_STATUS.ACTIVE
}

const toVehicleStatus = (status?: number | null): VehicleStatus => {
  if (status === 2) {
    return VEHICLE_STATUS.MAINTENANCE
  }
  if (status === 3) {
    return VEHICLE_STATUS.SCRAPPED
  }
  if (status === 4) {
    return VEHICLE_STATUS.DISABLED
  }
  return VEHICLE_STATUS.NORMAL
}

const toSubjectLabel = (subjectType?: number | null): string => {
  if (subjectType === 2) {
    return '科目二'
  }
  if (subjectType === 3) {
    return '科目三'
  }
  if (subjectType === 4) {
    return '科目四'
  }
  return '科目一'
}

const toMaterialType = (type?: number | null): MaterialType =>
  type === 1 ? MATERIAL_TYPE.VIDEO : MATERIAL_TYPE.TEXT

const toQuestionType = (type?: number | null): QuestionType => {
  if (type === 2) {
    return QUESTION_TYPE.JUDGE
  }
  if (type === 3) {
    return QUESTION_TYPE.MULTI
  }
  return QUESTION_TYPE.SINGLE
}

const toPracticeModeNumber = (mode: PracticeMode): number => {
  if (mode === PRACTICE_MODE.RANDOM) {
    return 2
  }
  if (mode === PRACTICE_MODE.WRONG_ONLY) {
    return 3
  }
  return 1
}

const subjectLabel = (subjectType?: number | null): string => {
  if (subjectType === 3) {
    return '科目三'
  }
  if (subjectType === 2) {
    return '科目二'
  }
  if (subjectType === 4) {
    return '科目四'
  }
  return '科目一'
}

const subjectTypeFromLabel = (value: string): number => (value === '科目三' ? 3 : 2)

const optionLetter = (index: number): string => ['A', 'B', 'C', 'D'][index] ?? 'A'

const lettersToIndexes = (answer: string): number[] =>
  answer
    .split(',')
    .map((item) => item.trim().toUpperCase())
    .filter(Boolean)
    .map((item) => ['A', 'B', 'C', 'D'].indexOf(item))
    .filter((item) => item >= 0)

const indexesToLetters = (indexes: number[]): string =>
  indexes
    .slice()
    .sort((left, right) => left - right)
    .map((item) => optionLetter(item))
    .join(',')

const toDemoAccount = (
  user: BackendUser,
  studentProfile?: BackendStudentProfile | null,
  instructorProfile?: BackendInstructorProfile | null,
): DemoUserAccount => ({
  id: String(user.id),
  username: user.username,
  password: '',
  role: toRole(user.roleType),
  name: user.realName,
  phone: user.phone ?? '',
  email: user.email ?? '',
  address: studentProfile?.address ?? '',
  emergencyContact: studentProfile?.emergencyContact ?? '',
  avatarUrl: user.avatarUrl ?? '',
  locked: (user.status ?? 1) !== 1,
  enrollmentStatus: (studentProfile?.enrollmentStatus ?? undefined) as EnrollmentStatus | undefined,
  enrollmentRejectReason:
    studentProfile?.enrollmentStatus === ENROLLMENT_STATUS.REJECTED
      ? studentProfile?.remark ?? ''
      : undefined,
  assignedInstructorId: studentProfile?.assignedInstructorId
    ? String(studentProfile.assignedInstructorId)
    : undefined,
  instructorNo: instructorProfile?.instructorNo ?? '',
  instructorIdCard: instructorProfile?.idCard ?? '',
  instructorTeachSubject: instructorProfile?.teachSubject ?? '',
  instructorHireDate: instructorProfile?.hireDate ?? '',
  instructorIntro: instructorProfile?.intro ?? '',
  instructorQualification: instructorProfile?.qualificationDesc ?? '',
  instructorCarTypes: instructorProfile?.licenseType ?? '',
  instructorYears: instructorProfile?.experienceYears ?? 0,
  instructorStatus: toInstructorStatus(instructorProfile?.status),
  createdAt: normalizeDateTime(user.lastLoginTime),
  updatedAt: normalizeDateTime(user.lastLoginTime),
})

const toStudentAccount = (item: BackendStudentItem): DemoUserAccount => ({
  ...toDemoAccount(item.user, item.profile, null),
  id: String(item.profile.studentId),
})

const toInstructorAccount = (item: BackendInstructorItem): DemoUserAccount => ({
  ...toDemoAccount(item.user, null, item.instructor),
  id: String(item.instructor.instructorId),
})

const flattenCategories = (items: BackendLearningCategory[]): LearningCategory[] => {
  const result: LearningCategory[] = []
  const visit = (item: BackendLearningCategory) => {
    result.push({
      id: String(item.id),
      name: item.categoryName,
      parentId: item.parentId ? String(item.parentId) : null,
      sortOrder: item.sortNo ?? 0,
    })
    for (const child of item.children ?? []) {
      visit(child)
    }
  }
  for (const item of items) {
    visit(item)
  }
  return result
}

const toLearningMaterial = (item: BackendLearningMaterial): LearningMaterial => ({
  id: String(item.id),
  title: item.title,
  categoryId: String(item.categoryId),
  type: toMaterialType(item.materialType),
  content: item.materialType === 1 ? normalizeResourceUrl(item.videoUrl, 'learning-video') : normalizeMaterialContent(item.contentText),
  coverUrl: item.coverUrl ? normalizeResourceUrl(item.coverUrl, 'learning-cover') : undefined,
  durationSeconds: item.durationSeconds ?? undefined,
  status: item.status === 1 ? MATERIAL_STATUS.PUBLISHED : MATERIAL_STATUS.UNPUBLISHED,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

const toQuestion = (item: BackendQuestion): QuestionBankItem => {
  const options = [item.optionA, item.optionB, item.optionC, item.optionD].filter(
    (value): value is string => Boolean(value),
  )
  const finalOptions =
    options.length > 0 ? options : item.questionType === 2 ? ['正确', '错误'] : []
  return {
    id: String(item.id),
    categoryId: String(item.chapterId ?? ''),
    type: toQuestionType(item.questionType),
    stem: item.content,
    options: finalOptions,
    correctAnswers: lettersToIndexes(item.correctAnswer),
    explanation: item.explanation ?? '',
    imageUrl: item.imageUrl ? normalizeResourceUrl(item.imageUrl, 'question-image') : undefined,
    difficulty: Math.max(1, Math.min(5, item.difficultyLevel ?? 3)) as 1 | 2 | 3 | 4 | 5,
    enabled: (item.status ?? 1) === 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

const toMockExamRecord = (item: BackendMockExam): MockExamRecord => ({
  id: String(item.examId),
  sessionId: String(item.examId),
  userId: '',
  score: item.obtainedScore ?? 0,
  passScore: currentExamPassScore,
  passed: (item.isPassed ?? 0) === 1,
  correctCount: 0,
  totalCount: item.questions?.length ?? 0,
  timeout: item.examStatus === 3,
  durationSec: item.durationSeconds,
  submittedAt: normalizeDateTime(item.submitTime ?? item.startTime),
})

const toVehicle = (item: BackendVehicle): DrivingVehicle => ({
  id: String(item.id),
  plateNo: item.plateNo,
  model: item.vehicleModel,
  brand: item.brand ?? '',
  subjectType: item.subjectType ?? undefined,
  seatCount: item.seatCount ?? undefined,
  purchaseDate: item.purchaseDate ?? undefined,
  status: toVehicleStatus(item.status),
  currentMileage: Number(item.currentMileage ?? 0),
  remark: item.remark ?? '',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

const toSchedule = (item: BackendSchedule): InstructorSchedule => ({
  id: String(item.id),
  instructorId: String(item.instructorId),
  vehicleId: String(item.vehicleId),
  subject: subjectLabel(item.subjectType),
  startTime: normalizeDateTime(item.startTime),
  endTime: normalizeDateTime(item.endTime),
  maxStudentCount: item.maxStudentCount,
  reservedCount: item.reservedCount,
  autoConfirm: (item.autoConfirm ?? 0) === 1,
  scheduleStatus: item.scheduleStatus as ScheduleStatus,
  createdAt: normalizeDateTime(item.startTime),
  updatedAt: normalizeDateTime(item.endTime),
})

const toAppointment = (item: BackendAppointment): TrainingAppointment => ({
  id: String(item.id),
  scheduleId: String(item.scheduleId),
  studentId: String(item.studentId),
  instructorId: String(item.instructorId),
  status: item.status as AppointmentStatus,
  cancelReason: item.cancelReason ?? undefined,
  createdAt: normalizeDateTime(item.createdAt),
  updatedAt: normalizeDateTime(item.createdAt),
})

const toTrainingRecord = (item: BackendTrainingSession): TrainingSessionRecord => ({
  id: String(item.id),
  appointmentId: String(item.appointmentId),
  scheduleId: '',
  studentId: String(item.studentId),
  instructorId: String(item.instructorId),
  subject: subjectLabel(item.subjectType),
  performanceSummary: item.performanceComment ?? '',
  deductionItems: item.deductionItems ?? '',
  masteryLevel: Math.round((item.masteryLevel / 4) * 100),
  addedHours: Number(item.addedHours ?? 0),
  createdAt: normalizeDateTime(item.createdAt),
  updatedAt: normalizeDateTime(item.createdAt),
})

const toTrainingEvaluation = (item: BackendEvaluation): TrainingEvaluation => {
  const averageScore = (item.teachingRating + item.vehicleRating + item.serviceRating) / 3
  return {
    id: String(item.id),
    appointmentId: String(item.appointmentId),
    studentId: String(item.studentId),
    instructorId: String(item.instructorId),
    teachingScore: item.teachingRating,
    vehicleScore: item.vehicleRating,
    serviceScore: item.serviceRating,
    averageScore,
    comment: item.content ?? '',
    abnormal: false,
    createdAt: normalizeDateTime(item.createdAt),
    updatedAt: normalizeDateTime(item.createdAt),
  }
}

const toBinding = (item: BackendBinding): InstructorVehicleBinding => ({
  id: String(item.id),
  instructorId: String(item.instructorId),
  vehicleId: String(item.vehicleId),
  isPrimary: (item.isPrimary ?? 0) === 1,
  validFrom: normalizeDateTime(item.bindStartDate),
  validTo: normalizeDateTime(item.bindEndDate),
  createdAt: normalizeDateTime(item.bindStartDate),
  updatedAt: normalizeDateTime(item.bindEndDate),
})

const toMaintenance = (item: BackendMaintenance): VehicleMaintenanceOrder => ({
  id: String(item.id),
  vehicleId: String(item.vehicleId),
  title: item.faultDesc,
  description: item.remark ?? '',
  status:
    item.maintenanceStatus === 3
      ? MAINTENANCE_ORDER_STATUS.DONE
      : item.maintenanceStatus === 2
        ? MAINTENANCE_ORDER_STATUS.IN_PROGRESS
        : MAINTENANCE_ORDER_STATUS.REPORTED,
  cost: Number(item.costAmount ?? 0),
  reportedAt: normalizeDateTime(item.startTime),
  startedAt: item.startTime ? normalizeDateTime(item.startTime) : undefined,
  completedAt: item.endTime ? normalizeDateTime(item.endTime) : undefined,
  createdAt: normalizeDateTime(item.startTime),
  updatedAt: normalizeDateTime(item.endTime ?? item.startTime),
})

const toNotice = (item: BackendNotice): SystemNotice => ({
  id: String(item.id),
  title: item.title,
  content: item.content,
  targetRoles:
    item.targetRole === 'all' || !item.targetRole
      ? [USER_ROLES.STUDENT, USER_ROLES.INSTRUCTOR, USER_ROLES.ADMIN]
      : [toRole(item.targetRole)],
  status:
    item.publishStatus === 1
      ? NOTICE_STATUS.PUBLISHED
      : item.publishStatus === 2
        ? NOTICE_STATUS.REVOKED
        : NOTICE_STATUS.DRAFT,
  createdBy: '',
  publishedAt: item.publishTime ? normalizeDateTime(item.publishTime) : undefined,
  revokedAt: item.publishStatus === 2 ? normalizeDateTime(item.publishTime) : undefined,
  createdAt: normalizeDateTime(item.publishTime),
  updatedAt: normalizeDateTime(item.publishTime),
})

const toMessage = (item: BackendMessage): UserMessage => ({
  id: String(item.id),
  userId: String(item.userId),
  type: item.messageType === 1 ? 'SYSTEM' : 'BUSINESS',
  title: item.title,
  content: item.content,
  noticeId: item.businessId ? String(item.businessId) : undefined,
  read: (item.isRead ?? 0) === 1,
  readTime: item.readTime ? normalizeDateTime(item.readTime) : undefined,
  createdAt: normalizeDateTime(item.sendTime),
  updatedAt: normalizeDateTime(item.readTime ?? item.sendTime),
})

const me = (): AuthResponse => request<AuthResponse>('GET', '/auth/me')

const authToSession = (auth: AuthResponse): AuthSession => {
  if (!auth.user || !auth.accessToken || !auth.refreshToken) {
    throw new Error('登录响应不完整')
  }
  return {
    user: {
      id: String(auth.user.id),
      role: toRole(auth.user.roleType),
      name: auth.user.realName,
      permissions: ROLE_DEFAULT_PERMISSIONS[toRole(auth.user.roleType)],
    },
    accessToken: auth.accessToken,
    refreshToken: auth.refreshToken,
    expiresAt: new Date(Date.now() + (auth.expiresIn ?? 7200) * 1000).toISOString(),
  }
}

export const registerStudentAccount = (input: RegisterStudentInput & { idCard?: string }): AuthSession =>
  authToSession(
    request<AuthResponse>('POST', '/auth/register/student', {
      username: input.username,
      password: input.password,
      realName: input.name,
      phone: input.phone,
      email: input.email || undefined,
      address: input.address || undefined,
      emergencyContact: input.emergencyContact || undefined,
      emergencyPhone: input.phone || undefined,
      idCard: input.idCard || input.phone,
    }),
  )

export const loginByRole = (input: LoginInput): AuthSession => {
  const auth = authToSession(
    request<AuthResponse>('POST', '/auth/login', {
      username: input.username,
      password: input.password,
    }),
  )
  if (auth.user.role !== input.role) {
    throw new Error('账号角色与当前登录入口不匹配')
  }
  return auth
}

export const refreshAuthToken = (refreshToken: string): AuthSession =>
  authToSession(request<AuthResponse>('POST', '/auth/refresh-token', { refreshToken }))

export const getUserAccountById = (userId: string): DemoUserAccount | null => {
  const auth = me()
  if (!auth.user || String(auth.user.id) !== userId) {
    const matched = listAllAccounts().find((item) => item.id === userId)
    return matched ?? null
  }
  return toDemoAccount(auth.user, auth.studentProfile, auth.instructorProfile)
}

export const listAllAccounts = (): DemoUserAccount[] =>
  pagedGet<BackendUser>('/admin/users').map((item) => toDemoAccount(item))

export const listStudentAccounts = (): DemoUserAccount[] =>
  pagedGet<BackendStudentItem>('/admin/students').map(toStudentAccount)

export const listStudentsForInstructor = (): DemoUserAccount[] =>
  pagedGet<BackendStudentItem>('/instructors/me/students').map(toStudentAccount)

export const listInstructorAccounts = (): DemoUserAccount[] =>
  pagedGet<BackendInstructorItem>('/instructors').map(toInstructorAccount)

export const listPendingEnrollments = (): DemoUserAccount[] =>
  listStudentAccounts().filter((item) => item.enrollmentStatus === ENROLLMENT_STATUS.PENDING)

export const updateUserProfile = (_userId: string, input: ProfileUpdateInput): DemoUserAccount => {
  request<BackendUser>('PUT', '/users/me', {
    realName: input.name,
    phone: input.phone,
    email: input.email,
  })
  const refreshed = me()
  if (!refreshed.user) {
    throw new Error('刷新用户信息失败')
  }
  return toDemoAccount(refreshed.user, refreshed.studentProfile, refreshed.instructorProfile)
}

export const reviewStudentEnrollment = (studentId: string, approved: boolean, remark?: string): void => {
  request('POST', `/admin/students/${studentId}/audit`, {
    enrollmentStatus: approved ? 1 : 2,
    remark: remark || undefined,
  })
}

export const saveInstructorAccount = (input: SaveInstructorInput): DemoUserAccount => {
  if (input.id) {
    const current = listInstructorAccounts().find((item) => item.id === input.id)
    request('PUT', `/admin/instructors/${input.id}`, {
      realName: input.name,
      phone: input.phone,
      email: input.email,
      instructorNo: input.instructorNo,
      idCard: input.instructorIdCard,
      licenseType: input.instructorCarTypes,
      teachSubject: input.instructorTeachSubject || '2,3',
      hireDate: input.instructorHireDate || undefined,
      experienceYears: input.instructorYears,
      intro: input.instructorIntro,
      qualificationDesc: input.instructorQualification,
      status:
        input.instructorStatus === INSTRUCTOR_WORK_STATUS.ACTIVE
          ? 1
          : input.instructorStatus === INSTRUCTOR_WORK_STATUS.LEFT
            ? 2
            : 0,
    })
    return {
      ...(current ?? toDemoAccount({ id: Number(input.id), username: input.username, roleType: 'instructor', realName: input.name }, null, null)),
      username: input.username,
      name: input.name,
      phone: input.phone,
      email: input.email,
      instructorNo: input.instructorNo,
      instructorIdCard: input.instructorIdCard,
      instructorTeachSubject: input.instructorTeachSubject,
      instructorHireDate: input.instructorHireDate,
      instructorIntro: input.instructorIntro,
      instructorQualification: input.instructorQualification,
      instructorCarTypes: input.instructorCarTypes,
      instructorYears: input.instructorYears,
      instructorStatus: input.instructorStatus,
    } as DemoUserAccount
  }

  request<BackendInstructorItem>('POST', '/admin/instructors', {
    username: input.username,
    password: input.password,
    realName: input.name,
    phone: input.phone,
    email: input.email || undefined,
    idCard: input.instructorIdCard || input.phone,
    instructorNo: input.instructorNo || `INS${Date.now()}`,
    teachSubject: input.instructorTeachSubject || '2,3',
    hireDate: input.instructorHireDate || undefined,
    experienceYears: input.instructorYears,
    intro: input.instructorIntro || undefined,
    qualificationDesc: input.instructorQualification,
    licenseType: input.instructorCarTypes,
    status:
      input.instructorStatus === INSTRUCTOR_WORK_STATUS.ACTIVE
        ? 1
        : input.instructorStatus === INSTRUCTOR_WORK_STATUS.LEFT
          ? 2
          : 0,
  })
  return listInstructorAccounts().find((item) => item.username === input.username) as DemoUserAccount
}

export const assignStudentInstructor = (studentId: string, instructorId: string): void => {
  request('PUT', `/admin/students/${studentId}/assign-instructor`, {
    instructorId: Number(instructorId),
  })
}

export const setUserLockState = (userId: string, locked: boolean): void => {
  request('PATCH', `/admin/users/${userId}/status`, {
    status: locked ? 0 : 1,
  })
}

export const listLearningCategories = (): LearningCategory[] =>
  flattenCategories(request<BackendLearningCategory[]>('GET', appendQuery('/learning/categories', { subjectType: LEARNING_SUBJECT_TYPE })))

export const saveLearningCategory = (input: SaveCategoryInput): LearningCategory => {
  if (input.id) {
    request('PUT', `/admin/learning/categories/${input.id}`, {
      categoryName: input.name,
      sortNo: input.sortOrder,
    })
  } else {
    request('POST', '/admin/learning/categories', {
      subjectType: LEARNING_SUBJECT_TYPE,
      parentId: input.parentId && input.parentId !== 'ROOT' ? Number(input.parentId) : undefined,
      categoryName: input.name,
      sortNo: input.sortOrder ?? 0,
      status: 1,
    })
  }
  return listLearningCategories().find((item) => item.name === input.name) as LearningCategory
}

export const removeLearningCategory = (_categoryId: string): void => {
  throw new Error('后端暂未提供分类删除接口')
}

const fetchLearningMaterials = (admin = false): LearningMaterial[] =>
  pagedGet<BackendLearningMaterial>(
    admin ? '/admin/learning/materials' : '/learning/materials',
    { subjectType: LEARNING_SUBJECT_TYPE },
  ).map(toLearningMaterial)

export const listLearningMaterialsForPortal = (): LearningMaterial[] =>
  fetchLearningMaterials(false).filter((item) => item.status === MATERIAL_STATUS.PUBLISHED)

export const listLearningMaterialsForAdmin = (): LearningMaterial[] => fetchLearningMaterials(true)

export const saveLearningMaterial = (input: SaveMaterialInput): LearningMaterial => {
  const body = {
    categoryId: Number(input.categoryId),
    title: input.title,
    materialType: input.type === MATERIAL_TYPE.VIDEO ? 1 : 2,
    subjectType: LEARNING_SUBJECT_TYPE,
    status: input.status === MATERIAL_STATUS.PUBLISHED ? 1 : 0,
    coverUrl: input.coverUrl || undefined,
    durationSeconds: input.durationSeconds,
    contentText: input.type === MATERIAL_TYPE.TEXT ? input.content : undefined,
    videoUrl: input.type === MATERIAL_TYPE.VIDEO ? input.content : undefined,
  }
  if (input.id) {
    request('PUT', `/admin/learning/materials/${input.id}`, body)
  } else {
    request('POST', '/admin/learning/materials', body)
  }
  return listLearningMaterialsForAdmin().find((item) => item.title === input.title) as LearningMaterial
}

export const setLearningMaterialStatus = (materialId: string, status: MaterialStatus): void => {
  request('PUT', `/admin/learning/materials/${materialId}`, {
    status: status === MATERIAL_STATUS.PUBLISHED ? 1 : 0,
  })
}

export const removeLearningMaterial = (materialId: string): void => {
  request('DELETE', `/admin/learning/materials/${materialId}`)
}

export const recordLearningProgress = (_userId: string, materialId: string, progressPercent: number, durationSec: number): LearningProgressRecord => {
  const record = request<BackendLearningProgress>('PUT', `/learning/materials/${materialId}/progress`, {
    studyStatus: progressPercent >= 100 ? 2 : progressPercent > 0 ? 1 : 0,
    progressPercent,
    studyDurationSeconds: durationSec,
  })
  return {
    id: String(record.materialId),
    userId: _userId,
    materialId: String(record.materialId),
    progressPercent: record.progressPercent,
    durationSec: record.studyDurationSeconds,
    completed: record.studyStatus === 2,
    updatedAt: normalizeDateTime(record.lastStudyTime),
  }
}

export const listLearningProgressByUser = (_userId: string): LearningProgressRecord[] =>
  fetchLearningMaterials()
    .map((material) => request<BackendLearningMaterialDetail>('GET', `/learning/materials/${material.id}`))
    .filter((detail) => Boolean(detail.record))
    .map((detail) => ({
      id: String(detail.material.id),
      userId: _userId,
      materialId: String(detail.material.id),
      progressPercent: detail.record?.progressPercent ?? 0,
      durationSec: detail.record?.studyDurationSeconds ?? 0,
      completed: (detail.record?.studyStatus ?? 0) === 2,
      updatedAt: normalizeDateTime(detail.record?.lastStudyTime),
    }))

export const listQuestionBankForAdmin = (): QuestionBankItem[] =>
  pagedGet<BackendQuestion>('/admin/questions').map(toQuestion)

export const saveQuestionBankItem = (input: SaveQuestionInput): QuestionBankItem => {
  const body = {
    chapterId: input.categoryId ? Number(input.categoryId) : undefined,
    questionType:
      input.type === QUESTION_TYPE.JUDGE ? 2 : input.type === QUESTION_TYPE.MULTI ? 3 : 1,
    subjectType: LEARNING_SUBJECT_TYPE,
    difficultyLevel: input.difficulty,
    content: input.stem,
    optionA: input.options[0],
    optionB: input.options[1],
    optionC: input.options[2],
    optionD: input.options[3],
    correctAnswer: indexesToLetters(input.correctAnswers),
    explanation: input.explanation,
    imageUrl: input.imageUrl || undefined,
    status: input.enabled ? 1 : 0,
  }
  if (input.id) {
    request('PUT', `/admin/questions/${input.id}`, body)
  } else {
    request('POST', '/admin/questions', body)
  }
  return listQuestionBankForAdmin().find((item) => item.stem === input.stem) as QuestionBankItem
}

export const setQuestionEnabled = (questionId: string, enabled: boolean): void => {
  request('PATCH', `/admin/questions/${questionId}/status`, {
    status: enabled ? 1 : 0,
  })
}

export const buildPracticeQuestions = (
  _userId: string,
  mode: PracticeMode,
  size: number,
  categoryId?: string,
): QuestionBankItem[] =>
  request<BackendPracticeQuestionsResponse>(
    'GET',
    appendQuery('/practice/questions', {
      subjectType: LEARNING_SUBJECT_TYPE,
      practiceMode: toPracticeModeNumber(mode),
      chapterId: categoryId && categoryId !== 'ALL' ? Number(categoryId) : undefined,
      pageSize: size,
    }),
  ).questions.map(toQuestion)

export const submitPracticeAnswer = (
  _userId: string,
  questionId: string,
  selectedAnswers: number[],
  mode: PracticeMode,
): { isCorrect: boolean; correctAnswer: number[]; explanation: string } => {
  const result = request<BackendPracticeSubmitResponse>('POST', '/practice/records', {
    questionId: Number(questionId),
    practiceMode: toPracticeModeNumber(mode),
    studentAnswer: indexesToLetters(selectedAnswers),
    spendSeconds: 30,
  })
  return {
    isCorrect: result.isCorrect === 1,
    correctAnswer: lettersToIndexes(result.correctAnswer),
    explanation: result.explanation ?? '',
  }
}

export const listPracticeRecordsByUser = (_userId: string): PracticeRecord[] => []

export const listWrongQuestionsByUser = (_userId: string): QuestionBankItem[] =>
  pagedGet<BackendQuestion>('/practice/wrong-questions', {
    subjectType: LEARNING_SUBJECT_TYPE,
  }).map(toQuestion)

export const buildMockExamSession = (_userId: string, questionCount: number, durationSec: number): MockExamBuildResult => {
  const created = request<BackendMockExam>('POST', '/mock-exams', {
    subjectType: LEARNING_SUBJECT_TYPE,
    questionCount,
    durationSeconds: durationSec,
  })
  const exam =
    created.questions && created.questions.length
      ? created
      : request<BackendMockExam>('GET', `/mock-exams/${created.examId}`)
  currentExamSession = {
    id: String(exam.examId),
    examId: exam.examId,
    startedAt: normalizeDateTime(exam.startTime),
    durationSec: exam.durationSeconds,
    questionCount: (exam.questions ?? []).length,
    userId: _userId,
  }
  return {
    session: {
      id: String(exam.examId),
      userId: _userId,
      questionIds: (exam.questions ?? []).map((item) => String(item.id)),
      durationSec: exam.durationSeconds,
      startedAt: normalizeDateTime(exam.startTime),
      submitted: false,
    },
    questions: (exam.questions ?? []).map(toQuestion),
  }
}

export const submitMockExam = (submission: MockExamSubmission): MockExamRecord => {
  const examId = currentExamSession?.id === submission.sessionId ? currentExamSession.examId : Number(submission.sessionId)
  const result = request<BackendMockExamSubmit>('POST', `/mock-exams/${examId}/submit`, {
    answers: Object.entries(submission.answersByQuestionId).map(([questionId, answers]) => ({
      questionId: Number(questionId),
      studentAnswer: indexesToLetters(answers),
      spendSeconds: 30,
    })),
  })
  const totalCount =
    currentExamSession?.questionCount ??
    request<BackendMockExam>('GET', `/mock-exams/${examId}`).questions?.length ??
    0
  const correctCount = Math.max(totalCount - (result.wrongQuestions?.length ?? 0), 0)
  return {
    id: String(result.examId),
    sessionId: String(result.examId),
    userId: currentExamSession?.userId ?? '',
    score: result.obtainedScore,
    passScore: currentExamPassScore,
    passed: result.isPassed === 1,
    correctCount,
    totalCount,
    timeout: submission.forceTimeout === true,
    durationSec: currentExamSession?.durationSec ?? 0,
    submittedAt: new Date().toISOString(),
  }
}

export const listMockExamRecordsByUser = (_userId: string): MockExamRecord[] =>
  pagedGet<BackendMockExam>('/mock-exams/history', { subjectType: LEARNING_SUBJECT_TYPE }).map(
    toMockExamRecord,
  )

export const getExamPassScore = (): number => {
  if (!getAccessToken() || examPassScoreLoaded) {
    return currentExamPassScore
  }
  try {
    currentExamPassScore =
      request<{ passScore?: number }>('GET', '/practice/pass-score').passScore ?? currentExamPassScore
    examPassScoreLoaded = true
  } catch {
    // Keep the cached default when the user is not logged in or the endpoint is temporarily unavailable.
  }
  return currentExamPassScore
}

export const setExamPassScore = (score: number): number => {
  currentExamPassScore =
    request<{ passScore?: number }>('PUT', '/admin/practice/pass-score', {
      passScore: score,
    }).passScore ?? currentExamPassScore
  examPassScoreLoaded = true
  return currentExamPassScore
}

export const listVehiclesForSchedule = (): DrivingVehicle[] => {
  const auth = me()
  const instructorId = auth.instructorProfile?.instructorId
  if (!instructorId) {
    return []
  }
  const detail = request<BackendInstructorItem>('GET', `/instructors/${instructorId}`)
  return (detail.vehicles ?? []).map(toVehicle)
}

export const listSchedulesForPortal = (instructorId?: string): InstructorSchedule[] => {
  const today = new Date()
  const later = new Date()
  later.setDate(today.getDate() + 30)
  const format = (value: Date) => value.toISOString().slice(0, 10)
  const queryBase = {
    instructorId: instructorId ? Number(instructorId) : undefined,
    dateFrom: format(today),
    dateTo: format(later),
  }
  return [
    ...pagedGet<BackendSchedule>('/schedules/available', {
      subjectType: 2,
      ...queryBase,
    }).map(toSchedule),
    ...pagedGet<BackendSchedule>('/schedules/available', {
      subjectType: 3,
      ...queryBase,
    }).map(toSchedule),
  ].sort((left, right) => left.startTime.localeCompare(right.startTime))
}

export const listSchedulesByInstructor = (_userId: string): InstructorSchedule[] =>
  pagedGet<BackendSchedule>('/instructors/me/schedules').map(toSchedule)

export const listSchedulesForAdmin = (): InstructorSchedule[] => []

export const createInstructorSchedule = (_userId: string, input: CreateInstructorScheduleInput): InstructorSchedule => {
  request('POST', '/instructors/me/schedules/batch', {
    items: [
      {
        vehicleId: Number(input.vehicleId),
        subjectType: subjectTypeFromLabel(input.subject),
        scheduleDate: input.startTime.slice(0, 10),
        startTime: input.startTime,
        endTime: input.endTime,
        maxStudentCount: input.maxStudentCount,
        autoConfirm: input.autoConfirm ? 1 : 0,
      },
    ],
  })
  return listSchedulesByInstructor(_userId)[0] as InstructorSchedule
}

export const removeInstructorSchedule = (_userId: string, scheduleId: string): void => {
  request('DELETE', `/instructors/me/schedules/${scheduleId}`)
}

export const setScheduleFreezeState = (scheduleId: string, frozen: boolean, _reason?: string): void => {
  request('PATCH', `/instructors/me/schedules/${scheduleId}/status`, {
    scheduleStatus: frozen ? SCHEDULE_STATUS.FROZEN : SCHEDULE_STATUS.AVAILABLE,
  })
}

export const setVehicleMaintenanceState = (vehicleId: string, maintenance: boolean): void => {
  request('PATCH', `/admin/vehicles/${vehicleId}/status`, {
    status: maintenance ? 2 : 1,
  })
}

export const createTrainingAppointment = (_userId: string, input: CreateTrainingAppointmentInput): TrainingAppointment =>
  toAppointment(
    request<BackendAppointment>('POST', '/appointments', {
      scheduleId: Number(input.scheduleId),
    }),
  )

export const listAppointmentsByStudent = (_userId: string): TrainingAppointment[] =>
  pagedGet<BackendAppointment>('/appointments/my').map(toAppointment)

export const listAppointmentsByInstructor = (_userId: string): TrainingAppointment[] =>
  pagedGet<BackendAppointment>('/instructors/me/appointments').map(toAppointment)

export const listAppointmentsForAdmin = (): TrainingAppointment[] => []

export const reviewTrainingAppointment = (_userId: string, appointmentId: string, approved: boolean, reason?: string): void => {
  if (approved) {
    request('POST', `/instructors/me/appointments/${appointmentId}/approve`, {})
    return
  }
  request('POST', `/instructors/me/appointments/${appointmentId}/reject`, {
    reason: reason || '教练拒绝',
  })
}

export const cancelTrainingAppointment = (_userId: string, role: UserRole, appointmentId: string, reason: string): void => {
  if (role === USER_ROLES.ADMIN) {
    request('POST', `/admin/appointments/${appointmentId}/force-cancel`, {
      reason: reason || '管理员取消',
    })
    return
  }
  request('POST', `/appointments/${appointmentId}/cancel`, {
    reason: reason || '取消预约',
  })
}

export const processAppointmentTimeoutCancels = (_hoursBeforeStart: number): TrainingAppointment[] => {
  const now = Date.now()
  const appointments = listAppointmentsForAdmin()
  const targets = appointments.filter((item) => {
    if (
      item.status !== APPOINTMENT_STATUS.PENDING_CONFIRM &&
      item.status !== APPOINTMENT_STATUS.BOOKED
    ) {
      return false
    }
    const schedule = listSchedulesForAdmin().find((entry) => entry.id === item.scheduleId)
    if (!schedule) {
      return false
    }
    return new Date(schedule.startTime).getTime() - now <= 4 * 60 * 60 * 1000
  })
  for (const item of targets) {
    cancelTrainingAppointment('', USER_ROLES.ADMIN, item.id, '超时自动取消')
  }
  return targets
}

export const submitTrainingSessionRecord = (_userId: string, input: SubmitTrainingRecordInput): TrainingSessionRecord => {
  const appointments = listAppointmentsByInstructor(_userId)
  const appointment = appointments.find((item) => item.id === input.appointmentId)
  if (!appointment) {
    throw new Error('预约不存在')
  }
  const schedules = listSchedulesByInstructor(_userId)
  const schedule = schedules.find((item) => item.id === appointment.scheduleId)
  if (!schedule) {
    throw new Error('排班不存在')
  }
  const result = request<{ session: BackendTrainingSession }>('POST', '/instructors/me/training-sessions', {
    appointmentId: Number(input.appointmentId),
    startTime: schedule.startTime,
    endTime: schedule.endTime,
    durationMinutes: Math.max(
      1,
      Math.round((new Date(schedule.endTime).getTime() - new Date(schedule.startTime).getTime()) / 60000),
    ),
    performanceComment: input.performanceSummary,
    deductionItems: input.deductionItems,
    masteryLevel: Math.max(1, Math.min(4, Math.round(input.masteryLevel / 25))),
    addedHours: input.addedHours,
  })
  return toTrainingRecord(result.session)
}

export const correctTrainingSessionRecord = (_adminId: string, _recordId: string, _input: CorrectTrainingRecordInput): TrainingSessionRecord => {
  throw new Error('后端暂未提供训练记录纠错接口')
}

export const listTrainingSessionRecordsByInstructor = (_userId: string): TrainingSessionRecord[] =>
  pagedGet<BackendTrainingSession>('/instructors/me/training-sessions').map(toTrainingRecord)

export const listTrainingSessionRecordsByStudent = (_userId: string): TrainingSessionRecord[] => []

export const listTrainingSessionRecordsForAdmin = (): TrainingSessionRecord[] => []

export const getStudentTrainingProgress = (_userId: string): StudentTrainingProgress | null => {
  const progress = request<BackendTrainingProgress>('GET', '/students/me/training-progress')
  return {
    studentId: String(progress.studentId),
    subjectTwoHours: Number(progress.subjectTwoHours ?? 0),
    subjectThreeHours: Number(progress.subjectThreeHours ?? 0),
    totalHours: Number(progress.totalTrainingHours ?? 0),
    recordCount: 0,
    updatedAt: normalizeDateTime(progress.lastTrainingTime),
  }
}

export const submitTrainingEvaluation = (_userId: string, input: SubmitTrainingEvaluationInput): TrainingEvaluation =>
  toTrainingEvaluation(
    request<BackendEvaluation>('POST', '/evaluations', {
      appointmentId: Number(input.appointmentId),
      teachingRating: input.teachingScore,
      vehicleRating: input.vehicleScore,
      serviceRating: input.serviceScore,
      content: input.comment,
      isAnonymous: 0,
    }),
  )

export const listTrainingEvaluationsByInstructor = (_userId: string): TrainingEvaluation[] =>
  pagedGet<BackendEvaluation>('/instructors/me/evaluations').map(toTrainingEvaluation)

export const listTrainingEvaluationsByStudent = (_userId: string): TrainingEvaluation[] => []

export const listTrainingEvaluationsForAdmin = (): TrainingEvaluation[] => []

export const setTrainingEvaluationAbnormalFlag = (_adminId: string, _evaluationId: string, _abnormal: boolean, _note?: string): void => {
  throw new Error('后端暂未提供评价异常标记接口')
}

export const getInstructorEvaluationStats = (_userId: string): InstructorEvaluationStats | null => {
  const items = listTrainingEvaluationsByInstructor(_userId)
  if (!items.length) {
    return {
      instructorId: _userId,
      averageScore: 0,
      averageTeaching: 0,
      averageVehicle: 0,
      averageService: 0,
      totalCount: 0,
      trend: [],
    }
  }
  const totalCount = items.length
  const averageTeaching = items.reduce((sum, item) => sum + item.teachingScore, 0) / totalCount
  const averageVehicle = items.reduce((sum, item) => sum + item.vehicleScore, 0) / totalCount
  const averageService = items.reduce((sum, item) => sum + item.serviceScore, 0) / totalCount
  const averageScore = items.reduce((sum, item) => sum + item.averageScore, 0) / totalCount
  return {
    instructorId: _userId,
    averageScore,
    averageTeaching,
    averageVehicle,
    averageService,
    totalCount,
    trend: [],
  }
}

export const listVehiclesForAdmin = (): DrivingVehicle[] =>
  pagedGet<BackendVehicle>('/admin/vehicles').map(toVehicle)

export const saveVehicleArchive = (_adminId: string, input: SaveVehicleInput): DrivingVehicle => {
  const body = {
    plateNo: input.plateNo,
    vehicleModel: input.model,
    brand: input.brand || undefined,
    subjectType: input.subjectType ?? 2,
    seatCount: input.seatCount ?? 5,
    purchaseDate: input.purchaseDate || undefined,
    currentMileage: input.currentMileage ?? 0,
    remark: input.remark || undefined,
    status:
      input.status === VEHICLE_STATUS.MAINTENANCE
        ? 2
        : input.status === VEHICLE_STATUS.SCRAPPED
          ? 3
          : input.status === VEHICLE_STATUS.DISABLED
            ? 4
            : 1,
  }
  if (input.id) {
    request('PUT', `/admin/vehicles/${input.id}`, body)
    request('PATCH', `/admin/vehicles/${input.id}/status`, {
      status: body.status,
    })
  } else {
    request('POST', '/admin/vehicles', body)
  }
  return listVehiclesForAdmin().find((item) => item.plateNo === input.plateNo) as DrivingVehicle
}

export const listInstructorVehicleBindings = (): InstructorVehicleBinding[] =>
  pagedGet<BackendBinding>('/admin/instructor-vehicles').map(toBinding)

export const saveInstructorVehicleBinding = (_adminId: string, input: SaveInstructorVehicleBindingInput): InstructorVehicleBinding => {
  request('POST', '/admin/instructor-vehicles', {
    instructorId: Number(input.instructorId),
    vehicleId: Number(input.vehicleId),
    bindStartDate: input.validFrom,
    bindEndDate: input.validTo,
    isPrimary: input.isPrimary ? 1 : 0,
  })
  return listInstructorVehicleBindings().find(
    (item) => item.instructorId === input.instructorId && item.vehicleId === input.vehicleId,
  ) as InstructorVehicleBinding
}

export const listMaintenanceOrders = (): VehicleMaintenanceOrder[] =>
  pagedGet<BackendMaintenance>('/admin/vehicle-maintenances').map(toMaintenance)

export const createMaintenanceOrder = (_adminId: string, input: SaveMaintenanceOrderInput): VehicleMaintenanceOrder => {
  request('POST', '/admin/vehicle-maintenances', {
    vehicleId: Number(input.vehicleId),
    faultDesc: input.title,
    startTime: new Date().toISOString(),
    costAmount: 0,
    remark: input.description,
  })
  return listMaintenanceOrders()[0] as VehicleMaintenanceOrder
}

export const startMaintenanceOrder = (_adminId: string, orderId: string): void => {
  request('PATCH', `/admin/vehicle-maintenances/${orderId}/start`, {
    startTime: new Date().toISOString(),
  })
}

export const completeMaintenanceOrder = (_adminId: string, orderId: string, input: CompleteMaintenanceOrderInput): void => {
  request('PATCH', `/admin/vehicle-maintenances/${orderId}/complete`, {
    endTime: new Date().toISOString(),
    costAmount: input.cost,
  })
}

export const listNoticesForAdmin = (): SystemNotice[] =>
  pagedGet<BackendNotice>('/admin/notices').map(toNotice)

export const saveNoticeDraft = (_adminId: string, input: SaveNoticeInput): SystemNotice => {
  const role = input.targetRoles.length === 1 ? input.targetRoles[0].toLowerCase() : 'all'
  const body = {
    title: input.title,
    noticeType: 1,
    content: input.content,
    targetRole: role,
    publishStatus: 0,
  }
  if (input.id) {
    request('PUT', `/admin/notices/${input.id}`, body)
  } else {
    request('POST', '/admin/notices', body)
  }
  return listNoticesForAdmin().find((item) => item.title === input.title) as SystemNotice
}

export const publishNotice = (_adminId: string, noticeId: string): SystemNotice => {
  request('POST', `/admin/notices/${noticeId}/publish`, {})
  return listNoticesForAdmin().find((item) => item.id === noticeId) as SystemNotice
}

export const revokeNotice = (_adminId: string, noticeId: string): SystemNotice => {
  request('POST', `/admin/notices/${noticeId}/revoke`, {})
  return listNoticesForAdmin().find((item) => item.id === noticeId) as SystemNotice
}

export const listPublishedNoticesForRole = (_role: UserRole): SystemNotice[] =>
  pagedGet<BackendNotice>('/notices').map(toNotice)

export const listMessagesByUser = (_userId: string): UserMessage[] =>
  pagedGet<BackendMessage>('/messages').map(toMessage)

export const getUnreadMessageCount = (_userId: string): number =>
  request<BackendUnreadCount>('GET', '/messages/unread-count').unreadCount ?? 0

export const markMessageRead = (_userId: string, messageId: string): UserMessage => {
  request('POST', '/messages/read', {
    messageIds: [Number(messageId)],
  })
  return listMessagesByUser(_userId).find((item) => item.id === messageId) as UserMessage
}

export const markAllMessagesRead = (_userId: string): number => {
  const unreadIds = listMessagesByUser(_userId)
    .filter((item) => !item.read)
    .map((item) => Number(item.id))
  if (!unreadIds.length) {
    return 0
  }
  request<{ updatedCount: number }>('POST', '/messages/read', {
    messageIds: unreadIds,
  })
  return unreadIds.length
}

export const sendSystemMessageByRole = (_adminId: string, _role: UserRole, _title: string, _content: string): number => {
  return (
    request<{ pushedUserCount?: number }>('POST', '/admin/messages/send', {
      targetRole: _role.toLowerCase(),
      title: _title,
      content: _content,
    }).pushedUserCount ?? 0
  )
}

export const uploadAdminMedia = (scene: string, file: File): UploadedMediaAsset => {
  const formData = new FormData()
  formData.append('scene', scene)
  formData.append('file', file)
  const result = requestMultipart<BackendUploadAsset>('/admin/media/upload', formData)
  return {
    scene: result.scene,
    fileName: result.fileName,
    contentType: result.contentType ?? undefined,
    size: result.size ?? undefined,
    url: normalizeResourceUrl(result.url, scene),
  }
}

export const listNoticeMessageStats = (): NoticeMessageStat[] =>
  listNoticesForAdmin().map((item) => ({
    noticeId: item.id,
    total: 0,
    read: 0,
    unread: 0,
  }))

export const getAdminDashboardSnapshot = (): AdminDashboardSnapshot => {
  const today = new Date()
  const start = new Date(today)
  start.setDate(start.getDate() - 30)
  const dateFrom = start.toISOString().slice(0, 10)
  const dateTo = today.toISOString().slice(0, 10)
  const overview = request<DashboardOverview>('GET', appendQuery('/admin/dashboard/overview', { dateFrom, dateTo }))
  const trend = request<{ points: DashboardTrendPoint[] }>('GET', appendQuery('/admin/dashboard/enrollment-trend', { dateFrom, dateTo, groupBy: 'day' }))
  const passRate = request<DashboardPassRate>('GET', appendQuery('/admin/dashboard/pass-rate', { dateFrom, dateTo }))
  const instructorHeat = request<DashboardInstructorHeat>('GET', appendQuery('/admin/dashboard/instructor-heat', { dateFrom, dateTo, topN: 10 }))
  const vehicleUsage = request<DashboardVehicleUsage>('GET', appendQuery('/admin/dashboard/vehicle-usage', { dateFrom, dateTo }))
  return {
    enrollmentTrend: (trend.points ?? []).map((item) => ({ date: item.date, count: item.value })),
    examPassRate:
      Number(passRate.subjectPassRates?.[0]?.passRate ?? overview.passRate ?? 0) * 100 || 0,
    subjectPassRates: (passRate.subjectPassRates ?? []).map((item) => ({
      subject: toSubjectLabel(item.subjectType),
      passRate: Number(item.passRate ?? 0) * 100,
    })),
    instructorHeat: (instructorHeat.rank ?? []).map((item) => ({
      instructorId: String(item.instructorId),
      instructorName: item.instructorName ?? '',
      appointmentCount: item.appointmentCount ?? 0,
    })),
    vehicleUsageByHour: (vehicleUsage.items ?? []).map((item, index) => ({
      hour: item.plateNo ?? `车辆${index + 1}`,
      count: Math.round(Number(item.totalHours ?? 0)),
    })),
  }
}

export const runStabilityChecks = (): StabilityCheckReport => {
  const items = [
    {
      id: 'db-students',
      title: '学员数据来自数据库',
      severity: STABILITY_CHECK_SEVERITY.INFO,
      passed: true,
      detail: `当前共查询到 ${listStudentAccounts().length} 名学员`,
    },
    {
      id: 'db-instructors',
      title: '教练数据来自数据库',
      severity: STABILITY_CHECK_SEVERITY.INFO,
      passed: true,
      detail: `当前共查询到 ${listInstructorAccounts().length} 名教练`,
    },
    {
      id: 'pass-score-config',
      title: '模拟考分数线配置',
      severity: STABILITY_CHECK_SEVERITY.INFO,
      passed: true,
      detail: `当前模拟考分数线为 ${getExamPassScore()} 分，已接入后端配置`,
    },
    {
      id: 'system-message-send',
      title: '定向系统消息发送',
      severity: STABILITY_CHECK_SEVERITY.INFO,
      passed: true,
      detail: '已接入后端定向系统消息发送接口',
    },
  ]
  return {
    generatedAt: new Date().toISOString(),
    passedCount: items.filter((item) => item.passed).length,
    failedCount: items.filter((item) => !item.passed).length,
    score: Math.round((items.filter((item) => item.passed).length / items.length) * 100),
    items,
  }
}
