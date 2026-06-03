import {
  ROLE_DEFAULT_PERMISSIONS,
  USER_ROLES,
  type PermissionCode,
  type UserRole,
} from '@driving-booking/constants'
import {
  APPOINTMENT_STATUS,
  ENROLLMENT_STATUS,
  SCHEDULE_STATUS,
  type AppointmentStatus,
  type EnrollmentStatus,
  type ScheduleStatus,
} from './status'

export const INSTRUCTOR_WORK_STATUS = {
  ACTIVE: 'ACTIVE',
  DISABLED: 'DISABLED',
  LEFT: 'LEFT',
} as const

export type InstructorWorkStatus =
  (typeof INSTRUCTOR_WORK_STATUS)[keyof typeof INSTRUCTOR_WORK_STATUS]

export const MATERIAL_STATUS = {
  PUBLISHED: 'PUBLISHED',
  UNPUBLISHED: 'UNPUBLISHED',
} as const

export type MaterialStatus =
  (typeof MATERIAL_STATUS)[keyof typeof MATERIAL_STATUS]

export const MATERIAL_TYPE = {
  TEXT: 'TEXT',
  VIDEO: 'VIDEO',
} as const

export type MaterialType = (typeof MATERIAL_TYPE)[keyof typeof MATERIAL_TYPE]

export const QUESTION_TYPE = {
  SINGLE: 'SINGLE',
  MULTI: 'MULTI',
  JUDGE: 'JUDGE',
} as const

export type QuestionType = (typeof QUESTION_TYPE)[keyof typeof QUESTION_TYPE]

export const PRACTICE_MODE = {
  SEQUENTIAL: 'SEQUENTIAL',
  RANDOM: 'RANDOM',
  WRONG_ONLY: 'WRONG_ONLY',
} as const

export type PracticeMode = (typeof PRACTICE_MODE)[keyof typeof PRACTICE_MODE]

export type DemoUserAccount = {
  id: string
  username: string
  password: string
  role: UserRole
  name: string
  phone: string
  email: string
  address: string
  emergencyContact: string
  avatarUrl: string
  locked: boolean
  enrollmentStatus?: EnrollmentStatus
  enrollmentRejectReason?: string
  assignedInstructorId?: string
  instructorNo?: string
  instructorIdCard?: string
  instructorTeachSubject?: string
  instructorHireDate?: string
  instructorIntro?: string
  instructorQualification?: string
  instructorCarTypes?: string
  instructorYears?: number
  instructorStatus?: InstructorWorkStatus
  createdAt: string
  updatedAt: string
}

export type LearningCategory = {
  id: string
  name: string
  parentId: string | null
  sortOrder: number
}

export type LearningMaterial = {
  id: string
  title: string
  categoryId: string
  type: MaterialType
  content: string
  coverUrl?: string
  durationSeconds?: number
  status: MaterialStatus
  createdAt: string
  updatedAt: string
}

export type QuestionBankItem = {
  id: string
  categoryId: string
  type: QuestionType
  stem: string
  options: string[]
  correctAnswers: number[]
  explanation: string
  imageUrl?: string
  difficulty: 1 | 2 | 3 | 4 | 5
  enabled: boolean
  createdAt: string
  updatedAt: string
}

export type LearningProgressRecord = {
  id: string
  userId: string
  materialId: string
  progressPercent: number
  durationSec: number
  completed: boolean
  updatedAt: string
}

export type PracticeRecord = {
  id: string
  userId: string
  questionId: string
  mode: PracticeMode
  selectedAnswers: number[]
  isCorrect: boolean
  createdAt: string
}

export type MockExamSession = {
  id: string
  userId: string
  questionIds: string[]
  durationSec: number
  startedAt: string
  submitted: boolean
}

export type MockExamRecord = {
  id: string
  sessionId: string
  userId: string
  score: number
  passScore: number
  passed: boolean
  correctCount: number
  totalCount: number
  timeout: boolean
  durationSec: number
  submittedAt: string
}

export const VEHICLE_STATUS = {
  NORMAL: 'NORMAL',
  MAINTENANCE: 'MAINTENANCE',
  SCRAPPED: 'SCRAPPED',
  DISABLED: 'DISABLED',
} as const

export type VehicleStatus = (typeof VEHICLE_STATUS)[keyof typeof VEHICLE_STATUS]

export type DrivingVehicle = {
  id: string
  plateNo: string
  model: string
  brand?: string
  subjectType?: number
  seatCount?: number
  purchaseDate?: string
  status: VehicleStatus
  currentMileage?: number
  remark?: string
  createdAt: string
  updatedAt: string
}

export type InstructorSchedule = {
  id: string
  instructorId: string
  vehicleId: string
  subject: string
  startTime: string
  endTime: string
  maxStudentCount: number
  reservedCount: number
  autoConfirm: boolean
  scheduleStatus: ScheduleStatus
  freezeReason?: string
  createdAt: string
  updatedAt: string
}

export type TrainingAppointment = {
  id: string
  scheduleId: string
  studentId: string
  instructorId: string
  status: AppointmentStatus
  rejectReason?: string
  cancelReason?: string
  cancelByRole?: UserRole
  createdAt: string
  updatedAt: string
}

export type TrainingSessionRecord = {
  id: string
  appointmentId: string
  scheduleId: string
  studentId: string
  instructorId: string
  subject: string
  performanceSummary: string
  deductionItems: string
  masteryLevel: number
  addedHours: number
  correctedByAdminId?: string
  correctionNote?: string
  correctedAt?: string
  createdAt: string
  updatedAt: string
}

export type TrainingEvaluation = {
  id: string
  appointmentId: string
  studentId: string
  instructorId: string
  teachingScore: number
  vehicleScore: number
  serviceScore: number
  averageScore: number
  comment: string
  abnormal: boolean
  handledByAdminId?: string
  handleNote?: string
  handledAt?: string
  createdAt: string
  updatedAt: string
}

export type StudentTrainingProgress = {
  studentId: string
  subjectTwoHours: number
  subjectThreeHours: number
  totalHours: number
  recordCount: number
  updatedAt: string
}

export type InstructorEvaluationTrendItem = {
  month: string
  averageScore: number
  count: number
}

export type InstructorEvaluationStats = {
  instructorId: string
  averageScore: number
  averageTeaching: number
  averageVehicle: number
  averageService: number
  totalCount: number
  trend: InstructorEvaluationTrendItem[]
}

export type InstructorVehicleBinding = {
  id: string
  instructorId: string
  vehicleId: string
  isPrimary: boolean
  validFrom: string
  validTo: string
  createdAt: string
  updatedAt: string
}

export const MAINTENANCE_ORDER_STATUS = {
  REPORTED: 'REPORTED',
  IN_PROGRESS: 'IN_PROGRESS',
  DONE: 'DONE',
} as const

export type MaintenanceOrderStatus =
  (typeof MAINTENANCE_ORDER_STATUS)[keyof typeof MAINTENANCE_ORDER_STATUS]

export type VehicleMaintenanceOrder = {
  id: string
  vehicleId: string
  title: string
  description: string
  status: MaintenanceOrderStatus
  cost: number
  reportedAt: string
  startedAt?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
}

export const NOTICE_STATUS = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  REVOKED: 'REVOKED',
} as const

export type NoticeStatus = (typeof NOTICE_STATUS)[keyof typeof NOTICE_STATUS]

export type SystemNotice = {
  id: string
  title: string
  content: string
  targetRoles: UserRole[]
  status: NoticeStatus
  createdBy: string
  publishedAt?: string
  revokedAt?: string
  createdAt: string
  updatedAt: string
}

export const MESSAGE_TYPE = {
  SYSTEM: 'SYSTEM',
  BUSINESS: 'BUSINESS',
} as const

export type MessageType = (typeof MESSAGE_TYPE)[keyof typeof MESSAGE_TYPE]

export type UserMessage = {
  id: string
  userId: string
  type: MessageType
  title: string
  content: string
  noticeId?: string
  read: boolean
  readTime?: string
  createdAt: string
  updatedAt: string
}

export type EnrollmentTrendItem = {
  date: string
  count: number
}

export type InstructorHeatItem = {
  instructorId: string
  instructorName: string
  appointmentCount: number
}

export type SubjectPassRateItem = {
  subject: string
  passRate: number
}

export type VehicleUsageItem = {
  hour: string
  count: number
}

export type AdminDashboardSnapshot = {
  enrollmentTrend: EnrollmentTrendItem[]
  examPassRate: number
  subjectPassRates: SubjectPassRateItem[]
  instructorHeat: InstructorHeatItem[]
  vehicleUsageByHour: VehicleUsageItem[]
}

export type NoticeMessageStat = {
  noticeId: string
  total: number
  read: number
  unread: number
}

export const STABILITY_CHECK_SEVERITY = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
} as const

export type StabilityCheckSeverity =
  (typeof STABILITY_CHECK_SEVERITY)[keyof typeof STABILITY_CHECK_SEVERITY]

export type StabilityCheckItem = {
  id: string
  title: string
  severity: StabilityCheckSeverity
  passed: boolean
  detail: string
}

export type StabilityCheckReport = {
  generatedAt: string
  passedCount: number
  failedCount: number
  score: number
  items: StabilityCheckItem[]
}

type DemoDatabase = {
  users: DemoUserAccount[]
  vehicles: DrivingVehicle[]
  instructorVehicleBindings: InstructorVehicleBinding[]
  maintenanceOrders: VehicleMaintenanceOrder[]
  notices: SystemNotice[]
  messages: UserMessage[]
  schedules: InstructorSchedule[]
  appointments: TrainingAppointment[]
  trainingRecords: TrainingSessionRecord[]
  trainingEvaluations: TrainingEvaluation[]
  categories: LearningCategory[]
  materials: LearningMaterial[]
  questions: QuestionBankItem[]
  learningRecords: LearningProgressRecord[]
  practiceRecords: PracticeRecord[]
  examSessions: MockExamSession[]
  examRecords: MockExamRecord[]
  settings: {
    examPassScore: number
  }
}

export type SessionUser = {
  id: string
  role: UserRole
  name: string
  permissions: PermissionCode[]
}

export type AuthSession = {
  user: SessionUser
  accessToken: string
  refreshToken: string
  expiresAt: string
}

export type RegisterStudentInput = {
  username: string
  password: string
  name: string
  phone: string
  email: string
  address: string
  emergencyContact: string
}

export type LoginInput = {
  role: UserRole
  username: string
  password: string
}

export type ProfileUpdateInput = Partial<
  Pick<
    DemoUserAccount,
    | 'name'
    | 'phone'
    | 'email'
    | 'address'
    | 'emergencyContact'
    | 'avatarUrl'
    | 'instructorQualification'
    | 'instructorCarTypes'
    | 'instructorYears'
  >
>

export type SaveInstructorInput = {
  id?: string
  username: string
  password?: string
  name: string
  phone: string
  email: string
  instructorNo?: string
  instructorIdCard?: string
  instructorTeachSubject?: string
  instructorHireDate?: string
  instructorIntro?: string
  instructorQualification: string
  instructorCarTypes: string
  instructorYears: number
  instructorStatus: InstructorWorkStatus
}

export type SaveCategoryInput = {
  id?: string
  name: string
  parentId?: string | null
  sortOrder?: number
}

export type SaveMaterialInput = {
  id?: string
  title: string
  categoryId: string
  type: MaterialType
  content: string
  coverUrl?: string
  durationSeconds?: number
  status: MaterialStatus
}

export type SaveQuestionInput = {
  id?: string
  categoryId: string
  type: QuestionType
  stem: string
  options: string[]
  correctAnswers: number[]
  explanation: string
  imageUrl?: string
  difficulty: 1 | 2 | 3 | 4 | 5
  enabled: boolean
}

export type UploadedMediaAsset = {
  scene: string
  fileName: string
  contentType?: string
  size?: number
  url: string
}

export type MockExamSubmission = {
  sessionId: string
  answersByQuestionId: Record<string, number[]>
  forceTimeout?: boolean
}

export type MockExamBuildResult = {
  session: MockExamSession
  questions: QuestionBankItem[]
}

export type CreateInstructorScheduleInput = {
  vehicleId: string
  subject: string
  startTime: string
  endTime: string
  maxStudentCount: number
  autoConfirm: boolean
}

export type CreateTrainingAppointmentInput = {
  scheduleId: string
}

export type SubmitTrainingRecordInput = {
  appointmentId: string
  performanceSummary: string
  deductionItems: string
  masteryLevel: number
  addedHours: number
}

export type CorrectTrainingRecordInput = Partial<
  Pick<
    SubmitTrainingRecordInput,
    'performanceSummary' | 'deductionItems' | 'masteryLevel' | 'addedHours'
  >
> & {
  correctionNote?: string
}

export type SubmitTrainingEvaluationInput = {
  appointmentId: string
  teachingScore: number
  vehicleScore: number
  serviceScore: number
  comment: string
}

export type SaveVehicleInput = {
  id?: string
  plateNo: string
  model: string
  brand?: string
  subjectType?: number
  seatCount?: number
  purchaseDate?: string
  status: VehicleStatus
  currentMileage?: number
  remark?: string
}

export type SaveInstructorVehicleBindingInput = {
  id?: string
  instructorId: string
  vehicleId: string
  isPrimary: boolean
  validFrom: string
  validTo: string
}

export type SaveMaintenanceOrderInput = {
  vehicleId: string
  title: string
  description: string
}

export type CompleteMaintenanceOrderInput = {
  cost: number
}

export type SaveNoticeInput = {
  id?: string
  title: string
  content: string
  targetRoles: UserRole[]
}

const STORAGE_KEY = 'driving_booking_demo_m1_m5_v1'

let memoryDb: DemoDatabase | null = null

const hasStorage = (): boolean =>
  typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'

const deepCopy = <T>(value: T): T =>
  JSON.parse(JSON.stringify(value)) as T

const nowIso = (): string => new Date().toISOString()

const createId = (prefix: string): string =>
  `${prefix}_${Math.random().toString(36).slice(2, 10)}`

const issueToken = (prefix: string, userId: string): string =>
  `${prefix}_${userId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`

const ensureRange = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value))

const shuffle = <T>(list: T[]): T[] => {
  const copied = [...list]
  for (let index = copied.length - 1; index > 0; index -= 1) {
    const nextIndex = Math.floor(Math.random() * (index + 1))
    const temporary = copied[index]
    copied[index] = copied[nextIndex]
    copied[nextIndex] = temporary
  }
  return copied
}

const normalizeAnswers = (answers: number[]): number[] =>
  [...new Set(answers)].sort((left, right) => left - right)

const sameAnswers = (left: number[], right: number[]): boolean => {
  const normalizedLeft = normalizeAnswers(left)
  const normalizedRight = normalizeAnswers(right)

  if (normalizedLeft.length !== normalizedRight.length) {
    return false
  }

  return normalizedLeft.every((item, index) => item === normalizedRight[index])
}

const toSessionUser = (account: DemoUserAccount): SessionUser => ({
  id: account.id,
  role: account.role,
  name: account.name,
  permissions: ROLE_DEFAULT_PERMISSIONS[account.role],
})

const findOrThrow = <T>(
  list: T[],
  predicate: (item: T) => boolean,
  errorMessage: string,
): T => {
  const result = list.find(predicate)
  if (!result) {
    throw new Error(errorMessage)
  }
  return result
}

const validateUniqueUserFields = (
  users: DemoUserAccount[],
  payload: Pick<DemoUserAccount, 'username' | 'phone' | 'email'>,
  currentId?: string,
): void => {
  const duplicatedUser = users.find(
    (item) =>
      item.id !== currentId &&
      (item.username === payload.username ||
        item.phone === payload.phone ||
        item.email === payload.email),
  )

  if (duplicatedUser) {
    throw new Error('用户名、手机号或邮箱已存在')
  }
}

const toMillis = (value: string): number => new Date(value).getTime()

const isOverlapped = (
  leftStartTime: string,
  leftEndTime: string,
  rightStartTime: string,
  rightEndTime: string,
): boolean =>
  Math.max(toMillis(leftStartTime), toMillis(rightStartTime)) <
  Math.min(toMillis(leftEndTime), toMillis(rightEndTime))

const appointmentConsumesQuota = (status: AppointmentStatus): boolean =>
  status === APPOINTMENT_STATUS.PENDING_CONFIRM ||
  status === APPOINTMENT_STATUS.BOOKED

const resolveScheduleStatusByCapacity = (
  reservedCount: number,
  maxStudentCount: number,
): ScheduleStatus =>
  reservedCount >= maxStudentCount
    ? SCHEDULE_STATUS.FULL
    : SCHEDULE_STATUS.AVAILABLE

const refreshScheduleReservedAndStatus = (
  db: DemoDatabase,
  schedule: InstructorSchedule,
): void => {
  const reservedCount = db.appointments.filter(
    (item) =>
      item.scheduleId === schedule.id && appointmentConsumesQuota(item.status),
  ).length

  schedule.reservedCount = reservedCount

  if (schedule.scheduleStatus === SCHEDULE_STATUS.FROZEN) {
    return
  }

  if (schedule.scheduleStatus === SCHEDULE_STATUS.CLOSED) {
    return
  }

  schedule.scheduleStatus = resolveScheduleStatusByCapacity(
    reservedCount,
    schedule.maxStudentCount,
  )
}

const assertStudentCanBook = (db: DemoDatabase, studentId: string): DemoUserAccount => {
  const student = findOrThrow(
    db.users,
    (item) => item.id === studentId && item.role === USER_ROLES.STUDENT,
    '学员不存在',
  )

  if (student.enrollmentStatus !== ENROLLMENT_STATUS.APPROVED) {
    throw new Error('仅审核通过学员允许预约练车')
  }

  if (student.locked) {
    throw new Error('当前账号已被禁用，无法预约')
  }

  return student
}

const getScheduleOrThrow = (
  db: DemoDatabase,
  scheduleId: string,
): InstructorSchedule =>
  findOrThrow(
    db.schedules,
    (item) => item.id === scheduleId,
    '排班不存在',
  )

const getAppointmentOrThrow = (
  db: DemoDatabase,
  appointmentId: string,
): TrainingAppointment =>
  findOrThrow(
    db.appointments,
    (item) => item.id === appointmentId,
    '预约不存在',
  )

const getTrainingRecordByAppointment = (
  db: DemoDatabase,
  appointmentId: string,
): TrainingSessionRecord | undefined =>
  db.trainingRecords.find((item) => item.appointmentId === appointmentId)

const getTrainingEvaluationByAppointment = (
  db: DemoDatabase,
  appointmentId: string,
): TrainingEvaluation | undefined =>
  db.trainingEvaluations.find((item) => item.appointmentId === appointmentId)

const normalizeHours = (value: number): number => {
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error('新增学时必须大于 0')
  }
  return Number(ensureRange(parsed, 0.1, 8).toFixed(1))
}

const normalizeScore = (value: number): number => {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) {
    throw new Error('评分不合法')
  }
  return ensureRange(Math.round(parsed), 1, 5)
}

const buildStudentTrainingProgress = (
  studentId: string,
  records: TrainingSessionRecord[],
): StudentTrainingProgress => {
  let subjectTwoHours = 0
  let subjectThreeHours = 0

  for (const record of records) {
    if (record.subject.includes('科目二')) {
      subjectTwoHours += record.addedHours
      continue
    }

    if (record.subject.includes('科目三')) {
      subjectThreeHours += record.addedHours
    }
  }

  const latest = records[0]?.updatedAt ?? nowIso()

  return {
    studentId,
    subjectTwoHours: Number(subjectTwoHours.toFixed(1)),
    subjectThreeHours: Number(subjectThreeHours.toFixed(1)),
    totalHours: Number((subjectTwoHours + subjectThreeHours).toFixed(1)),
    recordCount: records.length,
    updatedAt: latest,
  }
}

const normalizeDateRange = (
  validFrom: string,
  validTo: string,
): { validFrom: string; validTo: string } => {
  const fromMs = toMillis(validFrom)
  const toMs = toMillis(validTo)
  if (!Number.isFinite(fromMs) || !Number.isFinite(toMs) || fromMs >= toMs) {
    throw new Error('有效期时间范围不合法')
  }
  return {
    validFrom: new Date(fromMs).toISOString(),
    validTo: new Date(toMs).toISOString(),
  }
}

const buildMessageTitleByNotice = (noticeTitle: string): string =>
  `【公告】${noticeTitle}`

const toRoleSet = (roles: UserRole[]): Set<UserRole> => new Set(roles)

const assertAdminUser = (
  db: DemoDatabase,
  userId: string,
  errorMessage: string,
): DemoUserAccount => {
  const admin = findOrThrow(
    db.users,
    (item) => item.id === userId && item.role === USER_ROLES.ADMIN,
    errorMessage,
  )

  if (admin.locked) {
    throw new Error('管理员账号已禁用，操作被拒绝')
  }

  return admin
}

const assertScheduleCanBook = (schedule: InstructorSchedule): void => {
  if (schedule.scheduleStatus === SCHEDULE_STATUS.FROZEN) {
    throw new Error('当前排班已冻结，暂不可预约')
  }

  if (schedule.scheduleStatus === SCHEDULE_STATUS.CLOSED) {
    throw new Error('当前排班已关闭，暂不可预约')
  }

  if (schedule.scheduleStatus === SCHEDULE_STATUS.FULL) {
    throw new Error('当前排班人数已满')
  }
}

const seedDatabase = (): DemoDatabase => {
  const createdAt = nowIso()

  const adminId = 'admin_001'
  const studentApprovedId = 'student_001'
  const studentPendingId = 'student_002'
  const instructorActiveId = 'instructor_001'
  const instructorBusyId = 'instructor_002'

  const categoryTraffic = 'cate_traffic'
  const categorySign = 'cate_sign'
  const categorySafe = 'cate_safe'

  const materialOne = 'mat_001'
  const materialTwo = 'mat_002'
  const materialThree = 'mat_003'
  const vehicleNormalId = 'vehicle_001'
  const vehicleMaintenanceId = 'vehicle_002'
  const vehicleBackupId = 'vehicle_003'

  const toShiftTime = (dayOffset: number, hour: number, minute: number): string => {
    const target = new Date()
    target.setDate(target.getDate() + dayOffset)
    target.setHours(hour, minute, 0, 0)
    return target.toISOString()
  }

  const scheduleManualId = 'schedule_001'
  const scheduleAutoId = 'schedule_002'
  const scheduleFrozenId = 'schedule_003'
  const scheduleHistoryPendingEvalId = 'schedule_004'
  const scheduleHistoryEvaluatedId = 'schedule_005'

  const manualStart = toShiftTime(1, 9, 0)
  const manualEnd = toShiftTime(1, 11, 0)
  const autoStart = toShiftTime(2, 14, 0)
  const autoEnd = toShiftTime(2, 16, 0)
  const frozenStart = toShiftTime(3, 9, 0)
  const frozenEnd = toShiftTime(3, 11, 0)
  const historyPendingEvalStart = toShiftTime(-2, 9, 0)
  const historyPendingEvalEnd = toShiftTime(-2, 11, 0)
  const historyEvaluatedStart = toShiftTime(-6, 14, 0)
  const historyEvaluatedEnd = toShiftTime(-6, 16, 0)

  const questions: QuestionBankItem[] = [
    {
      id: 'q_001',
      categoryId: categoryTraffic,
      type: QUESTION_TYPE.SINGLE,
      stem: '机动车在道路上临时停车，驾驶人是否可以离开车辆？',
      options: ['可以', '不可以'],
      correctAnswers: [1],
      explanation: '临时停车驾驶人应当在车内或者车辆附近，确保安全。',
      difficulty: 2,
      enabled: true,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: 'q_002',
      categoryId: categorySign,
      type: QUESTION_TYPE.JUDGE,
      stem: '看到黄色闪光警告信号灯时，车辆应当减速慢行。',
      options: ['正确', '错误'],
      correctAnswers: [0],
      explanation: '黄色闪光警告信号灯提示车辆、行人通行时注意观察，确保安全。',
      difficulty: 1,
      enabled: true,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: 'q_003',
      categoryId: categorySafe,
      type: QUESTION_TYPE.MULTI,
      stem: '雨天驾驶应注意哪些事项？',
      options: ['降低车速', '保持安全车距', '频繁急刹车', '开启必要灯光'],
      correctAnswers: [0, 1, 3],
      explanation: '雨天路滑，需降低车速、增大车距并合理使用灯光。',
      difficulty: 3,
      enabled: true,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: 'q_004',
      categoryId: categoryTraffic,
      type: QUESTION_TYPE.SINGLE,
      stem: '机动车通过人行横道时应当怎样行驶？',
      options: ['加速通过', '减速慢行', '鸣笛通过', '随意通过'],
      correctAnswers: [1],
      explanation: '通过人行横道应减速慢行，遇行人正在通过应停车让行。',
      difficulty: 2,
      enabled: true,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: 'q_005',
      categoryId: categorySign,
      type: QUESTION_TYPE.SINGLE,
      stem: '这个标志的含义是？（示例题）',
      options: ['限制速度', '禁止停车', '注意行人', '禁止左转'],
      correctAnswers: [2],
      explanation: '该警告标志用于提示前方注意行人。',
      difficulty: 4,
      enabled: false,
      createdAt,
      updatedAt: createdAt,
    },
  ]

  const vehicles: DrivingVehicle[] = [
    {
      id: vehicleNormalId,
      plateNo: '沪A12345',
      model: '大众 桑塔纳',
      status: VEHICLE_STATUS.NORMAL,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: vehicleMaintenanceId,
      plateNo: '沪B88888',
      model: '丰田 卡罗拉',
      status: VEHICLE_STATUS.MAINTENANCE,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: vehicleBackupId,
      plateNo: '沪C66666',
      model: '比亚迪 秦',
      status: VEHICLE_STATUS.NORMAL,
      createdAt,
      updatedAt: createdAt,
    },
  ]

  const schedules: InstructorSchedule[] = [
    {
      id: scheduleManualId,
      instructorId: instructorActiveId,
      vehicleId: vehicleNormalId,
      subject: '科目二',
      startTime: manualStart,
      endTime: manualEnd,
      maxStudentCount: 2,
      reservedCount: 1,
      autoConfirm: false,
      scheduleStatus: SCHEDULE_STATUS.AVAILABLE,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: scheduleAutoId,
      instructorId: instructorBusyId,
      vehicleId: vehicleBackupId,
      subject: '科目三',
      startTime: autoStart,
      endTime: autoEnd,
      maxStudentCount: 1,
      reservedCount: 1,
      autoConfirm: true,
      scheduleStatus: SCHEDULE_STATUS.FULL,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: scheduleFrozenId,
      instructorId: instructorActiveId,
      vehicleId: vehicleMaintenanceId,
      subject: '科目二',
      startTime: frozenStart,
      endTime: frozenEnd,
      maxStudentCount: 3,
      reservedCount: 0,
      autoConfirm: true,
      scheduleStatus: SCHEDULE_STATUS.FROZEN,
      freezeReason: '车辆维修联动冻结',
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: scheduleHistoryPendingEvalId,
      instructorId: instructorActiveId,
      vehicleId: vehicleNormalId,
      subject: '科目二',
      startTime: historyPendingEvalStart,
      endTime: historyPendingEvalEnd,
      maxStudentCount: 2,
      reservedCount: 0,
      autoConfirm: true,
      scheduleStatus: SCHEDULE_STATUS.CLOSED,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: scheduleHistoryEvaluatedId,
      instructorId: instructorActiveId,
      vehicleId: vehicleNormalId,
      subject: '科目三',
      startTime: historyEvaluatedStart,
      endTime: historyEvaluatedEnd,
      maxStudentCount: 2,
      reservedCount: 0,
      autoConfirm: true,
      scheduleStatus: SCHEDULE_STATUS.CLOSED,
      createdAt,
      updatedAt: createdAt,
    },
  ]

  const appointments: TrainingAppointment[] = [
    {
      id: 'appoint_001',
      scheduleId: scheduleManualId,
      studentId: studentApprovedId,
      instructorId: instructorActiveId,
      status: APPOINTMENT_STATUS.PENDING_CONFIRM,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: 'appoint_002',
      scheduleId: scheduleAutoId,
      studentId: studentApprovedId,
      instructorId: instructorBusyId,
      status: APPOINTMENT_STATUS.BOOKED,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: 'appoint_003',
      scheduleId: scheduleHistoryPendingEvalId,
      studentId: studentApprovedId,
      instructorId: instructorActiveId,
      status: APPOINTMENT_STATUS.COMPLETED,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: 'appoint_004',
      scheduleId: scheduleHistoryEvaluatedId,
      studentId: studentApprovedId,
      instructorId: instructorActiveId,
      status: APPOINTMENT_STATUS.COMPLETED,
      createdAt,
      updatedAt: createdAt,
    },
  ]

  const trainingRecords: TrainingSessionRecord[] = [
    {
      id: 'record_001',
      appointmentId: 'appoint_003',
      scheduleId: scheduleHistoryPendingEvalId,
      studentId: studentApprovedId,
      instructorId: instructorActiveId,
      subject: '科目二',
      performanceSummary: '倒车入库动作稳定，离合控制较平顺。',
      deductionItems: '侧方停车入位角度偏大一次',
      masteryLevel: 82,
      addedHours: 2,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: 'record_002',
      appointmentId: 'appoint_004',
      scheduleId: scheduleHistoryEvaluatedId,
      studentId: studentApprovedId,
      instructorId: instructorActiveId,
      subject: '科目三',
      performanceSummary: '直线行驶稳定，变道观察较充分。',
      deductionItems: '靠边停车距离控制偏大',
      masteryLevel: 78,
      addedHours: 1.5,
      createdAt,
      updatedAt: createdAt,
    },
  ]

  const trainingEvaluations: TrainingEvaluation[] = [
    {
      id: 'eval_001',
      appointmentId: 'appoint_004',
      studentId: studentApprovedId,
      instructorId: instructorActiveId,
      teachingScore: 5,
      vehicleScore: 4,
      serviceScore: 5,
      averageScore: 4.7,
      comment: '讲解清晰，纠错及时，整体体验很好。',
      abnormal: false,
      createdAt,
      updatedAt: createdAt,
    },
  ]

  const instructorVehicleBindings: InstructorVehicleBinding[] = [
    {
      id: 'bind_001',
      instructorId: instructorActiveId,
      vehicleId: vehicleNormalId,
      isPrimary: true,
      validFrom: toShiftTime(-30, 0, 0),
      validTo: toShiftTime(365, 0, 0),
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: 'bind_002',
      instructorId: instructorBusyId,
      vehicleId: vehicleBackupId,
      isPrimary: true,
      validFrom: toShiftTime(-10, 0, 0),
      validTo: toShiftTime(180, 0, 0),
      createdAt,
      updatedAt: createdAt,
    },
  ]

  const maintenanceOrders: VehicleMaintenanceOrder[] = [
    {
      id: 'maint_001',
      vehicleId: vehicleMaintenanceId,
      title: '发动机异响排查',
      description: '冷启动阶段存在明显异响，需排查并修复。',
      status: MAINTENANCE_ORDER_STATUS.IN_PROGRESS,
      cost: 0,
      reportedAt: toShiftTime(-1, 8, 0),
      startedAt: toShiftTime(-1, 10, 0),
      createdAt,
      updatedAt: createdAt,
    },
  ]

  const notices: SystemNotice[] = [
    {
      id: 'notice_001',
      title: '清明节训练安排',
      content: '节假日期间部分训练场地开放时间调整，请提前预约。',
      targetRoles: [USER_ROLES.STUDENT, USER_ROLES.INSTRUCTOR],
      status: NOTICE_STATUS.PUBLISHED,
      createdBy: adminId,
      publishedAt: toShiftTime(-2, 9, 0),
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: 'notice_002',
      title: '后台维护通知（草稿）',
      content: '系统将于本周日凌晨进行维护升级。',
      targetRoles: [USER_ROLES.STUDENT, USER_ROLES.INSTRUCTOR, USER_ROLES.ADMIN],
      status: NOTICE_STATUS.DRAFT,
      createdBy: adminId,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: 'notice_003',
      title: '旧公告（已撤回）',
      content: '该公告已撤回，不应对新用户可见。',
      targetRoles: [USER_ROLES.STUDENT],
      status: NOTICE_STATUS.REVOKED,
      createdBy: adminId,
      publishedAt: toShiftTime(-20, 10, 0),
      revokedAt: toShiftTime(-10, 10, 0),
      createdAt,
      updatedAt: createdAt,
    },
  ]

  const messages: UserMessage[] = [
    {
      id: 'msg_001',
      userId: studentApprovedId,
      type: MESSAGE_TYPE.SYSTEM,
      title: '【公告】清明节训练安排',
      content: '节假日期间部分训练场地开放时间调整，请提前预约。',
      noticeId: 'notice_001',
      read: false,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: 'msg_002',
      userId: instructorActiveId,
      type: MESSAGE_TYPE.SYSTEM,
      title: '【公告】清明节训练安排',
      content: '节假日期间部分训练场地开放时间调整，请提前预约。',
      noticeId: 'notice_001',
      read: true,
      readTime: toShiftTime(-1, 11, 0),
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: 'msg_003',
      userId: instructorActiveId,
      type: MESSAGE_TYPE.BUSINESS,
      title: '预约状态更新',
      content: '学员张三已提交新的预约，请尽快确认。',
      read: false,
      createdAt,
      updatedAt: createdAt,
    },
  ]

  return {
    users: [
      {
        id: adminId,
        username: 'admin',
        password: 'admin123',
        role: USER_ROLES.ADMIN,
        name: '系统管理员',
        phone: '13800000000',
        email: 'admin@driving-booking.com',
        address: '管理中心',
        emergencyContact: '平台运维',
        avatarUrl: '',
        locked: false,
        createdAt,
        updatedAt: createdAt,
      },
      {
        id: studentApprovedId,
        username: 'student01',
        password: '123456',
        role: USER_ROLES.STUDENT,
        name: '学员张三',
        phone: '13900000001',
        email: 'student01@example.com',
        address: '上海市浦东新区',
        emergencyContact: '李四 13900000021',
        avatarUrl: '',
        locked: false,
        enrollmentStatus: ENROLLMENT_STATUS.APPROVED,
        assignedInstructorId: instructorActiveId,
        createdAt,
        updatedAt: createdAt,
      },
      {
        id: studentPendingId,
        username: 'student02',
        password: '123456',
        role: USER_ROLES.STUDENT,
        name: '学员王五',
        phone: '13900000002',
        email: 'student02@example.com',
        address: '上海市闵行区',
        emergencyContact: '赵六 13900000022',
        avatarUrl: '',
        locked: false,
        enrollmentStatus: ENROLLMENT_STATUS.PENDING,
        createdAt,
        updatedAt: createdAt,
      },
      {
        id: instructorActiveId,
        username: 'coach01',
        password: '123456',
        role: USER_ROLES.INSTRUCTOR,
        name: '教练刘强',
        phone: '13700000001',
        email: 'coach01@example.com',
        address: '教学一部',
        emergencyContact: '调度 13700000999',
        avatarUrl: '',
        locked: false,
        instructorQualification: 'A1/A2 教练资质',
        instructorCarTypes: 'C1,C2',
        instructorYears: 6,
        instructorStatus: INSTRUCTOR_WORK_STATUS.ACTIVE,
        createdAt,
        updatedAt: createdAt,
      },
      {
        id: instructorBusyId,
        username: 'coach02',
        password: '123456',
        role: USER_ROLES.INSTRUCTOR,
        name: '教练陈敏',
        phone: '13700000002',
        email: 'coach02@example.com',
        address: '教学二部',
        emergencyContact: '调度 13700000999',
        avatarUrl: '',
        locked: false,
        instructorQualification: 'B1 教练资质',
        instructorCarTypes: 'C1',
        instructorYears: 8,
        instructorStatus: INSTRUCTOR_WORK_STATUS.ACTIVE,
        createdAt,
        updatedAt: createdAt,
      },
    ],
    vehicles,
    instructorVehicleBindings,
    maintenanceOrders,
    notices,
    messages,
    schedules,
    appointments,
    trainingRecords,
    trainingEvaluations,
    categories: [
      { id: categoryTraffic, name: '交通法规', parentId: null, sortOrder: 1 },
      { id: categorySign, name: '交通标志', parentId: null, sortOrder: 2 },
      { id: categorySafe, name: '安全文明', parentId: null, sortOrder: 3 },
    ],
    materials: [
      {
        id: materialOne,
        title: '科目一交通法规速览',
        categoryId: categoryTraffic,
        type: MATERIAL_TYPE.TEXT,
        content: '重点讲解道路通行规则、信号灯和优先通行规则。',
        status: MATERIAL_STATUS.PUBLISHED,
        createdAt,
        updatedAt: createdAt,
      },
      {
        id: materialTwo,
        title: '常见交通标志识别',
        categoryId: categorySign,
        type: MATERIAL_TYPE.VIDEO,
        content: 'https://example.com/video/sign',
        status: MATERIAL_STATUS.PUBLISHED,
        createdAt,
        updatedAt: createdAt,
      },
      {
        id: materialThree,
        title: '夜间行车注意事项',
        categoryId: categorySafe,
        type: MATERIAL_TYPE.TEXT,
        content: '夜间驾驶需控制车速，注意会车灯光切换。',
        status: MATERIAL_STATUS.UNPUBLISHED,
        createdAt,
        updatedAt: createdAt,
      },
    ],
    questions,
    learningRecords: [],
    practiceRecords: [],
    examSessions: [],
    examRecords: [],
    settings: {
      examPassScore: 90,
    },
  }
}

const ensureDatabaseShape = (payload: DemoDatabase): DemoDatabase => {
  const db = payload as DemoDatabase & Partial<DemoDatabase>
  if (!Array.isArray(db.vehicles)) {
    db.vehicles = []
  }
  if (!Array.isArray(db.instructorVehicleBindings)) {
    db.instructorVehicleBindings = []
  }
  if (!Array.isArray(db.maintenanceOrders)) {
    db.maintenanceOrders = []
  }
  if (!Array.isArray(db.notices)) {
    db.notices = []
  }
  if (!Array.isArray(db.messages)) {
    db.messages = []
  }
  if (!Array.isArray(db.schedules)) {
    db.schedules = []
  }
  if (!Array.isArray(db.appointments)) {
    db.appointments = []
  }
  if (!Array.isArray(db.trainingRecords)) {
    db.trainingRecords = []
  }
  if (!Array.isArray(db.trainingEvaluations)) {
    db.trainingEvaluations = []
  }
  return db
}

const readDatabase = (): DemoDatabase => {
  if (hasStorage()) {
    const text = window.localStorage.getItem(STORAGE_KEY)
    if (text) {
      return ensureDatabaseShape(JSON.parse(text) as DemoDatabase)
    }

    const seeded = seedDatabase()
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
    return seeded
  }

  if (!memoryDb) {
    memoryDb = seedDatabase()
  }

  return deepCopy(memoryDb)
}

const writeDatabase = (db: DemoDatabase): void => {
  const copied = deepCopy(db)

  if (hasStorage()) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(copied))
    return
  }

  memoryDb = copied
}

const mutateDatabase = <T>(handler: (draft: DemoDatabase) => T): T => {
  const draft = readDatabase()
  const result = handler(draft)
  writeDatabase(draft)
  return result
}

const readOnlyDatabase = <T>(handler: (data: DemoDatabase) => T): T => {
  const data = readDatabase()
  return handler(data)
}

export const resetM1M2DemoData = (): void => {
  writeDatabase(seedDatabase())
}

export const registerStudentAccount = (
  input: RegisterStudentInput,
): DemoUserAccount =>
  mutateDatabase((db) => {
    validateUniqueUserFields(db.users, {
      username: input.username,
      phone: input.phone,
      email: input.email,
    })

    const timestamp = nowIso()
    const created: DemoUserAccount = {
      id: createId('student'),
      username: input.username.trim(),
      password: input.password,
      role: USER_ROLES.STUDENT,
      name: input.name.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      address: input.address.trim(),
      emergencyContact: input.emergencyContact.trim(),
      avatarUrl: '',
      locked: false,
      enrollmentStatus: ENROLLMENT_STATUS.PENDING,
      createdAt: timestamp,
      updatedAt: timestamp,
    }

    db.users.push(created)
    return deepCopy(created)
  })

export const loginByRole = (input: LoginInput): AuthSession =>
  mutateDatabase((db) => {
    const account = db.users.find(
      (item) => item.role === input.role && item.username === input.username,
    )

    if (!account || account.password !== input.password) {
      throw new Error('用户名或密码错误')
    }

    if (account.locked) {
      throw new Error('账号已被禁用，请联系管理员')
    }

    const accessToken = issueToken('access', account.id)
    const refreshToken = issueToken('refresh', account.id)

    return {
      user: toSessionUser(account),
      accessToken,
      refreshToken,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    }
  })

export const refreshAuthToken = (refreshToken: string): AuthSession =>
  readOnlyDatabase((db) => {
    const segments = refreshToken.split('_')
    if (segments.length < 3) {
      throw new Error('刷新令牌无效')
    }

    const userId = segments[1]
    const account = findOrThrow(db.users, (item) => item.id === userId, '用户不存在')

    if (account.locked) {
      throw new Error('账号已被禁用，无法刷新令牌')
    }

    return {
      user: toSessionUser(account),
      accessToken: issueToken('access', account.id),
      refreshToken: issueToken('refresh', account.id),
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    }
  })

export const getUserAccountById = (userId: string): DemoUserAccount | null =>
  readOnlyDatabase((db) => {
    const account = db.users.find((item) => item.id === userId)
    return account ? deepCopy(account) : null
  })

export const listAllAccounts = (): DemoUserAccount[] =>
  readOnlyDatabase((db) => deepCopy(db.users))

export const listStudentAccounts = (): DemoUserAccount[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.users.filter((item) => item.role === USER_ROLES.STUDENT)),
  )

export const listInstructorAccounts = (): DemoUserAccount[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.users.filter((item) => item.role === USER_ROLES.INSTRUCTOR)),
  )

export const listPendingEnrollments = (): DemoUserAccount[] =>
  readOnlyDatabase((db) =>
    deepCopy(
      db.users.filter(
        (item) =>
          item.role === USER_ROLES.STUDENT &&
          item.enrollmentStatus === ENROLLMENT_STATUS.PENDING,
      ),
    ),
  )

export const updateUserProfile = (
  userId: string,
  payload: ProfileUpdateInput,
): DemoUserAccount =>
  mutateDatabase((db) => {
    const account = findOrThrow(db.users, (item) => item.id === userId, '用户不存在')

    if (payload.name !== undefined) {
      account.name = payload.name.trim()
    }

    if (payload.phone !== undefined) {
      account.phone = payload.phone.trim()
    }

    if (payload.email !== undefined) {
      account.email = payload.email.trim()
    }

    validateUniqueUserFields(
      db.users,
      { username: account.username, phone: account.phone, email: account.email },
      account.id,
    )

    if (payload.address !== undefined) {
      account.address = payload.address.trim()
    }

    if (payload.emergencyContact !== undefined) {
      account.emergencyContact = payload.emergencyContact.trim()
    }

    if (payload.avatarUrl !== undefined) {
      account.avatarUrl = payload.avatarUrl.trim()
    }

    if (payload.instructorQualification !== undefined) {
      account.instructorQualification = payload.instructorQualification.trim()
    }

    if (payload.instructorCarTypes !== undefined) {
      account.instructorCarTypes = payload.instructorCarTypes.trim()
    }

    if (payload.instructorYears !== undefined) {
      account.instructorYears = ensureRange(payload.instructorYears, 0, 50)
    }

    account.updatedAt = nowIso()
    return deepCopy(account)
  })

export const reviewStudentEnrollment = (
  studentId: string,
  approved: boolean,
  rejectReason?: string,
): DemoUserAccount =>
  mutateDatabase((db) => {
    const account = findOrThrow(
      db.users,
      (item) => item.id === studentId && item.role === USER_ROLES.STUDENT,
      '学员不存在',
    )

    account.enrollmentStatus = approved
      ? ENROLLMENT_STATUS.APPROVED
      : ENROLLMENT_STATUS.REJECTED
    account.enrollmentRejectReason = approved ? '' : (rejectReason ?? '资料不完整')
    account.updatedAt = nowIso()

    return deepCopy(account)
  })

export const saveInstructorAccount = (
  payload: SaveInstructorInput,
): DemoUserAccount =>
  mutateDatabase((db) => {
    const timestamp = nowIso()

    if (payload.id) {
      const account = findOrThrow(
        db.users,
        (item) => item.id === payload.id && item.role === USER_ROLES.INSTRUCTOR,
        '教练不存在',
      )

      validateUniqueUserFields(
        db.users,
        {
          username: payload.username,
          phone: payload.phone,
          email: payload.email,
        },
        account.id,
      )

      account.username = payload.username.trim()
      account.name = payload.name.trim()
      account.phone = payload.phone.trim()
      account.email = payload.email.trim()
      account.instructorQualification = payload.instructorQualification.trim()
      account.instructorCarTypes = payload.instructorCarTypes.trim()
      account.instructorYears = ensureRange(payload.instructorYears, 0, 50)
      account.instructorStatus = payload.instructorStatus
      account.updatedAt = timestamp

      if (payload.password && payload.password.trim()) {
        account.password = payload.password
      }

      return deepCopy(account)
    }

    validateUniqueUserFields(db.users, {
      username: payload.username,
      phone: payload.phone,
      email: payload.email,
    })

    const created: DemoUserAccount = {
      id: createId('instructor'),
      username: payload.username.trim(),
      password: payload.password?.trim() || '123456',
      role: USER_ROLES.INSTRUCTOR,
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      email: payload.email.trim(),
      address: '待完善',
      emergencyContact: '待完善',
      avatarUrl: '',
      locked: false,
      instructorQualification: payload.instructorQualification.trim(),
      instructorCarTypes: payload.instructorCarTypes.trim(),
      instructorYears: ensureRange(payload.instructorYears, 0, 50),
      instructorStatus: payload.instructorStatus,
      createdAt: timestamp,
      updatedAt: timestamp,
    }

    db.users.push(created)
    return deepCopy(created)
  })

export const assignStudentInstructor = (
  studentId: string,
  instructorId: string,
): DemoUserAccount =>
  mutateDatabase((db) => {
    const student = findOrThrow(
      db.users,
      (item) => item.id === studentId && item.role === USER_ROLES.STUDENT,
      '学员不存在',
    )

    const instructor = findOrThrow(
      db.users,
      (item) => item.id === instructorId && item.role === USER_ROLES.INSTRUCTOR,
      '教练不存在',
    )

    if (
      instructor.instructorStatus === INSTRUCTOR_WORK_STATUS.DISABLED ||
      instructor.instructorStatus === INSTRUCTOR_WORK_STATUS.LEFT
    ) {
      throw new Error('停用或离职教练不可分配')
    }

    student.assignedInstructorId = instructor.id
    student.updatedAt = nowIso()

    return deepCopy(student)
  })

export const setUserLockState = (
  userId: string,
  locked: boolean,
): DemoUserAccount =>
  mutateDatabase((db) => {
    const account = findOrThrow(db.users, (item) => item.id === userId, '用户不存在')
    account.locked = locked
    account.updatedAt = nowIso()
    return deepCopy(account)
  })

export const listLearningCategories = (): LearningCategory[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.categories).sort((left, right) => left.sortOrder - right.sortOrder),
  )

export const saveLearningCategory = (
  payload: SaveCategoryInput,
): LearningCategory =>
  mutateDatabase((db) => {
    if (payload.id) {
      const category = findOrThrow(
        db.categories,
        (item) => item.id === payload.id,
        '分类不存在',
      )

      category.name = payload.name.trim()
      category.parentId = payload.parentId ?? null
      category.sortOrder =
        payload.sortOrder !== undefined ? payload.sortOrder : category.sortOrder

      return deepCopy(category)
    }

    const created: LearningCategory = {
      id: createId('cate'),
      name: payload.name.trim(),
      parentId: payload.parentId ?? null,
      sortOrder: payload.sortOrder ?? db.categories.length + 1,
    }

    db.categories.push(created)
    return deepCopy(created)
  })

export const removeLearningCategory = (categoryId: string): void => {
  mutateDatabase((db) => {
    const hasChildren = db.categories.some((item) => item.parentId === categoryId)
    if (hasChildren) {
      throw new Error('请先删除子分类')
    }

    const hasMaterials = db.materials.some((item) => item.categoryId === categoryId)
    if (hasMaterials) {
      throw new Error('该分类下存在学习资料，无法删除')
    }

    db.categories = db.categories.filter((item) => item.id !== categoryId)
  })
}

export const listLearningMaterialsForPortal = (): LearningMaterial[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.materials.filter((item) => item.status === MATERIAL_STATUS.PUBLISHED)),
  )

export const listLearningMaterialsForAdmin = (): LearningMaterial[] =>
  readOnlyDatabase((db) => deepCopy(db.materials))

export const saveLearningMaterial = (
  payload: SaveMaterialInput,
): LearningMaterial =>
  mutateDatabase((db) => {
    const categoryExists = db.categories.some((item) => item.id === payload.categoryId)
    if (!categoryExists) {
      throw new Error('分类不存在')
    }

    if (payload.id) {
      const material = findOrThrow(
        db.materials,
        (item) => item.id === payload.id,
        '资料不存在',
      )

      material.title = payload.title.trim()
      material.categoryId = payload.categoryId
      material.type = payload.type
      material.content = payload.content.trim()
      material.status = payload.status
      material.updatedAt = nowIso()

      return deepCopy(material)
    }

    const timestamp = nowIso()
    const created: LearningMaterial = {
      id: createId('mat'),
      title: payload.title.trim(),
      categoryId: payload.categoryId,
      type: payload.type,
      content: payload.content.trim(),
      status: payload.status,
      createdAt: timestamp,
      updatedAt: timestamp,
    }

    db.materials.push(created)
    return deepCopy(created)
  })

export const setLearningMaterialStatus = (
  materialId: string,
  status: MaterialStatus,
): LearningMaterial =>
  mutateDatabase((db) => {
    const material = findOrThrow(
      db.materials,
      (item) => item.id === materialId,
      '资料不存在',
    )

    material.status = status
    material.updatedAt = nowIso()

    return deepCopy(material)
  })

export const recordLearningProgress = (
  userId: string,
  materialId: string,
  progressPercent: number,
  durationSec: number,
): LearningProgressRecord =>
  mutateDatabase((db) => {
    findOrThrow(db.users, (item) => item.id === userId, '用户不存在')
    findOrThrow(db.materials, (item) => item.id === materialId, '资料不存在')

    const existing = db.learningRecords.find(
      (item) => item.userId === userId && item.materialId === materialId,
    )

    const percent = ensureRange(progressPercent, 0, 100)
    const normalizedDuration = Math.max(0, durationSec)

    if (existing) {
      existing.progressPercent = Math.max(existing.progressPercent, percent)
      existing.durationSec += normalizedDuration
      existing.completed = existing.progressPercent >= 100
      existing.updatedAt = nowIso()

      return deepCopy(existing)
    }

    const created: LearningProgressRecord = {
      id: createId('learn'),
      userId,
      materialId,
      progressPercent: percent,
      durationSec: normalizedDuration,
      completed: percent >= 100,
      updatedAt: nowIso(),
    }

    db.learningRecords.push(created)
    return deepCopy(created)
  })

export const listLearningProgressByUser = (
  userId: string,
): LearningProgressRecord[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.learningRecords.filter((item) => item.userId === userId)).sort(
      (left, right) => right.updatedAt.localeCompare(left.updatedAt),
    ),
  )

export const listQuestionBankForPortal = (): QuestionBankItem[] =>
  readOnlyDatabase((db) => deepCopy(db.questions.filter((item) => item.enabled)))

export const listQuestionBankForAdmin = (): QuestionBankItem[] =>
  readOnlyDatabase((db) => deepCopy(db.questions))

export const saveQuestionBankItem = (
  payload: SaveQuestionInput,
): QuestionBankItem =>
  mutateDatabase((db) => {
    const categoryExists = db.categories.some((item) => item.id === payload.categoryId)
    if (!categoryExists) {
      throw new Error('题目分类不存在')
    }

    const normalizedAnswers = normalizeAnswers(payload.correctAnswers)

    if (!normalizedAnswers.length) {
      throw new Error('至少需要一个正确答案')
    }

    const hasOutOfRangeAnswer = normalizedAnswers.some(
      (item) => item < 0 || item >= payload.options.length,
    )

    if (hasOutOfRangeAnswer) {
      throw new Error('正确答案索引超出选项范围')
    }

    if (payload.id) {
      const question = findOrThrow(
        db.questions,
        (item) => item.id === payload.id,
        '题目不存在',
      )

      question.categoryId = payload.categoryId
      question.type = payload.type
      question.stem = payload.stem.trim()
      question.options = payload.options.map((item) => item.trim())
      question.correctAnswers = normalizedAnswers
      question.explanation = payload.explanation.trim()
      question.difficulty = payload.difficulty
      question.enabled = payload.enabled
      question.updatedAt = nowIso()

      return deepCopy(question)
    }

    const timestamp = nowIso()
    const created: QuestionBankItem = {
      id: createId('q'),
      categoryId: payload.categoryId,
      type: payload.type,
      stem: payload.stem.trim(),
      options: payload.options.map((item) => item.trim()),
      correctAnswers: normalizedAnswers,
      explanation: payload.explanation.trim(),
      difficulty: payload.difficulty,
      enabled: payload.enabled,
      createdAt: timestamp,
      updatedAt: timestamp,
    }

    db.questions.push(created)
    return deepCopy(created)
  })

export const setQuestionEnabled = (
  questionId: string,
  enabled: boolean,
): QuestionBankItem =>
  mutateDatabase((db) => {
    const question = findOrThrow(
      db.questions,
      (item) => item.id === questionId,
      '题目不存在',
    )

    question.enabled = enabled
    question.updatedAt = nowIso()

    return deepCopy(question)
  })

export const buildPracticeQuestions = (
  userId: string,
  mode: PracticeMode,
  limit: number,
  categoryId?: string,
): QuestionBankItem[] =>
  readOnlyDatabase((db) => {
    const enabledQuestions = db.questions.filter(
      (item) => item.enabled && (!categoryId || categoryId === 'ALL' || item.categoryId === categoryId),
    )
    if (!enabledQuestions.length) {
      return []
    }

    if (mode === PRACTICE_MODE.SEQUENTIAL) {
      return deepCopy(enabledQuestions.slice(0, limit))
    }

    if (mode === PRACTICE_MODE.RANDOM) {
      return deepCopy(shuffle(enabledQuestions).slice(0, limit))
    }

    const wrongQuestionIds = new Set(
      db.practiceRecords
        .filter((item) => item.userId === userId && !item.isCorrect)
        .map((item) => item.questionId),
    )

    const wrongQuestions = enabledQuestions.filter((item) =>
      wrongQuestionIds.has(item.id),
    )

    if (!wrongQuestions.length) {
      return deepCopy(shuffle(enabledQuestions).slice(0, limit))
    }

    return deepCopy(shuffle(wrongQuestions).slice(0, limit))
  })

export const submitPracticeAnswer = (
  userId: string,
  questionId: string,
  selectedAnswers: number[],
  mode: PracticeMode,
): PracticeRecord =>
  mutateDatabase((db) => {
    findOrThrow(db.users, (item) => item.id === userId, '用户不存在')
    const question = findOrThrow(
      db.questions,
      (item) => item.id === questionId,
      '题目不存在',
    )

    const normalized = normalizeAnswers(selectedAnswers)
    const isCorrect = sameAnswers(normalized, question.correctAnswers)

    const created: PracticeRecord = {
      id: createId('practice'),
      userId,
      questionId,
      mode,
      selectedAnswers: normalized,
      isCorrect,
      createdAt: nowIso(),
    }

    db.practiceRecords.push(created)

    return deepCopy(created)
  })

export const listPracticeRecordsByUser = (userId: string): PracticeRecord[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.practiceRecords.filter((item) => item.userId === userId)).sort(
      (left, right) => right.createdAt.localeCompare(left.createdAt),
    ),
  )

export const listWrongQuestionsByUser = (userId: string): QuestionBankItem[] =>
  readOnlyDatabase((db) => {
    const wrongIds = new Set(
      db.practiceRecords
        .filter((item) => item.userId === userId && !item.isCorrect)
        .map((item) => item.questionId),
    )

    return deepCopy(db.questions.filter((item) => wrongIds.has(item.id) && item.enabled))
  })

export const buildMockExamSession = (
  userId: string,
  questionCount = 20,
  durationSec = 20 * 60,
): MockExamBuildResult =>
  mutateDatabase((db) => {
    findOrThrow(db.users, (item) => item.id === userId, '用户不存在')

    const enabledQuestions = db.questions.filter((item) => item.enabled)
    if (!enabledQuestions.length) {
      throw new Error('当前没有可用于考试的题目')
    }

    const selected = shuffle(enabledQuestions).slice(
      0,
      Math.min(questionCount, enabledQuestions.length),
    )

    const session: MockExamSession = {
      id: createId('exam_session'),
      userId,
      questionIds: selected.map((item) => item.id),
      durationSec,
      startedAt: nowIso(),
      submitted: false,
    }

    db.examSessions.push(session)

    return {
      session: deepCopy(session),
      questions: deepCopy(selected),
    }
  })

export const submitMockExam = (
  payload: MockExamSubmission,
): MockExamRecord =>
  mutateDatabase((db) => {
    const session = findOrThrow(
      db.examSessions,
      (item) => item.id === payload.sessionId,
      '考试会话不存在',
    )

    if (session.submitted) {
      throw new Error('该模拟考试已交卷，不可重复提交')
    }

    const nowMs = Date.now()
    const startedMs = new Date(session.startedAt).getTime()
    const elapsed = Math.floor((nowMs - startedMs) / 1000)
    const timeout = Boolean(payload.forceTimeout) || elapsed >= session.durationSec

    const questions = session.questionIds.map((questionId) =>
      findOrThrow(db.questions, (item) => item.id === questionId, '考试题目不存在'),
    )

    let correctCount = 0

    for (const question of questions) {
      const selected = payload.answersByQuestionId[question.id] ?? []
      if (sameAnswers(selected, question.correctAnswers)) {
        correctCount += 1
      }
    }

    const totalCount = questions.length
    const score = Math.round((correctCount / totalCount) * 100)
    const passScore = db.settings.examPassScore

    session.submitted = true

    const record: MockExamRecord = {
      id: createId('exam_record'),
      sessionId: session.id,
      userId: session.userId,
      score,
      passScore,
      passed: score >= passScore,
      correctCount,
      totalCount,
      timeout,
      durationSec: Math.max(0, Math.min(elapsed, session.durationSec)),
      submittedAt: nowIso(),
    }

    db.examRecords.push(record)

    return deepCopy(record)
  })

export const listMockExamRecordsByUser = (userId: string): MockExamRecord[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.examRecords.filter((item) => item.userId === userId)).sort(
      (left, right) => right.submittedAt.localeCompare(left.submittedAt),
    ),
  )

export const getExamPassScore = (): number =>
  readOnlyDatabase((db) => db.settings.examPassScore)

export const setExamPassScore = (score: number): number =>
  mutateDatabase((db) => {
    const normalized = ensureRange(Math.round(score), 1, 100)
    db.settings.examPassScore = normalized
    return normalized
  })

export const listVehiclesForSchedule = (): DrivingVehicle[] =>
  readOnlyDatabase((db) => deepCopy(db.vehicles))

export const listSchedulesForPortal = (): InstructorSchedule[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.schedules).sort((left, right) =>
      left.startTime.localeCompare(right.startTime),
    ),
  )

export const listSchedulesByInstructor = (
  instructorId: string,
): InstructorSchedule[] =>
  readOnlyDatabase((db) =>
    deepCopy(
      db.schedules.filter((item) => item.instructorId === instructorId),
    ).sort((left, right) => left.startTime.localeCompare(right.startTime)),
  )

export const listSchedulesForAdmin = (): InstructorSchedule[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.schedules).sort((left, right) =>
      left.startTime.localeCompare(right.startTime),
    ),
  )

export const createInstructorSchedule = (
  instructorId: string,
  payload: CreateInstructorScheduleInput,
): InstructorSchedule =>
  mutateDatabase((db) => {
    const instructor = findOrThrow(
      db.users,
      (item) => item.id === instructorId && item.role === USER_ROLES.INSTRUCTOR,
      '教练不存在',
    )

    if (instructor.locked) {
      throw new Error('当前账号已被禁用，无法创建排班')
    }

    if (
      instructor.instructorStatus === INSTRUCTOR_WORK_STATUS.DISABLED ||
      instructor.instructorStatus === INSTRUCTOR_WORK_STATUS.LEFT
    ) {
      throw new Error('停用或离职教练不可新增排班')
    }

    const vehicle = findOrThrow(
      db.vehicles,
      (item) => item.id === payload.vehicleId,
      '车辆不存在',
    )

    if (vehicle.status === VEHICLE_STATUS.MAINTENANCE) {
      throw new Error('维修中车辆不可用于排班')
    }

    if (vehicle.status === VEHICLE_STATUS.SCRAPPED) {
      throw new Error('报废车辆不可用于排班')
    }

    if (vehicle.status === VEHICLE_STATUS.DISABLED) {
      throw new Error('停用车辆不可用于排班')
    }

    const startMs = toMillis(payload.startTime)
    const endMs = toMillis(payload.endTime)
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || startMs >= endMs) {
      throw new Error('排班开始与结束时间不合法')
    }

    if (startMs <= Date.now()) {
      throw new Error('仅可创建未来时段排班')
    }

    const maxStudentCount = ensureRange(Math.round(payload.maxStudentCount), 1, 20)
    const hasOverlap = db.schedules.some(
      (item) =>
        item.instructorId === instructorId &&
        item.scheduleStatus !== SCHEDULE_STATUS.CLOSED &&
        isOverlapped(item.startTime, item.endTime, payload.startTime, payload.endTime),
    )
    if (hasOverlap) {
      throw new Error('同一教练存在时间冲突排班')
    }

    const timestamp = nowIso()
    const created: InstructorSchedule = {
      id: createId('schedule'),
      instructorId,
      vehicleId: payload.vehicleId,
      subject: payload.subject.trim() || '科目二',
      startTime: new Date(startMs).toISOString(),
      endTime: new Date(endMs).toISOString(),
      maxStudentCount,
      reservedCount: 0,
      autoConfirm: payload.autoConfirm,
      scheduleStatus: SCHEDULE_STATUS.AVAILABLE,
      createdAt: timestamp,
      updatedAt: timestamp,
    }

    db.schedules.push(created)
    return deepCopy(created)
  })

export const setScheduleFreezeState = (
  scheduleId: string,
  frozen: boolean,
  reason?: string,
): InstructorSchedule =>
  mutateDatabase((db) => {
    const schedule = getScheduleOrThrow(db, scheduleId)
    const linkedVehicle = findOrThrow(
      db.vehicles,
      (item) => item.id === schedule.vehicleId,
      '排班关联车辆不存在',
    )

    if (frozen) {
      schedule.scheduleStatus = SCHEDULE_STATUS.FROZEN
      schedule.freezeReason = reason?.trim() || '管理员冻结'
      schedule.updatedAt = nowIso()
      return deepCopy(schedule)
    }

    if (linkedVehicle.status === VEHICLE_STATUS.MAINTENANCE) {
      throw new Error('车辆仍在维修中，不允许解冻排班')
    }

    schedule.freezeReason = undefined
    schedule.scheduleStatus = SCHEDULE_STATUS.AVAILABLE
    refreshScheduleReservedAndStatus(db, schedule)
    schedule.updatedAt = nowIso()
    return deepCopy(schedule)
  })

export const setVehicleMaintenanceState = (
  vehicleId: string,
  maintenance: boolean,
): DrivingVehicle =>
  mutateDatabase((db) => {
    const vehicle = findOrThrow(
      db.vehicles,
      (item) => item.id === vehicleId,
      '车辆不存在',
    )

    if (vehicle.status === VEHICLE_STATUS.SCRAPPED) {
      throw new Error('报废车辆状态不可切换为维修/正常')
    }

    vehicle.status = maintenance ? VEHICLE_STATUS.MAINTENANCE : VEHICLE_STATUS.NORMAL
    vehicle.updatedAt = nowIso()

    for (const schedule of db.schedules) {
      if (schedule.vehicleId !== vehicleId) {
        continue
      }

      if (schedule.scheduleStatus === SCHEDULE_STATUS.CLOSED) {
        continue
      }

      if (maintenance) {
        schedule.scheduleStatus = SCHEDULE_STATUS.FROZEN
        schedule.freezeReason = '车辆维修联动冻结'
        schedule.updatedAt = nowIso()
        continue
      }

      if (schedule.freezeReason === '车辆维修联动冻结') {
        schedule.freezeReason = undefined
        schedule.scheduleStatus = SCHEDULE_STATUS.AVAILABLE
        refreshScheduleReservedAndStatus(db, schedule)
        schedule.updatedAt = nowIso()
      }
    }

    return deepCopy(vehicle)
  })

export const createTrainingAppointment = (
  studentId: string,
  payload: CreateTrainingAppointmentInput,
): TrainingAppointment =>
  mutateDatabase((db) => {
    assertStudentCanBook(db, studentId)

    const schedule = getScheduleOrThrow(db, payload.scheduleId)
    assertScheduleCanBook(schedule)

    if (toMillis(schedule.startTime) <= Date.now()) {
      throw new Error('仅可预约未来排班')
    }

    if (schedule.reservedCount >= schedule.maxStudentCount) {
      schedule.scheduleStatus = SCHEDULE_STATUS.FULL
      throw new Error('当前排班人数已满')
    }

    const duplicated = db.appointments.some(
      (item) =>
        item.studentId === studentId &&
        item.scheduleId === schedule.id &&
        appointmentConsumesQuota(item.status),
    )
    if (duplicated) {
      throw new Error('该排班已存在有效预约记录')
    }

    const hasConflict = db.appointments.some((item) => {
      if (item.studentId !== studentId || !appointmentConsumesQuota(item.status)) {
        return false
      }

      const bookedSchedule = db.schedules.find((candidate) => candidate.id === item.scheduleId)
      if (!bookedSchedule) {
        return false
      }

      return isOverlapped(
        schedule.startTime,
        schedule.endTime,
        bookedSchedule.startTime,
        bookedSchedule.endTime,
      )
    })
    if (hasConflict) {
      throw new Error('同一时间段仅允许一个有效预约')
    }

    const timestamp = nowIso()
    const created: TrainingAppointment = {
      id: createId('appoint'),
      scheduleId: schedule.id,
      studentId,
      instructorId: schedule.instructorId,
      status: schedule.autoConfirm
        ? APPOINTMENT_STATUS.BOOKED
        : APPOINTMENT_STATUS.PENDING_CONFIRM,
      createdAt: timestamp,
      updatedAt: timestamp,
    }

    db.appointments.push(created)
    refreshScheduleReservedAndStatus(db, schedule)
    schedule.updatedAt = nowIso()

    return deepCopy(created)
  })

export const listAppointmentsByStudent = (
  studentId: string,
): TrainingAppointment[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.appointments.filter((item) => item.studentId === studentId)).sort(
      (left, right) => right.createdAt.localeCompare(left.createdAt),
    ),
  )

export const listAppointmentsByInstructor = (
  instructorId: string,
): TrainingAppointment[] =>
  readOnlyDatabase((db) =>
    deepCopy(
      db.appointments.filter((item) => item.instructorId === instructorId),
    ).sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
  )

export const listAppointmentsForAdmin = (): TrainingAppointment[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.appointments).sort((left, right) =>
      right.createdAt.localeCompare(left.createdAt),
    ),
  )

export const reviewTrainingAppointment = (
  instructorId: string,
  appointmentId: string,
  approved: boolean,
  rejectReason?: string,
): TrainingAppointment =>
  mutateDatabase((db) => {
    const appointment = getAppointmentOrThrow(db, appointmentId)
    if (appointment.instructorId !== instructorId) {
      throw new Error('仅排班所属教练可审核预约')
    }

    if (appointment.status !== APPOINTMENT_STATUS.PENDING_CONFIRM) {
      throw new Error('仅待确认预约允许审核')
    }

    if (approved) {
      appointment.status = APPOINTMENT_STATUS.BOOKED
      appointment.rejectReason = undefined
    } else {
      appointment.status = APPOINTMENT_STATUS.REJECTED
      appointment.rejectReason = rejectReason?.trim() || '教练拒绝预约'
    }

    appointment.updatedAt = nowIso()

    const schedule = getScheduleOrThrow(db, appointment.scheduleId)
    refreshScheduleReservedAndStatus(db, schedule)
    schedule.updatedAt = nowIso()

    return deepCopy(appointment)
  })

export const cancelTrainingAppointment = (
  actorId: string,
  actorRole: UserRole,
  appointmentId: string,
  cancelReason: string,
): TrainingAppointment =>
  mutateDatabase((db) => {
    const appointment = getAppointmentOrThrow(db, appointmentId)
    const schedule = getScheduleOrThrow(db, appointment.scheduleId)

    if (!appointmentConsumesQuota(appointment.status)) {
      throw new Error('当前预约状态不可取消')
    }

    if (actorRole === USER_ROLES.STUDENT && appointment.studentId !== actorId) {
      throw new Error('仅可取消自己的预约')
    }

    if (actorRole === USER_ROLES.INSTRUCTOR && appointment.instructorId !== actorId) {
      throw new Error('仅可取消自己名下预约')
    }

    if (actorRole === USER_ROLES.STUDENT) {
      const cancelDeadlineMs = toMillis(schedule.startTime) - 4 * 60 * 60 * 1000
      if (Date.now() >= cancelDeadlineMs) {
        throw new Error('开始前 4 小时内不允许学员自行取消，请联系管理员处理')
      }
    }

    appointment.status = APPOINTMENT_STATUS.CANCELED
    appointment.cancelReason = cancelReason.trim() || '用户主动取消'
    appointment.cancelByRole = actorRole
    appointment.updatedAt = nowIso()

    refreshScheduleReservedAndStatus(db, schedule)
    schedule.updatedAt = nowIso()

    return deepCopy(appointment)
  })

export const processAppointmentTimeoutCancels = (
  timeoutHours = 4,
): TrainingAppointment[] =>
  mutateDatabase((db) => {
    const thresholdMs = Math.max(1, timeoutHours) * 60 * 60 * 1000
    const canceled: TrainingAppointment[] = []

    for (const appointment of db.appointments) {
      if (appointment.status !== APPOINTMENT_STATUS.PENDING_CONFIRM) {
        continue
      }

      const schedule = db.schedules.find((item) => item.id === appointment.scheduleId)
      if (!schedule) {
        continue
      }

      const distanceToStart = toMillis(schedule.startTime) - Date.now()
      if (distanceToStart > thresholdMs) {
        continue
      }

      appointment.status = APPOINTMENT_STATUS.CANCELED
      appointment.cancelByRole = USER_ROLES.ADMIN
      appointment.cancelReason = '超时未确认，管理员处理取消'
      appointment.updatedAt = nowIso()
      refreshScheduleReservedAndStatus(db, schedule)
      schedule.updatedAt = nowIso()
      canceled.push(deepCopy(appointment))
    }

    return canceled
  })

export const submitTrainingSessionRecord = (
  instructorId: string,
  payload: SubmitTrainingRecordInput,
): TrainingSessionRecord =>
  mutateDatabase((db) => {
    const appointment = getAppointmentOrThrow(db, payload.appointmentId)
    const schedule = getScheduleOrThrow(db, appointment.scheduleId)

    if (appointment.instructorId !== instructorId) {
      throw new Error('仅该预约所属教练可提交训练记录')
    }

    if (appointment.status !== APPOINTMENT_STATUS.BOOKED) {
      throw new Error('仅已预约状态可提交训练记录')
    }

    if (getTrainingRecordByAppointment(db, appointment.id)) {
      throw new Error('单预约仅允许一条训练记录')
    }

    const createdAt = nowIso()
    const created: TrainingSessionRecord = {
      id: createId('record'),
      appointmentId: appointment.id,
      scheduleId: appointment.scheduleId,
      studentId: appointment.studentId,
      instructorId: appointment.instructorId,
      subject: schedule.subject,
      performanceSummary: payload.performanceSummary.trim() || '未填写',
      deductionItems: payload.deductionItems.trim() || '无',
      masteryLevel: ensureRange(Math.round(payload.masteryLevel), 0, 100),
      addedHours: normalizeHours(payload.addedHours),
      createdAt,
      updatedAt: createdAt,
    }

    db.trainingRecords.push(created)

    appointment.status = APPOINTMENT_STATUS.COMPLETED
    appointment.updatedAt = nowIso()
    refreshScheduleReservedAndStatus(db, schedule)
    schedule.updatedAt = nowIso()

    return deepCopy(created)
  })

export const correctTrainingSessionRecord = (
  adminId: string,
  recordId: string,
  payload: CorrectTrainingRecordInput,
): TrainingSessionRecord =>
  mutateDatabase((db) => {
    findOrThrow(
      db.users,
      (item) => item.id === adminId && item.role === USER_ROLES.ADMIN,
      '仅管理员可纠错训练记录',
    )

    const record = findOrThrow(
      db.trainingRecords,
      (item) => item.id === recordId,
      '训练记录不存在',
    )

    if (payload.performanceSummary !== undefined) {
      record.performanceSummary = payload.performanceSummary.trim() || '未填写'
    }

    if (payload.deductionItems !== undefined) {
      record.deductionItems = payload.deductionItems.trim() || '无'
    }

    if (payload.masteryLevel !== undefined) {
      record.masteryLevel = ensureRange(Math.round(payload.masteryLevel), 0, 100)
    }

    if (payload.addedHours !== undefined) {
      record.addedHours = normalizeHours(payload.addedHours)
    }

    record.correctedByAdminId = adminId
    record.correctionNote = payload.correctionNote?.trim() || '管理员纠错'
    record.correctedAt = nowIso()
    record.updatedAt = nowIso()

    return deepCopy(record)
  })

export const listTrainingSessionRecordsByInstructor = (
  instructorId: string,
): TrainingSessionRecord[] =>
  readOnlyDatabase((db) =>
    deepCopy(
      db.trainingRecords.filter((item) => item.instructorId === instructorId),
    ).sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
  )

export const listTrainingSessionRecordsByStudent = (
  studentId: string,
): TrainingSessionRecord[] =>
  readOnlyDatabase((db) =>
    deepCopy(
      db.trainingRecords.filter((item) => item.studentId === studentId),
    ).sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
  )

export const listTrainingSessionRecordsForAdmin = (): TrainingSessionRecord[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.trainingRecords).sort((left, right) =>
      right.createdAt.localeCompare(left.createdAt),
    ),
  )

export const getStudentTrainingProgress = (
  studentId: string,
): StudentTrainingProgress =>
  readOnlyDatabase((db) => {
    const records = db.trainingRecords
      .filter((item) => item.studentId === studentId)
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
    return buildStudentTrainingProgress(studentId, records)
  })

export const submitTrainingEvaluation = (
  studentId: string,
  payload: SubmitTrainingEvaluationInput,
): TrainingEvaluation =>
  mutateDatabase((db) => {
    const appointment = getAppointmentOrThrow(db, payload.appointmentId)

    if (appointment.studentId !== studentId) {
      throw new Error('仅可评价自己的练车预约')
    }

    if (appointment.status !== APPOINTMENT_STATUS.COMPLETED) {
      throw new Error('仅已完成预约可提交评价')
    }

    if (!getTrainingRecordByAppointment(db, appointment.id)) {
      throw new Error('预约尚无训练记录，暂不可评价')
    }

    if (getTrainingEvaluationByAppointment(db, appointment.id)) {
      throw new Error('该预约已评价，请勿重复提交')
    }

    const teachingScore = normalizeScore(payload.teachingScore)
    const vehicleScore = normalizeScore(payload.vehicleScore)
    const serviceScore = normalizeScore(payload.serviceScore)
    const averageScore = Number(
      ((teachingScore + vehicleScore + serviceScore) / 3).toFixed(1),
    )

    const createdAt = nowIso()
    const created: TrainingEvaluation = {
      id: createId('eval'),
      appointmentId: appointment.id,
      studentId: appointment.studentId,
      instructorId: appointment.instructorId,
      teachingScore,
      vehicleScore,
      serviceScore,
      averageScore,
      comment: payload.comment.trim(),
      abnormal: false,
      createdAt,
      updatedAt: createdAt,
    }

    db.trainingEvaluations.push(created)

    return deepCopy(created)
  })

export const listTrainingEvaluationsByInstructor = (
  instructorId: string,
): TrainingEvaluation[] =>
  readOnlyDatabase((db) =>
    deepCopy(
      db.trainingEvaluations.filter((item) => item.instructorId === instructorId),
    ).sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
  )

export const listTrainingEvaluationsByStudent = (
  studentId: string,
): TrainingEvaluation[] =>
  readOnlyDatabase((db) =>
    deepCopy(
      db.trainingEvaluations.filter((item) => item.studentId === studentId),
    ).sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
  )

export const listTrainingEvaluationsForAdmin = (): TrainingEvaluation[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.trainingEvaluations).sort((left, right) =>
      right.createdAt.localeCompare(left.createdAt),
    ),
  )

export const setTrainingEvaluationAbnormalFlag = (
  adminId: string,
  evaluationId: string,
  abnormal: boolean,
  handleNote?: string,
): TrainingEvaluation =>
  mutateDatabase((db) => {
    findOrThrow(
      db.users,
      (item) => item.id === adminId && item.role === USER_ROLES.ADMIN,
      '仅管理员可处理评价异常',
    )

    const evaluation = findOrThrow(
      db.trainingEvaluations,
      (item) => item.id === evaluationId,
      '评价不存在',
    )

    evaluation.abnormal = abnormal
    evaluation.handledByAdminId = adminId
    evaluation.handleNote = handleNote?.trim() || (abnormal ? '标记异常评价' : '异常处理完成')
    evaluation.handledAt = nowIso()
    evaluation.updatedAt = nowIso()

    return deepCopy(evaluation)
  })

export const getInstructorEvaluationStats = (
  instructorId: string,
): InstructorEvaluationStats =>
  readOnlyDatabase((db) => {
    const list = db.trainingEvaluations.filter((item) => item.instructorId === instructorId)
    if (!list.length) {
      return {
        instructorId,
        averageScore: 0,
        averageTeaching: 0,
        averageVehicle: 0,
        averageService: 0,
        totalCount: 0,
        trend: [],
      }
    }

    const totalCount = list.length
    const averageTeaching = Number(
      (list.reduce((sum, item) => sum + item.teachingScore, 0) / totalCount).toFixed(1),
    )
    const averageVehicle = Number(
      (list.reduce((sum, item) => sum + item.vehicleScore, 0) / totalCount).toFixed(1),
    )
    const averageService = Number(
      (list.reduce((sum, item) => sum + item.serviceScore, 0) / totalCount).toFixed(1),
    )
    const averageScore = Number(
      (list.reduce((sum, item) => sum + item.averageScore, 0) / totalCount).toFixed(1),
    )

    const monthBucket = new Map<string, number[]>()
    for (const item of list) {
      const month = item.createdAt.slice(0, 7)
      const exists = monthBucket.get(month) ?? []
      exists.push(item.averageScore)
      monthBucket.set(month, exists)
    }

    const trend = [...monthBucket.entries()]
      .map(([month, scores]) => ({
        month,
        averageScore: Number(
          (scores.reduce((sum, value) => sum + value, 0) / scores.length).toFixed(1),
        ),
        count: scores.length,
      }))
      .sort((left, right) => left.month.localeCompare(right.month))

    return {
      instructorId,
      averageScore,
      averageTeaching,
      averageVehicle,
      averageService,
      totalCount,
      trend,
    }
  })

export const listVehiclesForAdmin = (): DrivingVehicle[] =>
  readOnlyDatabase((db) => deepCopy(db.vehicles))

export const saveVehicleArchive = (
  adminId: string,
  payload: SaveVehicleInput,
): DrivingVehicle =>
  mutateDatabase((db) => {
    assertAdminUser(db, adminId, '仅管理员可维护车辆档案')
    const timestamp = nowIso()
    const normalizedPlate = payload.plateNo.trim()
    const duplicated = db.vehicles.find(
      (item) => item.id !== payload.id && item.plateNo === normalizedPlate,
    )
    if (duplicated) {
      throw new Error('车牌号已存在')
    }

    if (payload.id) {
      const vehicle = findOrThrow(
        db.vehicles,
        (item) => item.id === payload.id,
        '车辆不存在',
      )
      const previousStatus = vehicle.status
      vehicle.plateNo = normalizedPlate
      vehicle.model = payload.model.trim()
      vehicle.status = payload.status
      vehicle.updatedAt = timestamp

      if (
        previousStatus !== VEHICLE_STATUS.MAINTENANCE &&
        vehicle.status === VEHICLE_STATUS.MAINTENANCE
      ) {
        for (const schedule of db.schedules) {
          if (schedule.vehicleId !== vehicle.id || schedule.scheduleStatus === SCHEDULE_STATUS.CLOSED) {
            continue
          }
          schedule.scheduleStatus = SCHEDULE_STATUS.FROZEN
          schedule.freezeReason = '车辆维修联动冻结'
          schedule.updatedAt = nowIso()
        }
      } else if (
        previousStatus === VEHICLE_STATUS.MAINTENANCE &&
        vehicle.status === VEHICLE_STATUS.NORMAL
      ) {
        for (const schedule of db.schedules) {
          if (schedule.vehicleId !== vehicle.id) {
            continue
          }
          if (schedule.freezeReason === '车辆维修联动冻结') {
            schedule.freezeReason = undefined
            schedule.scheduleStatus = SCHEDULE_STATUS.AVAILABLE
            refreshScheduleReservedAndStatus(db, schedule)
            schedule.updatedAt = nowIso()
          }
        }
      }

      return deepCopy(vehicle)
    }

    const created: DrivingVehicle = {
      id: createId('vehicle'),
      plateNo: normalizedPlate,
      model: payload.model.trim(),
      status: payload.status,
      createdAt: timestamp,
      updatedAt: timestamp,
    }
    db.vehicles.push(created)
    return deepCopy(created)
  })

export const listInstructorVehicleBindings = (): InstructorVehicleBinding[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.instructorVehicleBindings).sort((left, right) =>
      right.updatedAt.localeCompare(left.updatedAt),
    ),
  )

export const saveInstructorVehicleBinding = (
  adminId: string,
  payload: SaveInstructorVehicleBindingInput,
): InstructorVehicleBinding =>
  mutateDatabase((db) => {
    assertAdminUser(db, adminId, '仅管理员可维护人车绑定')
    const instructor = findOrThrow(
      db.users,
      (item) => item.id === payload.instructorId && item.role === USER_ROLES.INSTRUCTOR,
      '教练不存在',
    )

    if (instructor.instructorStatus === INSTRUCTOR_WORK_STATUS.LEFT) {
      throw new Error('离职教练不可绑定车辆')
    }

    const vehicle = findOrThrow(
      db.vehicles,
      (item) => item.id === payload.vehicleId,
      '车辆不存在',
    )

    if (vehicle.status === VEHICLE_STATUS.SCRAPPED) {
      throw new Error('报废车辆不可绑定教练')
    }

    const range = normalizeDateRange(payload.validFrom, payload.validTo)
    const timestamp = nowIso()

    if (payload.isPrimary) {
      for (const item of db.instructorVehicleBindings) {
        if (item.instructorId !== payload.instructorId || item.id === payload.id) {
          continue
        }

        const overlap = isOverlapped(
          item.validFrom,
          item.validTo,
          range.validFrom,
          range.validTo,
        )
        if (item.isPrimary && overlap) {
          throw new Error('同一时间段仅允许一辆主车辆')
        }
      }
    }

    if (payload.id) {
      const binding = findOrThrow(
        db.instructorVehicleBindings,
        (item) => item.id === payload.id,
        '绑定记录不存在',
      )
      binding.instructorId = payload.instructorId
      binding.vehicleId = payload.vehicleId
      binding.isPrimary = payload.isPrimary
      binding.validFrom = range.validFrom
      binding.validTo = range.validTo
      binding.updatedAt = timestamp
      return deepCopy(binding)
    }

    const created: InstructorVehicleBinding = {
      id: createId('bind'),
      instructorId: payload.instructorId,
      vehicleId: payload.vehicleId,
      isPrimary: payload.isPrimary,
      validFrom: range.validFrom,
      validTo: range.validTo,
      createdAt: timestamp,
      updatedAt: timestamp,
    }
    db.instructorVehicleBindings.push(created)
    return deepCopy(created)
  })

export const listMaintenanceOrders = (): VehicleMaintenanceOrder[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.maintenanceOrders).sort((left, right) =>
      right.createdAt.localeCompare(left.createdAt),
    ),
  )

export const createMaintenanceOrder = (
  adminId: string,
  payload: SaveMaintenanceOrderInput,
): VehicleMaintenanceOrder =>
  mutateDatabase((db) => {
    assertAdminUser(db, adminId, '仅管理员可创建维修工单')
    const vehicle = findOrThrow(
      db.vehicles,
      (item) => item.id === payload.vehicleId,
      '车辆不存在',
    )
    const timestamp = nowIso()
    const created: VehicleMaintenanceOrder = {
      id: createId('maint'),
      vehicleId: payload.vehicleId,
      title: payload.title.trim(),
      description: payload.description.trim(),
      status: MAINTENANCE_ORDER_STATUS.REPORTED,
      cost: 0,
      reportedAt: timestamp,
      createdAt: timestamp,
      updatedAt: timestamp,
    }
    db.maintenanceOrders.push(created)

    vehicle.status = VEHICLE_STATUS.MAINTENANCE
    vehicle.updatedAt = timestamp
    for (const schedule of db.schedules) {
      if (schedule.vehicleId !== vehicle.id || schedule.scheduleStatus === SCHEDULE_STATUS.CLOSED) {
        continue
      }
      schedule.scheduleStatus = SCHEDULE_STATUS.FROZEN
      schedule.freezeReason = '车辆维修联动冻结'
      schedule.updatedAt = timestamp
    }

    return deepCopy(created)
  })

export const startMaintenanceOrder = (
  adminId: string,
  orderId: string,
): VehicleMaintenanceOrder =>
  mutateDatabase((db) => {
    assertAdminUser(db, adminId, '仅管理员可开工维修工单')
    const order = findOrThrow(
      db.maintenanceOrders,
      (item) => item.id === orderId,
      '维修工单不存在',
    )
    if (order.status !== MAINTENANCE_ORDER_STATUS.REPORTED) {
      throw new Error('仅待开工工单可开工')
    }
    order.status = MAINTENANCE_ORDER_STATUS.IN_PROGRESS
    order.startedAt = nowIso()
    order.updatedAt = nowIso()
    return deepCopy(order)
  })

export const completeMaintenanceOrder = (
  adminId: string,
  orderId: string,
  payload: CompleteMaintenanceOrderInput,
): VehicleMaintenanceOrder =>
  mutateDatabase((db) => {
    assertAdminUser(db, adminId, '仅管理员可完工维修工单')
    const order = findOrThrow(
      db.maintenanceOrders,
      (item) => item.id === orderId,
      '维修工单不存在',
    )
    if (order.status === MAINTENANCE_ORDER_STATUS.DONE) {
      throw new Error('工单已完工')
    }

    order.status = MAINTENANCE_ORDER_STATUS.DONE
    order.cost = Math.max(0, Number(payload.cost) || 0)
    order.completedAt = nowIso()
    order.updatedAt = nowIso()

    const vehicle = findOrThrow(
      db.vehicles,
      (item) => item.id === order.vehicleId,
      '车辆不存在',
    )
    if (vehicle.status !== VEHICLE_STATUS.SCRAPPED && vehicle.status !== VEHICLE_STATUS.DISABLED) {
      vehicle.status = VEHICLE_STATUS.NORMAL
      vehicle.updatedAt = nowIso()
      for (const schedule of db.schedules) {
        if (schedule.vehicleId !== vehicle.id) {
          continue
        }
        if (schedule.freezeReason === '车辆维修联动冻结') {
          schedule.freezeReason = undefined
          schedule.scheduleStatus = SCHEDULE_STATUS.AVAILABLE
          refreshScheduleReservedAndStatus(db, schedule)
          schedule.updatedAt = nowIso()
        }
      }
    }
    return deepCopy(order)
  })

export const listNoticesForAdmin = (): SystemNotice[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.notices).sort((left, right) => right.updatedAt.localeCompare(left.updatedAt)),
  )

export const saveNoticeDraft = (
  adminId: string,
  payload: SaveNoticeInput,
): SystemNotice =>
  mutateDatabase((db) => {
    findOrThrow(
      db.users,
      (item) => item.id === adminId && item.role === USER_ROLES.ADMIN,
      '仅管理员可维护公告',
    )

    const roleSet = toRoleSet(payload.targetRoles)
    if (!roleSet.size) {
      throw new Error('请至少选择一个公告目标角色')
    }

    if (payload.id) {
      const notice = findOrThrow(db.notices, (item) => item.id === payload.id, '公告不存在')
      notice.title = payload.title.trim()
      notice.content = payload.content.trim()
      notice.targetRoles = [...roleSet]
      if (notice.status !== NOTICE_STATUS.PUBLISHED) {
        notice.status = NOTICE_STATUS.DRAFT
      }
      notice.updatedAt = nowIso()
      return deepCopy(notice)
    }

    const timestamp = nowIso()
    const created: SystemNotice = {
      id: createId('notice'),
      title: payload.title.trim(),
      content: payload.content.trim(),
      targetRoles: [...roleSet],
      status: NOTICE_STATUS.DRAFT,
      createdBy: adminId,
      createdAt: timestamp,
      updatedAt: timestamp,
    }
    db.notices.push(created)
    return deepCopy(created)
  })

export const publishNotice = (adminId: string, noticeId: string): SystemNotice =>
  mutateDatabase((db) => {
    findOrThrow(
      db.users,
      (item) => item.id === adminId && item.role === USER_ROLES.ADMIN,
      '仅管理员可发布公告',
    )
    const notice = findOrThrow(db.notices, (item) => item.id === noticeId, '公告不存在')

    notice.status = NOTICE_STATUS.PUBLISHED
    notice.publishedAt = nowIso()
    notice.revokedAt = undefined
    notice.updatedAt = nowIso()

    const roleSet = new Set(notice.targetRoles)
    for (const user of db.users) {
      if (!roleSet.has(user.role)) {
        continue
      }
      const message: UserMessage = {
        id: createId('msg'),
        userId: user.id,
        type: MESSAGE_TYPE.SYSTEM,
        title: buildMessageTitleByNotice(notice.title),
        content: notice.content,
        noticeId: notice.id,
        read: false,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      }
      db.messages.push(message)
    }

    return deepCopy(notice)
  })

export const revokeNotice = (adminId: string, noticeId: string): SystemNotice =>
  mutateDatabase((db) => {
    findOrThrow(
      db.users,
      (item) => item.id === adminId && item.role === USER_ROLES.ADMIN,
      '仅管理员可撤回公告',
    )
    const notice = findOrThrow(db.notices, (item) => item.id === noticeId, '公告不存在')
    notice.status = NOTICE_STATUS.REVOKED
    notice.revokedAt = nowIso()
    notice.updatedAt = nowIso()
    return deepCopy(notice)
  })

export const listPublishedNoticesForRole = (role: UserRole): SystemNotice[] =>
  readOnlyDatabase((db) =>
    deepCopy(
      db.notices.filter(
        (item) => item.status === NOTICE_STATUS.PUBLISHED && item.targetRoles.includes(role),
      ),
    ).sort((left, right) => right.publishedAt?.localeCompare(left.publishedAt ?? '') ?? 0),
  )

export const listMessagesByUser = (userId: string): UserMessage[] =>
  readOnlyDatabase((db) =>
    deepCopy(db.messages.filter((item) => item.userId === userId)).sort((left, right) =>
      right.createdAt.localeCompare(left.createdAt),
    ),
  )

export const getUnreadMessageCount = (userId: string): number =>
  readOnlyDatabase(
    (db) => db.messages.filter((item) => item.userId === userId && !item.read).length,
  )

export const markMessageRead = (userId: string, messageId: string): UserMessage =>
  mutateDatabase((db) => {
    const message = findOrThrow(
      db.messages,
      (item) => item.id === messageId && item.userId === userId,
      '消息不存在',
    )
    message.read = true
    message.readTime = nowIso()
    message.updatedAt = nowIso()
    return deepCopy(message)
  })

export const markAllMessagesRead = (userId: string): number =>
  mutateDatabase((db) => {
    let count = 0
    for (const message of db.messages) {
      if (message.userId !== userId || message.read) {
        continue
      }
      message.read = true
      message.readTime = nowIso()
      message.updatedAt = nowIso()
      count += 1
    }
    return count
  })

export const sendSystemMessageByRole = (
  adminId: string,
  role: UserRole,
  title: string,
  content: string,
): number =>
  mutateDatabase((db) => {
    findOrThrow(
      db.users,
      (item) => item.id === adminId && item.role === USER_ROLES.ADMIN,
      '仅管理员可发送系统消息',
    )
    let count = 0
    for (const user of db.users) {
      if (user.role !== role) {
        continue
      }
      db.messages.push({
        id: createId('msg'),
        userId: user.id,
        type: MESSAGE_TYPE.SYSTEM,
        title: title.trim(),
        content: content.trim(),
        read: false,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      })
      count += 1
    }
    return count
  })

export const listNoticeMessageStats = (): NoticeMessageStat[] =>
  readOnlyDatabase((db) => {
    const stats: NoticeMessageStat[] = []
    for (const notice of db.notices) {
      const related = db.messages.filter((item) => item.noticeId === notice.id)
      const readCount = related.filter((item) => item.read).length
      stats.push({
        noticeId: notice.id,
        total: related.length,
        read: readCount,
        unread: related.length - readCount,
      })
    }
    return stats
  })

export const getAdminDashboardSnapshot = (): AdminDashboardSnapshot =>
  readOnlyDatabase((db) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const enrollmentTrend: EnrollmentTrendItem[] = []
    for (let index = 6; index >= 0; index -= 1) {
      const day = new Date(today)
      day.setDate(today.getDate() - index)
      const key = day.toISOString().slice(0, 10)
      const count = db.users.filter(
        (item) => item.role === USER_ROLES.STUDENT && item.createdAt.slice(0, 10) === key,
      ).length
      enrollmentTrend.push({ date: key, count })
    }

    const totalExam = db.examRecords.length
    const passedExam = db.examRecords.filter((item) => item.passed).length
    const examPassRate = totalExam ? Number(((passedExam / totalExam) * 100).toFixed(1)) : 0

    const instructorHeatMap = new Map<string, number>()
    for (const appointment of db.appointments) {
      if (
        appointment.status !== APPOINTMENT_STATUS.BOOKED &&
        appointment.status !== APPOINTMENT_STATUS.COMPLETED
      ) {
        continue
      }
      instructorHeatMap.set(
        appointment.instructorId,
        (instructorHeatMap.get(appointment.instructorId) ?? 0) + 1,
      )
    }

    const instructorHeat: InstructorHeatItem[] = [...instructorHeatMap.entries()]
      .map(([instructorId, appointmentCount]) => {
        const instructor = db.users.find((item) => item.id === instructorId)
        return {
          instructorId,
          instructorName: instructor?.name ?? instructorId,
          appointmentCount,
        }
      })
      .sort((left, right) => right.appointmentCount - left.appointmentCount)

    const vehicleUsageHourMap = new Map<string, number>()
    for (const appointment of db.appointments) {
      if (
        appointment.status !== APPOINTMENT_STATUS.BOOKED &&
        appointment.status !== APPOINTMENT_STATUS.COMPLETED
      ) {
        continue
      }
      const schedule = db.schedules.find((item) => item.id === appointment.scheduleId)
      if (!schedule) {
        continue
      }
      const hour = new Date(schedule.startTime).getHours().toString().padStart(2, '0')
      vehicleUsageHourMap.set(hour, (vehicleUsageHourMap.get(hour) ?? 0) + 1)
    }

    const vehicleUsageByHour: VehicleUsageItem[] = [...vehicleUsageHourMap.entries()]
      .map(([hour, count]) => ({ hour: `${hour}:00`, count }))
      .sort((left, right) => left.hour.localeCompare(right.hour))

    return {
      enrollmentTrend,
      examPassRate,
      subjectPassRates: [],
      instructorHeat,
      vehicleUsageByHour,
    }
  })

export const runStabilityChecks = (): StabilityCheckReport =>
  readOnlyDatabase((db) => {
    const items: StabilityCheckItem[] = []

    const reservedMismatched = db.schedules.filter((schedule) => {
      const actualReserved = db.appointments.filter(
        (appointment) =>
          appointment.scheduleId === schedule.id &&
          appointmentConsumesQuota(appointment.status),
      ).length
      return schedule.reservedCount !== actualReserved
    })
    items.push({
      id: 'schedule_reserved_consistency',
      title: '排班余量一致性',
      severity: STABILITY_CHECK_SEVERITY.ERROR,
      passed: reservedMismatched.length === 0,
      detail:
        reservedMismatched.length === 0
          ? '所有排班 reserved_count 与有效预约数量一致'
          : `发现 ${reservedMismatched.length} 条排班计数不一致`,
    })

    const completedWithMultiRecords = db.appointments.filter((appointment) => {
      if (appointment.status !== APPOINTMENT_STATUS.COMPLETED) {
        return false
      }
      const count = db.trainingRecords.filter(
        (record) => record.appointmentId === appointment.id,
      ).length
      return count > 1
    })
    items.push({
      id: 'single_record_per_completed_appointment',
      title: '单预约单训练记录约束',
      severity: STABILITY_CHECK_SEVERITY.ERROR,
      passed: completedWithMultiRecords.length === 0,
      detail:
        completedWithMultiRecords.length === 0
          ? '已完成预约均未出现多条训练记录'
          : `发现 ${completedWithMultiRecords.length} 条预约存在多记录`,
    })

    const invalidEvaluations = db.trainingEvaluations.filter((evaluation) => {
      const appointment = db.appointments.find(
        (item) => item.id === evaluation.appointmentId,
      )
      if (!appointment) {
        return true
      }
      return appointment.status !== APPOINTMENT_STATUS.COMPLETED
    })
    items.push({
      id: 'evaluation_completed_guard',
      title: '评价状态机约束',
      severity: STABILITY_CHECK_SEVERITY.ERROR,
      passed: invalidEvaluations.length === 0,
      detail:
        invalidEvaluations.length === 0
          ? '评价均对应已完成预约'
          : `发现 ${invalidEvaluations.length} 条评价状态异常`,
    })

    const maintenanceUnfrozenSchedules = db.schedules.filter((schedule) => {
      const vehicle = db.vehicles.find((item) => item.id === schedule.vehicleId)
      if (!vehicle || vehicle.status !== VEHICLE_STATUS.MAINTENANCE) {
        return false
      }
      return (
        schedule.scheduleStatus !== SCHEDULE_STATUS.FROZEN &&
        schedule.scheduleStatus !== SCHEDULE_STATUS.CLOSED
      )
    })
    items.push({
      id: 'maintenance_freeze_link',
      title: '车辆维修与排班冻结联动',
      severity: STABILITY_CHECK_SEVERITY.ERROR,
      passed: maintenanceUnfrozenSchedules.length === 0,
      detail:
        maintenanceUnfrozenSchedules.length === 0
          ? '维修中车辆的排班均已冻结/关闭'
          : `发现 ${maintenanceUnfrozenSchedules.length} 条排班未联动冻结`,
    })

    const orphanMessages = db.messages.filter(
      (message) => !db.users.some((user) => user.id === message.userId),
    )
    items.push({
      id: 'message_user_fk',
      title: '消息用户关联完整性',
      severity: STABILITY_CHECK_SEVERITY.WARN,
      passed: orphanMessages.length === 0,
      detail:
        orphanMessages.length === 0
          ? '消息均关联有效用户'
          : `发现 ${orphanMessages.length} 条消息关联丢失`,
    })

    const plainPasswordUsers = db.users.filter((item) => item.password.length > 0).length
    items.push({
      id: 'password_storage_policy',
      title: '密码存储策略检查',
      severity: STABILITY_CHECK_SEVERITY.WARN,
      passed: false,
      detail: `当前为前端 mock 演示数据，${plainPasswordUsers} 个账号仍为明文密码（上线前必须改为后端加盐哈希）`,
    })

    const passedCount = items.filter((item) => item.passed).length
    const failedCount = items.length - passedCount
    const score = items.length ? Number(((passedCount / items.length) * 100).toFixed(1)) : 100

    return {
      generatedAt: nowIso(),
      passedCount,
      failedCount,
      score,
      items,
    }
  })
