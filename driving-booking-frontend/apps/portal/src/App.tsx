import {
  AppstoreOutlined,
  BellOutlined,
  BookOutlined,
  CalendarOutlined,
  FileSearchOutlined,
  MenuOutlined,
  ReadOutlined,
  ScheduleOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AccessGate, canAccessRoute, tokenStorage, type AppUser, type RouteGuardRule } from '@driving-booking/auth'
import {
  APPOINTMENT_STATUS,
  ENROLLMENT_STATUS,
  MATERIAL_TYPE,
  PRACTICE_MODE,
  QUESTION_TYPE,
  SCHEDULE_STATUS,
  STATUS_LABELS,
  buildMockExamSession,
  buildPracticeQuestions,
  cancelTrainingAppointment,
  createInstructorSchedule,
  createTrainingAppointment,
  getExamPassScore,
  getInstructorEvaluationStats,
  getUnreadMessageCount,
  getStudentTrainingProgress,
  getUserAccountById,
  listMessagesByUser,
  listAppointmentsByInstructor,
  listAppointmentsByStudent,
  listInstructorAccounts,
  listLearningCategories,
  listLearningMaterialsForPortal,
  listLearningProgressByUser,
  listMockExamRecordsByUser,
  listPracticeRecordsByUser,
  listSchedulesByInstructor,
  listSchedulesForPortal,
  listStudentsForInstructor,
  listPublishedNoticesForRole,
  listTrainingEvaluationsByInstructor,
  listTrainingEvaluationsByStudent,
  listTrainingSessionRecordsByInstructor,
  listTrainingSessionRecordsByStudent,
  listVehiclesForSchedule,
  listWrongQuestionsByUser,
  loginByRole,
  recordLearningProgress,
  refreshAuthToken,
  registerStudentAccount,
  removeInstructorSchedule,
  reviewTrainingAppointment,
  markAllMessagesRead,
  markMessageRead,
  submitTrainingEvaluation,
  submitTrainingSessionRecord,
  submitMockExam,
  submitPracticeAnswer,
  updateUserProfile,
  type DemoUserAccount,
  type InstructorEvaluationStats,
  type InstructorSchedule,
  type LearningProgressRecord,
  type LearningMaterial,
  type StudentTrainingProgress,
  type TrainingAppointment,
  type TrainingEvaluation,
  type TrainingSessionRecord,
  type DrivingVehicle,
  type MockExamBuildResult,
  type MockExamRecord,
  type PracticeMode,
  type QuestionBankItem,
  type SystemNotice,
  type UserMessage,
} from '@driving-booking/business'
import { PERMISSION_CODES, ROLE_DEFAULT_PERMISSIONS, ROLE_LABELS, USER_ROLES } from '@driving-booking/constants'
import { DotTag, SurfaceCard } from '@driving-booking/ui'
import {
  InstructorAppointmentReviewEditor,
  InstructorScheduleEditor,
  InstructorTrainingRecordEditor,
  PortalProfileEditor,
  StudentAppointmentCancelEditor,
  StudentEvaluationEditor,
} from './portal-editors'
import './App.css'

type PortalRole = typeof USER_ROLES.STUDENT | typeof USER_ROLES.INSTRUCTOR

type PortalSession = {
  userId: string
  accessToken: string
  refreshToken: string
  expiresAt: string
}

type TabItem = {
  key:
    | 'profile'
    | 'learning'
    | 'practice'
    | 'exam'
    | 'records'
    | 'schedule'
    | 'students'
    | 'training'
    | 'notice'
  label: string
  icon: ReactNode
  rule: RouteGuardRule
}

function SectionTabs({
  items,
  value,
  onChange,
}: {
  items: { key: string; label: string }[]
  value: string
  onChange: (next: string) => void
}) {
  return (
    <div className="section-tabs">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          className={`section-tab ${value === item.key ? 'active' : ''}`}
          onClick={() => onChange(item.key)}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

const SESSION_KEY = 'driving_booking_portal_session_v1'
const SYSTEM_NAME = '驾培预约管理系统'

const tabItems: TabItem[] = [
  {
    key: 'profile',
    label: '账号与档案',
    icon: <UserOutlined />,
    rule: {
      requiredAny: [
        PERMISSION_CODES.PROFILE_EDIT_SELF,
        PERMISSION_CODES.PROFILE_EDIT_INSTRUCTOR_SELF,
      ],
    },
  },
  {
    key: 'learning',
    label: '在线学习',
    icon: <ReadOutlined />,
    rule: { requiredAny: [PERMISSION_CODES.LEARNING_VIEW_CONTENT] },
  },
  {
    key: 'practice',
    label: '刷题训练',
    icon: <BookOutlined />,
    rule: { requiredAny: [PERMISSION_CODES.LEARNING_PRACTICE] },
  },
  {
    key: 'exam',
    label: '模拟考试',
    icon: <FileSearchOutlined />,
    rule: { requiredAny: [PERMISSION_CODES.LEARNING_EXAM] },
  },
  {
    key: 'records',
    label: '记录与错题',
    icon: <ScheduleOutlined />,
    rule: {
      roles: [USER_ROLES.STUDENT],
      requiredAny: [
        PERMISSION_CODES.TRAINING_PROGRESS_VIEW_SELF,
      ],
    },
  },
  {
    key: 'schedule',
    label: '排班与预约',
    icon: <CalendarOutlined />,
    rule: {
      requiredAny: [
        PERMISSION_CODES.SCHEDULE_VIEW,
        PERMISSION_CODES.SCHEDULE_CREATE,
        PERMISSION_CODES.APPOINTMENT_CREATE,
        PERMISSION_CODES.APPOINTMENT_REVIEW,
      ],
    },
  },
  {
    key: 'students',
    label: '我的学员',
    icon: <TeamOutlined />,
    rule: {
      roles: [USER_ROLES.INSTRUCTOR],
      requiredAny: [
        PERMISSION_CODES.APPOINTMENT_REVIEW,
        PERMISSION_CODES.TRAINING_RECORD_CREATE,
      ],
    },
  },
  {
    key: 'training',
    label: '学时与评价',
    icon: <AppstoreOutlined />,
    rule: {
      requiredAny: [
        PERMISSION_CODES.TRAINING_RECORD_CREATE,
        PERMISSION_CODES.TRAINING_PROGRESS_VIEW_SELF,
        PERMISSION_CODES.TRAINING_EVALUATION_CREATE,
        PERMISSION_CODES.TRAINING_EVALUATION_VIEW_INSTRUCTOR,
      ],
    },
  },
  {
    key: 'notice',
    label: '公告与消息',
    icon: <BellOutlined />,
    rule: { requiredAny: [PERMISSION_CODES.MESSAGE_VIEW] },
  },
]

const tabMeta: Record<TabItem['key'], { title: string; description: string }> = {
  profile: {
    title: '账号与档案',
    description: '查看当前身份资料、报名状态与关键业务规则提示。',
  },
  learning: {
    title: '在线学习',
    description: '按分类学习图文与视频资料，并跟踪完成进度。',
  },
  practice: {
    title: '刷题训练',
    description: '按顺序、随机或错题模式进行练习并即时判题。',
  },
  exam: {
    title: '模拟考试',
    description: '按真实分数线完成限时考试并查看结果。',
  },
  records: {
    title: '学习与考试记录',
    description: '集中查看学习沉淀、错题数量和历史考试结果。',
  },
  schedule: {
    title: '排班与预约',
    description: '学生预约训练时段，教练发布排班并处理预约审核。',
  },
  students: {
    title: '我的学员',
    description: '查看已分配到本人名下的学员档案、审核状态与训练进度。',
  },
  training: {
    title: '学时与评价',
    description: '提交训练记录、查看学时进度并完成训练评价。',
  },
  notice: {
    title: '公告与消息',
    description: '查看系统公告、站内消息与未读提醒。',
  },
}

const loadSession = (): PortalSession | null => {
  const text = window.localStorage.getItem(SESSION_KEY)
  if (!text) {
    return null
  }

  try {
    return JSON.parse(text) as PortalSession
  } catch {
    return null
  }
}

const saveSession = (session: PortalSession | null): void => {
  if (!session) {
    window.localStorage.removeItem(SESSION_KEY)
    return
  }

  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

const toAppUser = (account: DemoUserAccount): AppUser => {
  const defaultPermissions = ROLE_DEFAULT_PERMISSIONS[account.role]
  const permissions =
    account.role === USER_ROLES.STUDENT &&
    account.enrollmentStatus !== ENROLLMENT_STATUS.APPROVED
      ? [
          PERMISSION_CODES.AUTH_LOGIN,
          PERMISSION_CODES.AUTH_LOGOUT,
          PERMISSION_CODES.PROFILE_EDIT_SELF,
          PERMISSION_CODES.MESSAGE_VIEW,
        ]
      : defaultPermissions

  return {
    id: account.id,
    role: account.role,
    name: account.name,
    permissions,
  }
}

const formatDateTime = (value: string): string =>
  new Date(value).toLocaleString('zh-CN', { hour12: false })

const ANSWER_LABELS = ['A', 'B', 'C', 'D', 'E', 'F']

const formatAnswerLabels = (indexes: number[]): string =>
  indexes.length ? indexes.map((index) => ANSWER_LABELS[index] ?? String(index + 1)).join('、') : '未作答'

const isImageUrl = (value: string): boolean =>
  /\.(png|jpe?g|gif|webp|svg|avif|bmp)(?:[?@#]|$)/i.test(value)

const isVideoUrl = (value: string): boolean =>
  /\.(mp4|webm|ogg|mov|m4v|m3u8)(\?.*)?$/i.test(value)

const MEDIA_URL_PATTERN = /((?:https?:\/\/|\/)?[^\s"'<>]*(?:media|runtime-uploads|learning-cover|learning-image|learning-video|question-image)\/[^\s"'<>]+\.(?:png|jpe?g|gif|webp|svg|avif|bmp|mp4|webm|ogg|mov|m4v|m3u8)[^\s"'<>]*|https?:\/\/[^\s"'<>]+\.(?:png|jpe?g|gif|webp|svg|avif|bmp|mp4|webm|ogg|mov|m4v|m3u8)[^\s"'<>]*|\/[^\s"'<>]+\.(?:png|jpe?g|gif|webp|svg|avif|bmp|mp4|webm|ogg|mov|m4v|m3u8)[^\s"'<>]*)/gi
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

const extractMediaUrls = (value: string): string[] =>
  Array.from(new Set(value.match(MEDIA_URL_PATTERN) ?? []))

const normalizeDisplayMediaUrl = (value: string): string => {
  const trimmed = stripWrappingQuotes(value)
  if (isLocalFilePath(trimmed)) {
    return extractLocalFilePath(trimmed)
  }
  if (/^(https?:)?\/\//i.test(trimmed) || /^(data|blob):/i.test(trimmed) || trimmed.startsWith('/api/')) {
    return trimmed
  }
  if (trimmed.startsWith('api/')) {
    return `/${trimmed}`
  }
  if (trimmed.startsWith('/media/')) {
    return `/api/v1${trimmed}`
  }
  if (trimmed.startsWith('media/')) {
    return `/api/v1/${trimmed}`
  }

  const path = trimmed.replace(/^\/+/, '')
  const runtimeUploadIndex = path.indexOf('runtime-uploads/')
  const normalizedPath =
    runtimeUploadIndex >= 0 ? path.slice(runtimeUploadIndex + 'runtime-uploads/'.length) : path
  const matchedScene = MEDIA_SCENES.find((scene) => normalizedPath.includes(`${scene}/`))
  if (matchedScene) {
    const scenePath = normalizedPath.slice(normalizedPath.indexOf(`${matchedScene}/`))
    if (scenePath.length > matchedScene.length + 1) {
      return `/api/v1/media/${scenePath}`
    }
  }
  return trimmed
}

const getEmbeddableVideoUrl = (value: string): string => {
  const url = normalizeDisplayMediaUrl(value)
  const bilibiliBvid = url.match(/(?:bvid=|\/video\/)(BV[0-9A-Za-z]+)/i)?.[1]
  if (bilibiliBvid) {
    return `https://player.bilibili.com/player.html?bvid=${bilibiliBvid}&high_quality=1`
  }
  const youtubeId =
    url.match(/[?&]v=([0-9A-Za-z_-]{11})/)?.[1] ??
    url.match(/youtu\.be\/([0-9A-Za-z_-]{11})/)?.[1]
  if (youtubeId) {
    return `https://www.youtube.com/embed/${youtubeId}`
  }
  return ''
}

function DisplayImage({
  src,
  alt,
  className,
}: {
  src: string
  alt: string
  className: string
}) {
  const [failed, setFailed] = useState(false)
  const normalizedSrc = normalizeDisplayMediaUrl(src)

  if (isLocalFilePath(normalizedSrc)) {
    return (
      <div className="media-fallback">
        <strong>本地路径无法在系统中展示</strong>
        <p>{normalizedSrc}</p>
        <span>请管理员使用上传按钮上传图片，保存系统返回的 /api/v1/media/... 地址。</span>
      </div>
    )
  }

  if (failed) {
    return (
      <div className="media-fallback">
        <strong>图片加载失败</strong>
        <p>{normalizedSrc}</p>
        <a href={normalizedSrc} target="_blank" rel="noreferrer">
          打开图片资源
        </a>
      </div>
    )
  }

  return (
    <img
      className={className}
      src={normalizedSrc}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  )
}

function DisplayVideo({
  src,
  title,
  className,
}: {
  src: string
  title: string
  className: string
}) {
  const [failed, setFailed] = useState(false)
  const normalizedSrc = normalizeDisplayMediaUrl(src)
  const embedUrl = getEmbeddableVideoUrl(normalizedSrc)

  if (isVideoUrl(normalizedSrc)) {
    return failed ? (
      <div className="media-fallback">
        <strong>视频加载失败</strong>
        <p>{normalizedSrc}</p>
        <a href={normalizedSrc} target="_blank" rel="noreferrer">
          打开视频资源
        </a>
      </div>
    ) : (
      <video
        className={className}
        controls
        preload="metadata"
        src={normalizedSrc}
        onError={() => setFailed(true)}
      />
    )
  }

  if (embedUrl) {
    return (
      <iframe
        className={className}
        src={embedUrl}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="no-referrer"
      />
    )
  }

  return (
    <div className="media-fallback">
      <strong>当前视频地址不是可直接播放的视频文件</strong>
      <p>{normalizedSrc}</p>
      <a href={normalizedSrc} target="_blank" rel="noreferrer">
        打开视频页面
      </a>
    </div>
  )
}

const getMaterialPreviewMode = (
  material: LearningMaterial,
): 'video' | 'image' | 'text' => {
  if (material.type === MATERIAL_TYPE.VIDEO || isVideoUrl(material.content)) {
    return 'video'
  }
  if (isImageUrl(material.content)) {
    return 'image'
  }
  return 'text'
}

const toSecondsLabel = (seconds: number): string => {
  const minutePart = Math.floor(seconds / 60)
  const secondPart = seconds % 60
  return `${minutePart.toString().padStart(2, '0')}:${secondPart
    .toString()
    .padStart(2, '0')}`
}

const isFutureTime = (value: string): boolean => new Date(value).getTime() > Date.now()

const toBackendLocalDateTime = (value: string): string =>
  value.length === 16 ? `${value}:00` : value

const getScheduleDisabledReason = (
  schedule: InstructorSchedule,
  account: DemoUserAccount,
): string => {
  if (account.enrollmentStatus !== ENROLLMENT_STATUS.APPROVED) {
    return '报名审核通过后可预约'
  }
  if (!account.assignedInstructorId) {
    return '分配教练后可预约'
  }
  if (!isFutureTime(schedule.startTime)) {
    return '排班已过期'
  }
  if (schedule.scheduleStatus !== SCHEDULE_STATUS.AVAILABLE) {
    return STATUS_LABELS.schedule[schedule.scheduleStatus]
  }
  return ''
}

const scheduleStatusColor = (status: number): string => {
  if (status === SCHEDULE_STATUS.AVAILABLE) {
    return '#16a34a'
  }
  if (status === SCHEDULE_STATUS.FULL) {
    return '#f59e0b'
  }
  if (status === SCHEDULE_STATUS.FROZEN) {
    return '#dc2626'
  }
  return '#475569'
}

const appointmentStatusColor = (status: number): string => {
  if (status === APPOINTMENT_STATUS.BOOKED) {
    return '#16a34a'
  }
  if (status === APPOINTMENT_STATUS.PENDING_CONFIRM) {
    return '#f59e0b'
  }
  if (status === APPOINTMENT_STATUS.CANCELED || status === APPOINTMENT_STATUS.REJECTED) {
    return '#dc2626'
  }
  return '#475569'
}

const resolvePollIntervalMs = (): number => {
  const raw = Number(import.meta.env.VITE_MESSAGE_POLL_INTERVAL_MS ?? '30000')
  if (!Number.isFinite(raw)) {
    return 30_000
  }
  return Math.max(5_000, Math.min(120_000, Math.round(raw)))
}

function App() {
  const [session, setSession] = useState<PortalSession | null>(() => loadSession())
  const [activeTab, setActiveTab] = useState<TabItem['key']>('profile')
  const [errorText, setErrorText] = useState('')
  const [successText, setSuccessText] = useState('')
  const [, setVersion] = useState(0)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [navOpen, setNavOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [profileSection, setProfileSection] = useState<'overview' | 'edit'>('overview')
  const [learningSection, setLearningSection] = useState<'materials' | 'stats'>('materials')
  const [practiceSection, setPracticeSection] = useState<'practice' | 'history'>('practice')
  const [examSection, setExamSection] = useState<'exam' | 'history'>('exam')
  const [recordsSection, setRecordsSection] = useState<'learning' | 'wrong'>('learning')
  const [scheduleSection, setScheduleSection] = useState<'available' | 'mine'>('available')
  const [trainingSection, setTrainingSection] = useState<'progress' | 'evaluation'>('progress')
  const [noticeSection, setNoticeSection] = useState<'notices' | 'messages'>('notices')

  const [loginRole, setLoginRole] = useState<PortalRole>(USER_ROLES.STUDENT)
  const [loginUsername, setLoginUsername] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  const [registerName, setRegisterName] = useState('')
  const [registerUsername, setRegisterUsername] = useState('')
  const [registerPassword, setRegisterPassword] = useState('')
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState('')
  const [registerPhone, setRegisterPhone] = useState('')
  const [registerEmail, setRegisterEmail] = useState('')
  const [registerAddress, setRegisterAddress] = useState('')
  const [registerEmergency, setRegisterEmergency] = useState('')

  const [profileName, setProfileName] = useState('')
  const [profilePhone, setProfilePhone] = useState('')
  const [profileEmail, setProfileEmail] = useState('')
  const [profileAddress, setProfileAddress] = useState('')
  const [profileEmergency, setProfileEmergency] = useState('')
  const [profileQualification, setProfileQualification] = useState('')
  const [profileCarTypes, setProfileCarTypes] = useState('')
  const [profileYears, setProfileYears] = useState('0')

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('ALL')
  const [selectedMaterialId, setSelectedMaterialId] = useState('')
  const [selectedWrongQuestionId, setSelectedWrongQuestionId] = useState('')
  const [selectedNoticeId, setSelectedNoticeId] = useState('')
  const [selectedMessageId, setSelectedMessageId] = useState('')
  const [textLearningSeconds, setTextLearningSeconds] = useState(0)
  const [videoProgressPercent, setVideoProgressPercent] = useState(0)
  const [localLearningRecordMap, setLocalLearningRecordMap] = useState<Record<string, LearningProgressRecord>>({})
  const [learningSyncStatus, setLearningSyncStatus] = useState('')

  const [practiceMode, setPracticeMode] = useState<PracticeMode>(PRACTICE_MODE.SEQUENTIAL)
  const [selectedPracticeCategoryId, setSelectedPracticeCategoryId] = useState<string>('ALL')
  const [practiceQuestions, setPracticeQuestions] = useState<QuestionBankItem[]>([])
  const [practiceIndex, setPracticeIndex] = useState(0)
  const [practiceAnswers, setPracticeAnswers] = useState<number[]>([])
  const [practiceAnswersByQuestionId, setPracticeAnswersByQuestionId] = useState<Record<string, number[]>>({})
  const [practiceMessage, setPracticeMessage] = useState('')
  const [practiceFeedback, setPracticeFeedback] = useState<{
    submittedQuestionId: string
    isCorrect: boolean
    correctAnswers: number[]
    explanation: string
  } | null>(null)

  const [examBundle, setExamBundle] = useState<MockExamBuildResult | null>(null)
  const [examQuestionIndex, setExamQuestionIndex] = useState(0)
  const [examAnswersByQuestion, setExamAnswersByQuestion] = useState<Record<string, number[]>>({})
  const [examNow, setExamNow] = useState(0)
  const [examResult, setExamResult] = useState<MockExamRecord | null>(null)

  const [scheduleSubject, setScheduleSubject] = useState('科目二')
  const [scheduleStartAt, setScheduleStartAt] = useState('')
  const [scheduleEndAt, setScheduleEndAt] = useState('')
  const [scheduleMaxCount, setScheduleMaxCount] = useState('')
  const [scheduleVehicleId, setScheduleVehicleId] = useState('')
  const [scheduleAutoConfirm, setScheduleAutoConfirm] = useState(true)
  const [appointmentRejectMap, setAppointmentRejectMap] = useState<Record<string, string>>({})
  const [appointmentCancelMap, setAppointmentCancelMap] = useState<Record<string, string>>({})
  const [recordPerformanceMap, setRecordPerformanceMap] = useState<Record<string, string>>({})
  const [recordDeductionMap, setRecordDeductionMap] = useState<Record<string, string>>({})
  const [recordMasteryMap, setRecordMasteryMap] = useState<Record<string, string>>({})
  const [recordHoursMap, setRecordHoursMap] = useState<Record<string, string>>({})
  const [evaluationTeachingMap, setEvaluationTeachingMap] = useState<Record<string, string>>({})
  const [evaluationVehicleMap, setEvaluationVehicleMap] = useState<Record<string, string>>({})
  const [evaluationServiceMap, setEvaluationServiceMap] = useState<Record<string, string>>({})
  const [evaluationCommentMap, setEvaluationCommentMap] = useState<Record<string, string>>({})
  const [selectedStudentAppointmentId, setSelectedStudentAppointmentId] = useState('')
  const [selectedInstructorAppointmentId, setSelectedInstructorAppointmentId] = useState('')
  const [selectedStudentEvaluationId, setSelectedStudentEvaluationId] = useState('')
  const [selectedInstructorRecordId, setSelectedInstructorRecordId] = useState('')
  const [wsConnected, setWsConnected] = useState(true)
  const [lastPollAt, setLastPollAt] = useState<string>(new Date().toISOString())

  void [
    profileName,
    profilePhone,
    profileEmail,
    profileAddress,
    profileEmergency,
    profileQualification,
    profileCarTypes,
    profileYears,
    scheduleSubject,
    setScheduleSubject,
    scheduleStartAt,
    setScheduleStartAt,
    scheduleEndAt,
    setScheduleEndAt,
    scheduleMaxCount,
    setScheduleMaxCount,
    scheduleAutoConfirm,
    setScheduleAutoConfirm,
    appointmentRejectMap,
    appointmentCancelMap,
    recordPerformanceMap,
    recordDeductionMap,
    recordMasteryMap,
    recordHoursMap,
    evaluationTeachingMap,
    evaluationVehicleMap,
    evaluationServiceMap,
    evaluationCommentMap,
  ]

  const autoSubmitRef = useRef(false)
  const textLearningBaseDurationRef = useRef(0)
  const textLearningLastSyncRef = useRef(0)
  const textLearningSecondsRef = useRef(0)
  const videoLastSyncPercentRef = useRef<Record<string, number>>({})
  const videoLastSyncDurationRef = useRef<Record<string, number>>({})
  const videoWatchedSecondsRef = useRef<Record<string, number>>({})
  const videoLastPlayTimeRef = useRef<Record<string, number>>({})
  const messagePollIntervalMs = useMemo(() => resolvePollIntervalMs(), [])

  let runtimeLoadError = ''
  const safeRead = <T,>(loader: () => T, fallback: T): T => {
    try {
      return loader()
    } catch (error) {
      if (!runtimeLoadError) {
        runtimeLoadError = (error as Error).message
      }
      return fallback
    }
  }

  const account = session ? safeRead(() => getUserAccountById(session.userId), null) : null
  const currentUser: AppUser | null = account ? toAppUser(account) : null
  const canLoadPortalData = Boolean(session && currentUser)
  const isRestrictedStudent =
    account?.role === USER_ROLES.STUDENT &&
    account.enrollmentStatus !== ENROLLMENT_STATUS.APPROVED
  const canUseStudentBusiness =
    canLoadPortalData && account?.role === USER_ROLES.STUDENT && !isRestrictedStudent
  const canUseInstructorBusiness = canLoadPortalData && account?.role === USER_ROLES.INSTRUCTOR
  const allowedTabs = currentUser
    ? tabItems.filter((item) => canAccessRoute(currentUser, item.rule))
    : []
  const activeTabRule = tabItems.find((item) => item.key === activeTab)?.rule
  const activeTabMeta = tabMeta[activeTab]

  const categories = canUseStudentBusiness ? safeRead(() => listLearningCategories(), []) : []
  const materials = canUseStudentBusiness ? safeRead(() => listLearningMaterialsForPortal(), []) : []
  const learningRecords =
    canUseStudentBusiness ? safeRead(() => listLearningProgressByUser(session!.userId), []) : []
  const effectiveLearningRecords = useMemo(() => {
    const map = new Map<string, LearningProgressRecord>()
    for (const record of learningRecords) {
      map.set(record.materialId, record)
    }
    for (const record of Object.values(localLearningRecordMap)) {
      map.set(record.materialId, record)
    }
    return Array.from(map.values()).sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
  }, [learningRecords, localLearningRecordMap])
  const practiceRecords =
    canUseStudentBusiness ? safeRead(() => listPracticeRecordsByUser(session!.userId), []) : []
  const wrongQuestions =
    canUseStudentBusiness ? safeRead(() => listWrongQuestionsByUser(session!.userId), []) : []
  const examRecords =
    canUseStudentBusiness ? safeRead(() => listMockExamRecordsByUser(session!.userId), []) : []
  const passScore = canUseStudentBusiness ? getExamPassScore() : 90
  const instructors = canUseStudentBusiness ? safeRead(() => listInstructorAccounts(), []) : []
  const students = canUseInstructorBusiness ? safeRead(() => listStudentsForInstructor(), []) : []
  const studentAvailableSchedules =
    canUseStudentBusiness && account?.assignedInstructorId
      ? safeRead(() => listSchedulesForPortal(account.assignedInstructorId), [])
      : []
  const vehicles = canUseInstructorBusiness ? safeRead(() => listVehiclesForSchedule(), []) : []
  const studentAppointments =
    session && canUseStudentBusiness
      ? safeRead(() => listAppointmentsByStudent(session.userId), [])
      : []
  const instructorAppointments =
    session && canUseInstructorBusiness
      ? safeRead(() => listAppointmentsByInstructor(session.userId), [])
      : []
  const instructorSchedules =
    session && canUseInstructorBusiness
      ? safeRead(() => listSchedulesByInstructor(session.userId), [])
      : []
  const schedules =
    account?.role === USER_ROLES.INSTRUCTOR ? instructorSchedules : studentAvailableSchedules
  const studentTrainingRecords =
    session && canUseStudentBusiness
      ? safeRead(() => listTrainingSessionRecordsByStudent(session.userId), [])
      : []
  const instructorTrainingRecords =
    session && canUseInstructorBusiness
      ? safeRead(() => listTrainingSessionRecordsByInstructor(session.userId), [])
      : []
  const studentTrainingEvaluations =
    session && canUseStudentBusiness
      ? safeRead(() => listTrainingEvaluationsByStudent(session.userId), [])
      : []
  const instructorTrainingEvaluations =
    session && canUseInstructorBusiness
      ? safeRead(() => listTrainingEvaluationsByInstructor(session.userId), [])
      : []
  const studentTrainingProgress: StudentTrainingProgress | null =
    session && canUseStudentBusiness
      ? safeRead(() => getStudentTrainingProgress(session.userId), null)
      : null
  const instructorEvaluationStats: InstructorEvaluationStats | null =
    session && canUseInstructorBusiness
      ? safeRead(() => getInstructorEvaluationStats(session.userId), null)
      : null
  const noticesForRole: SystemNotice[] =
    account ? safeRead(() => listPublishedNoticesForRole(account.role), []) : []
  const userMessages: UserMessage[] =
    canLoadPortalData && !isRestrictedStudent ? safeRead(() => listMessagesByUser(session!.userId), []) : []
  const unreadMessageCount =
    canLoadPortalData && !isRestrictedStudent ? safeRead(() => getUnreadMessageCount(session!.userId), 0) : 0

  const learningRecordMap = useMemo(() => {
    const map = new Map<string, number>()
    for (const record of effectiveLearningRecords) {
      map.set(record.materialId, record.progressPercent)
    }
    return map
  }, [effectiveLearningRecords])

  const categoryMap = useMemo(
    () => new Map(categories.map((item) => [item.id, item.name] as const)),
    [categories],
  )

  const assignedInstructorName = useMemo(() => {
    if (!account?.assignedInstructorId) {
      return '未分配'
    }

    const matched = instructors.find((item) => item.id === account.assignedInstructorId)
    return matched ? matched.name : '未分配'
  }, [account?.assignedInstructorId, instructors])

  const filteredMaterials = useMemo(() => {
    if (selectedCategoryId === 'ALL') {
      return materials
    }

    return materials.filter((item) => item.categoryId === selectedCategoryId)
  }, [materials, selectedCategoryId])

  const instructorMap = useMemo(
    () => new Map(instructors.map((item) => [item.id, item] as const)),
    [instructors],
  )

  const studentMap = useMemo(
    () => new Map(students.map((item) => [item.id, item] as const)),
    [students],
  )

  const vehicleMap = useMemo(
    () => new Map(vehicles.map((item) => [item.id, item] as const)),
    [vehicles],
  )

  const scheduleMap = useMemo(
    () => new Map(schedules.map((item) => [item.id, item] as const)),
    [schedules],
  )

  const instructorTrainingRecordMap: Map<string, TrainingSessionRecord> = new Map(
    instructorTrainingRecords.map((item) => [item.appointmentId, item] as const),
  )

  const studentEvaluationMap: Map<string, TrainingEvaluation> = new Map(
    studentTrainingEvaluations.map((item) => [item.appointmentId, item] as const),
  )

  const availableScheduleVehicles = useMemo(
    () =>
      vehicles.filter(
        (item) =>
          item.status !== 'MAINTENANCE' &&
          item.status !== 'SCRAPPED' &&
          item.status !== 'DISABLED',
      ),
    [vehicles],
  )

  const studentCompletedAppointments = useMemo(
    () => studentAppointments.filter((item) => item.status === APPOINTMENT_STATUS.COMPLETED),
    [studentAppointments],
  )

  const instructorPendingRecordAppointments = useMemo(
    () =>
      instructorAppointments.filter(
        (item) =>
          item.status === APPOINTMENT_STATUS.BOOKED && !instructorTrainingRecordMap.has(item.id),
      ),
    [instructorAppointments, instructorTrainingRecordMap],
  )

  const selectedStudentAppointment =
    studentAppointments.find((item) => item.id === selectedStudentAppointmentId) ??
    studentAppointments[0] ??
    null

  const selectedInstructorAppointment =
    instructorAppointments.find((item) => item.id === selectedInstructorAppointmentId) ??
    instructorAppointments[0] ??
    null

  const selectedStudentEvaluationAppointment =
    studentCompletedAppointments.find((item) => item.id === selectedStudentEvaluationId) ??
    studentCompletedAppointments[0] ??
    null

  const selectedInstructorRecordAppointment =
    instructorPendingRecordAppointments.find((item) => item.id === selectedInstructorRecordId) ??
    instructorPendingRecordAppointments[0] ??
    null

  const selectedMaterial =
    filteredMaterials.find((item) => item.id === selectedMaterialId) ?? filteredMaterials[0] ?? null

  const selectedWrongQuestion =
    wrongQuestions.find((item) => item.id === selectedWrongQuestionId) ?? wrongQuestions[0] ?? null
  const selectedMaterialProgress = selectedMaterial
    ? learningRecordMap.get(selectedMaterial.id) ?? 0
    : 0
  const selectedNotice =
    noticesForRole.find((item) => item.id === selectedNoticeId) ?? noticesForRole[0] ?? null
  const selectedMessage =
    userMessages.find((item) => item.id === selectedMessageId) ?? userMessages[0] ?? null
  const selectedMaterialDurationSec =
    effectiveLearningRecords.find((item) => item.materialId === selectedMaterial?.id)?.durationSec ?? 0
  const selectedMaterialLearningRecord =
    effectiveLearningRecords.find((item) => item.materialId === selectedMaterial?.id) ?? null
  const selectedMaterialTargetSec = Math.max(selectedMaterial?.durationSeconds ?? 60, 60)
  const selectedMaterialPreviewMode = selectedMaterial
    ? getMaterialPreviewMode(selectedMaterial)
    : 'text'
  const selectedMaterialDisplayPercent = selectedMaterial
    ? selectedMaterialPreviewMode === 'video'
      ? Math.max(selectedMaterialProgress, videoProgressPercent)
      : Math.max(
          selectedMaterialProgress,
          Math.min(
            100,
            Math.round(
              ((selectedMaterialDurationSec + textLearningSeconds) / selectedMaterialTargetSec) * 100,
            ),
          ),
        )
    : 0

  const practiceCurrent = practiceQuestions[practiceIndex] ?? null

  const examQuestions = examBundle?.questions ?? []
  const examCurrent = examQuestions[examQuestionIndex] ?? null

  const examRemainingSeconds = useMemo(() => {
    if (!examBundle) {
      return 0
    }

    const startedMs = new Date(examBundle.session.startedAt).getTime()
    const elapsedSeconds = Math.floor((examNow - startedMs) / 1000)
    return Math.max(examBundle.session.durationSec - elapsedSeconds, 0)
  }, [examBundle, examNow])

  const syncMaterialProgress = useCallback(
    (
      materialId: string,
      nextPercent: number,
      nextDuration: number,
      announce = false,
    ) => {
      if (!session) {
        return
      }

      try {
        const material = materials.find((item) => item.id === materialId)
        const syncedRecord = recordLearningProgress(session.userId, materialId, nextPercent, nextDuration)
        setLocalLearningRecordMap((current) => ({
          ...current,
          [materialId]: syncedRecord,
        }))
        setLearningSyncStatus(
          `已记录 ${toSecondsLabel(syncedRecord.durationSec)}，最近同步 ${formatDateTime(syncedRecord.updatedAt)}`,
        )
        if (announce) {
          setErrorText('')
          setSuccessText('')
          setSuccessText(
            `${material ? `《${material.title}》` : '学习资料'}进度已更新至 ${Math.min(nextPercent, 100)}%`,
          )
          setVersion((value) => value + 1)
        }
      } catch (error) {
        setLearningSyncStatus(`学习时长同步失败：${(error as Error).message}`)
        if (announce) {
          setErrorText((error as Error).message)
        }
      }
    },
    [materials, session],
  )

  useEffect(() => {
    if (!currentUser) {
      return
    }

    const hasCurrent = allowedTabs.some((item) => item.key === activeTab)

    if (!hasCurrent && allowedTabs[0]) {
      setActiveTab(allowedTabs[0].key)
    }
  }, [activeTab, allowedTabs, currentUser])

  useEffect(() => {
    setNavOpen(false)
  }, [activeTab])

  useEffect(() => {
    if (isRestrictedStudent && noticeSection !== 'notices') {
      setNoticeSection('notices')
    }
  }, [isRestrictedStudent, noticeSection])

  useEffect(() => {
    if (selectedMaterialId && !filteredMaterials.some((item) => item.id === selectedMaterialId)) {
      setSelectedMaterialId(filteredMaterials[0]?.id ?? '')
    }
  }, [filteredMaterials, selectedMaterialId])

  useEffect(() => {
    if (selectedWrongQuestionId && !wrongQuestions.some((item) => item.id === selectedWrongQuestionId)) {
      setSelectedWrongQuestionId(wrongQuestions[0]?.id ?? '')
    }
  }, [selectedWrongQuestionId, wrongQuestions])

  useEffect(() => {
    if (selectedNoticeId && !noticesForRole.some((item) => item.id === selectedNoticeId)) {
      setSelectedNoticeId(noticesForRole[0]?.id ?? '')
    }
  }, [noticesForRole, selectedNoticeId])

  useEffect(() => {
    if (selectedMessageId && !userMessages.some((item) => item.id === selectedMessageId)) {
      setSelectedMessageId(userMessages[0]?.id ?? '')
    }
  }, [selectedMessageId, userMessages])

  useEffect(() => {
    if (!selectedStudentAppointmentId && studentAppointments[0]) {
      setSelectedStudentAppointmentId(studentAppointments[0].id)
    }
    if (!selectedInstructorAppointmentId && instructorAppointments[0]) {
      setSelectedInstructorAppointmentId(instructorAppointments[0].id)
    }
    if (!selectedStudentEvaluationId && studentCompletedAppointments[0]) {
      setSelectedStudentEvaluationId(studentCompletedAppointments[0].id)
    }
    if (!selectedInstructorRecordId && instructorPendingRecordAppointments[0]) {
      setSelectedInstructorRecordId(instructorPendingRecordAppointments[0].id)
    }
    if (!selectedMaterialId && filteredMaterials[0]) {
      setSelectedMaterialId(filteredMaterials[0].id)
    }
    if (!selectedWrongQuestionId && wrongQuestions[0]) {
      setSelectedWrongQuestionId(wrongQuestions[0].id)
    }
    if (!selectedNoticeId && noticesForRole[0]) {
      setSelectedNoticeId(noticesForRole[0].id)
    }
    if (!selectedMessageId && userMessages[0]) {
      setSelectedMessageId(userMessages[0].id)
    }
  }, [
    filteredMaterials,
    instructorAppointments,
    instructorPendingRecordAppointments,
    noticesForRole,
    selectedInstructorAppointmentId,
    selectedInstructorRecordId,
    selectedMaterialId,
    selectedMessageId,
    selectedNoticeId,
    selectedStudentAppointmentId,
    selectedStudentEvaluationId,
    selectedWrongQuestionId,
    studentAppointments,
    studentCompletedAppointments,
    userMessages,
    wrongQuestions,
  ])

  useEffect(() => {
    textLearningSecondsRef.current = textLearningSeconds
  }, [textLearningSeconds])

  useEffect(() => {
    if (!session || !selectedMaterial || getMaterialPreviewMode(selectedMaterial) === 'video') {
      if (selectedMaterial && getMaterialPreviewMode(selectedMaterial) === 'video') {
        videoWatchedSecondsRef.current[selectedMaterial.id] =
          effectiveLearningRecords.find((item) => item.materialId === selectedMaterial.id)?.durationSec ?? 0
        videoLastPlayTimeRef.current[selectedMaterial.id] = 0
        setVideoProgressPercent(learningRecordMap.get(selectedMaterial.id) ?? 0)
      }
      setTextLearningSeconds(0)
      return
    }

    const baseDuration =
      effectiveLearningRecords.find((item) => item.materialId === selectedMaterial.id)?.durationSec ?? 0
    const targetDuration = Math.max(selectedMaterial.durationSeconds ?? 60, 60)
    const materialId = selectedMaterial.id
    textLearningBaseDurationRef.current = baseDuration
    textLearningLastSyncRef.current = baseDuration
    setTextLearningSeconds(0)
    setVideoProgressPercent(0)

    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') {
        return
      }
      setTextLearningSeconds((current) =>
        Math.min(current + 1, Math.max(targetDuration - baseDuration, 0)),
      )
    }, 1000)

    return () => {
      window.clearInterval(timer)
      const totalDuration = textLearningBaseDurationRef.current + textLearningSecondsRef.current
      if (totalDuration > textLearningLastSyncRef.current) {
        const progressPercent = Math.min(100, Math.round((totalDuration / targetDuration) * 100))
        syncMaterialProgress(materialId, progressPercent, totalDuration)
        textLearningLastSyncRef.current = totalDuration
      }
    }
  }, [effectiveLearningRecords, learningRecordMap, selectedMaterial, session, syncMaterialProgress])

  useEffect(() => {
    if (!session || !selectedMaterial || getMaterialPreviewMode(selectedMaterial) === 'video') {
      return
    }

    if (textLearningSeconds <= 0) {
      return
    }

    const totalDuration = textLearningBaseDurationRef.current + textLearningSeconds
    const targetDuration = Math.max(selectedMaterial.durationSeconds ?? 60, 60)
    const progressPercent = Math.min(100, Math.round((totalDuration / targetDuration) * 100))
    const shouldSync =
      totalDuration - textLearningLastSyncRef.current >= 5 || progressPercent >= 100

    if (!shouldSync) {
      return
    }

    syncMaterialProgress(selectedMaterial.id, progressPercent, totalDuration)
    textLearningLastSyncRef.current = totalDuration
    if (progressPercent >= 100) {
      setVersion((value) => value + 1)
    }
  }, [selectedMaterial, session, syncMaterialProgress, textLearningSeconds])

  useEffect(() => {
    if (runtimeLoadError) {
      setErrorText(runtimeLoadError)
    }
  }, [runtimeLoadError])

  useEffect(() => {
    if (!account) {
      return
    }

    setProfileName(account.name)
    setProfilePhone(account.phone)
    setProfileEmail(account.email)
    setProfileAddress(account.address)
    setProfileEmergency(account.emergencyContact)
    setProfileQualification(account.instructorQualification ?? '')
    setProfileCarTypes(account.instructorCarTypes ?? '')
    setProfileYears(String(account.instructorYears ?? 0))
  }, [account])

  useEffect(() => {
    if (!scheduleVehicleId && availableScheduleVehicles[0]) {
      setScheduleVehicleId(availableScheduleVehicles[0].id)
    }
  }, [availableScheduleVehicles, scheduleVehicleId])

  useEffect(() => {
    if (!session || wsConnected) {
      return
    }

    const timer = window.setInterval(() => {
      setLastPollAt(new Date().toISOString())
      setVersion((value) => value + 1)
    }, messagePollIntervalMs)

    return () => {
      window.clearInterval(timer)
    }
  }, [messagePollIntervalMs, session, wsConnected])

  useEffect(() => {
    if (!session) {
      return
    }

    if (!account) {
      setSession(null)
      saveSession(null)
      tokenStorage.clear()
      return
    }

    if (account.locked) {
      setErrorText('当前账号已被管理员禁用，请联系管理员')
      setSession(null)
      saveSession(null)
      tokenStorage.clear()
    }
  }, [account, session])

  useEffect(() => {
    if (!session) {
      return
    }

    const checkExpired = () => {
      if (new Date(session.expiresAt).getTime() > Date.now()) {
        return
      }

      setErrorText('登录会话已过期，请重新登录')
      setSession(null)
      saveSession(null)
      tokenStorage.clear()
    }

    checkExpired()
    const timer = window.setInterval(checkExpired, 30_000)
    return () => {
      window.clearInterval(timer)
    }
  }, [session])

  useEffect(() => {
    if (!errorText && !successText) {
      return
    }

    const timer = window.setTimeout(() => {
      setErrorText('')
      setSuccessText('')
    }, 2600)

    return () => {
      window.clearTimeout(timer)
    }
  }, [errorText, successText])

  useEffect(() => {
    if (!examBundle || examResult) {
      return
    }

    const timer = window.setInterval(() => {
      setExamNow(Date.now())
    }, 1000)

    return () => {
      window.clearInterval(timer)
    }
  }, [examBundle, examResult])

  useEffect(() => {
    if (!examBundle || examResult || examRemainingSeconds > 0) {
      return
    }

    if (autoSubmitRef.current) {
      return
    }

    autoSubmitRef.current = true

    try {
      const submitted = submitMockExam({
        sessionId: examBundle.session.id,
        answersByQuestionId: examAnswersByQuestion,
        forceTimeout: true,
      })
      setExamResult(submitted)
      setExamBundle(null)
      setExamSection('history')
      setSuccessText(`考试时间到，系统已自动交卷，本次成绩 ${submitted.score} 分。`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }, [examAnswersByQuestion, examBundle, examRemainingSeconds, examResult])

  const clearMessage = () => {
    setErrorText('')
    setSuccessText('')
  }

  const handleLogin = () => {
    clearMessage()

    try {
      const auth = loginByRole({
        role: loginRole,
        username: loginUsername.trim(),
        password: loginPassword,
      })

      const nextSession: PortalSession = {
        userId: auth.user.id,
        accessToken: auth.accessToken,
        refreshToken: auth.refreshToken,
        expiresAt: auth.expiresAt,
      }

      tokenStorage.setTokens(auth.accessToken, auth.refreshToken)
      setSession(nextSession)
      saveSession(nextSession)
      setSuccessText(
        `登录成功，当前身份：${ROLE_LABELS[auth.user.role as keyof typeof ROLE_LABELS]}`,
      )
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const handleRefreshToken = () => {
    if (!session) {
      return
    }

    clearMessage()

    try {
      const refreshed = refreshAuthToken(session.refreshToken)
      const nextSession: PortalSession = {
        userId: refreshed.user.id,
        accessToken: refreshed.accessToken,
        refreshToken: refreshed.refreshToken,
        expiresAt: refreshed.expiresAt,
      }

      tokenStorage.setTokens(refreshed.accessToken, refreshed.refreshToken)
      setSession(nextSession)
      saveSession(nextSession)
      setSuccessText('令牌刷新成功')
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const handleLogout = () => {
    setSession(null)
    saveSession(null)
    tokenStorage.clear()
    setPracticeQuestions([])
    setExamBundle(null)
    setExamResult(null)
    setAppointmentRejectMap({})
    setAppointmentCancelMap({})
    setRecordPerformanceMap({})
    setRecordDeductionMap({})
    setRecordMasteryMap({})
    setRecordHoursMap({})
    setEvaluationTeachingMap({})
    setEvaluationVehicleMap({})
    setEvaluationServiceMap({})
    setEvaluationCommentMap({})
    setSuccessText('已退出登录')
  }

  const handleRegister = () => {
    clearMessage()

    if (registerPassword.length < 6) {
      setErrorText('密码长度至少 6 位')
      return
    }
    if (registerPassword !== registerConfirmPassword) {
      setErrorText('两次输入的密码不一致，请重新确认')
      return
    }

    try {
      registerStudentAccount({
        username: registerUsername.trim(),
        password: registerPassword,
        name: registerName.trim(),
        phone: registerPhone.trim(),
        email: registerEmail.trim(),
        address: registerAddress.trim(),
        emergencyContact: registerEmergency.trim(),
      })

      setSuccessText(`注册成功：${registerName.trim()}，可立即登录；通过报名审核并分配教练后可预约练车`)
      setRegisterName('')
      setRegisterUsername('')
      setRegisterPassword('')
      setRegisterConfirmPassword('')
      setRegisterPhone('')
      setRegisterEmail('')
      setRegisterAddress('')
      setRegisterEmergency('')
      setAuthMode('login')
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const handleProfileSave = (input: {
    name: string
    phone: string
    email: string
    address: string
    emergencyContact: string
    instructorQualification: string
    instructorCarTypes: string
    instructorYears: number
  }) => {
    if (!account) {
      return
    }

    clearMessage()

    try {
      updateUserProfile(account.id, {
        name: input.name,
        phone: input.phone,
        email: input.email,
        address: input.address,
        emergencyContact: input.emergencyContact,
        instructorQualification: input.instructorQualification,
        instructorCarTypes: input.instructorCarTypes,
        instructorYears: input.instructorYears,
      })

      setSuccessText(`档案已更新：${input.name} / ${input.phone}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const startPractice = () => {
    if (!session) {
      return
    }

    clearMessage()

    const selectedQuestions = buildPracticeQuestions(
      session.userId,
      practiceMode,
      10,
      selectedPracticeCategoryId,
    )
    const practiceCategoryName =
      selectedPracticeCategoryId === 'ALL'
        ? '全部分类'
        : categoryMap.get(selectedPracticeCategoryId) ?? '所选分类'
    setPracticeQuestions(selectedQuestions)
    setPracticeIndex(0)
    setPracticeAnswers([])
    setPracticeAnswersByQuestionId({})
    setPracticeFeedback(null)
    setPracticeMessage(
      selectedQuestions.length
        ? `${practiceCategoryName}已加载 ${selectedQuestions.length} 道题`
        : `${practiceCategoryName}暂无可用题目，请切换分类或联系管理员启用题目`,
    )
  }

  const togglePracticeAnswer = (optionIndex: number) => {
    if (!practiceCurrent) {
      return
    }

    if (practiceCurrent.type === QUESTION_TYPE.MULTI) {
      setPracticeAnswers((prev) => {
        if (prev.includes(optionIndex)) {
          const next = prev.filter((item) => item !== optionIndex)
          setPracticeAnswersByQuestionId((current) => ({
            ...current,
            [practiceCurrent.id]: next,
          }))
          return next
        }
        const next = [...prev, optionIndex]
        setPracticeAnswersByQuestionId((current) => ({
          ...current,
          [practiceCurrent.id]: next,
        }))
        return next
      })
      return
    }

    setPracticeAnswers([optionIndex])
    setPracticeAnswersByQuestionId((current) => ({
      ...current,
      [practiceCurrent.id]: [optionIndex],
    }))
  }

  const submitPractice = () => {
    if (!session || !practiceCurrent) {
      return
    }

    clearMessage()

    try {
      const result = submitPracticeAnswer(
        session.userId,
        practiceCurrent.id,
        practiceAnswers,
        practiceMode,
      )

      setPracticeMessage(result.isCorrect ? '回答正确' : '回答错误，已记录到错题')
      setPracticeFeedback({
        submittedQuestionId: practiceCurrent.id,
        isCorrect: result.isCorrect,
        correctAnswers: result.correctAnswer,
        explanation: result.explanation,
      })
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const nextPracticeQuestion = () => {
    if (!practiceQuestions.length) {
      return
    }

    const nextIndex = practiceIndex + 1
    if (nextIndex >= practiceQuestions.length) {
      setPracticeMessage('刷题已完成，可切换模式后重新开始')
      setPracticeFeedback(null)
      return
    }

    setPracticeIndex(nextIndex)
    setPracticeAnswers(practiceAnswersByQuestionId[practiceQuestions[nextIndex]?.id] ?? [])
    setPracticeFeedback(null)
  }

  const prevPracticeQuestion = () => {
    if (!practiceQuestions.length) {
      return
    }

    const nextIndex = Math.max(practiceIndex - 1, 0)
    setPracticeIndex(nextIndex)
    setPracticeAnswers(practiceAnswersByQuestionId[practiceQuestions[nextIndex]?.id] ?? [])
    setPracticeFeedback(null)
  }

  const startExam = () => {
    if (!session) {
      return
    }

    clearMessage()

    try {
      const bundle = buildMockExamSession(session.userId, 10, 15 * 60)
      if (!bundle.questions.length) {
        setErrorText('当前模拟考试没有可用题目，请先在题库中启用试题')
        return
      }
      setExamBundle(bundle)
      setExamQuestionIndex(0)
      setExamAnswersByQuestion({})
      setExamResult(null)
      setExamNow(Date.now())
      autoSubmitRef.current = false
      setSuccessText(`模拟考试已开始，共 ${bundle.questions.length} 题，限时 15 分钟`)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const toggleExamAnswer = (optionIndex: number) => {
    if (!examCurrent) {
      return
    }

    setExamAnswersByQuestion((prev) => {
      const currentAnswers = prev[examCurrent.id] ?? []

      if (examCurrent.type === QUESTION_TYPE.MULTI) {
        const nextAnswers = currentAnswers.includes(optionIndex)
          ? currentAnswers.filter((item) => item !== optionIndex)
          : [...currentAnswers, optionIndex]

        return {
          ...prev,
          [examCurrent.id]: nextAnswers,
        }
      }

      return {
        ...prev,
        [examCurrent.id]: [optionIndex],
      }
    })
  }

  const submitExamPaper = (forceTimeout = false) => {
    if (!examBundle) {
      return
    }

    clearMessage()

    try {
      const record = submitMockExam({
        sessionId: examBundle.session.id,
        answersByQuestionId: examAnswersByQuestion,
        forceTimeout,
      })
      setExamResult(record)
      setExamBundle(null)
      setExamSection('history')
      setVersion((value) => value + 1)
      setSuccessText(
        forceTimeout
          ? `考试超时，系统已交卷，本次成绩 ${record.score} 分`
          : `交卷成功，本次成绩 ${record.score} 分，${record.passed ? '已通过' : '未通过'}`,
      )
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const moveExamQuestion = (direction: 'prev' | 'next') => {
    if (!examBundle) {
      return
    }

    const total = examBundle.questions.length

    if (direction === 'prev') {
      setExamQuestionIndex((index) => Math.max(index - 1, 0))
      return
    }

    setExamQuestionIndex((index) => Math.min(index + 1, total - 1))
  }

  const getScheduleSummary = (schedule: InstructorSchedule): string => {
    const instructorName = instructorMap.get(schedule.instructorId)?.name ?? schedule.instructorId
    const vehicle = vehicleMap.get(schedule.vehicleId) as DrivingVehicle | undefined
    const vehicleText = vehicle ? `${vehicle.plateNo} ${vehicle.model}` : schedule.vehicleId
    return `${schedule.subject} / ${formatDateTime(schedule.startTime)} ~ ${formatDateTime(schedule.endTime)} / ${instructorName} / ${vehicleText}`
  }

  const canCancelAppointment = (item: TrainingAppointment): boolean =>
    item.status === APPOINTMENT_STATUS.PENDING_CONFIRM ||
    item.status === APPOINTMENT_STATUS.BOOKED

  const handleCreateSchedule = (input: {
    subject: string
    startAt: string
    endAt: string
    vehicleId: string
    maxCount: string
    autoConfirm: boolean
  }) => {
    if (!session || !account || account.role !== USER_ROLES.INSTRUCTOR) {
      return
    }

    clearMessage()

    if (!input.vehicleId) {
      setErrorText('请先选择排班车辆')
      return
    }

    const startAt = new Date(input.startAt)
    const endAt = new Date(input.endAt)
    if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) {
      setErrorText('请选择合法的排班时间')
      return
    }
    if (startAt.getTime() <= Date.now()) {
      setErrorText('只能发布未来时间的排班')
      return
    }
    if (endAt.getTime() <= startAt.getTime()) {
      setErrorText('结束时间必须晚于开始时间')
      return
    }
    if (!Number.isFinite(Number(input.maxCount)) || Number(input.maxCount) <= 0) {
      setErrorText('请填写合法的排班人数')
      return
    }

    try {
      createInstructorSchedule(session.userId, {
        subject: input.subject,
        vehicleId: input.vehicleId,
        startTime: toBackendLocalDateTime(input.startAt),
        endTime: toBackendLocalDateTime(input.endAt),
        maxStudentCount: Number(input.maxCount),
        autoConfirm: input.autoConfirm,
      })
      setSuccessText(`排班已发布：${input.subject} ${input.startAt} - ${input.endAt}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const handleBookSchedule = (scheduleId: string) => {
    if (!session || !account || account.role !== USER_ROLES.STUDENT) {
      return
    }

    clearMessage()

    if (!account.assignedInstructorId) {
      setErrorText('当前还未分配教练，暂不可预约')
      return
    }

    const schedule = schedules.find((item) => item.id === scheduleId)
    if (!schedule) {
      setErrorText('排班不存在或已过期')
      return
    }
    const disabledReason = getScheduleDisabledReason(schedule, account)
    if (disabledReason) {
      setErrorText(disabledReason)
      return
    }

    try {
      createTrainingAppointment(session.userId, { scheduleId })
      setSuccessText(`预约已提交：${schedule ? getScheduleSummary(schedule) : scheduleId}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const handleDeleteSchedule = (schedule: InstructorSchedule) => {
    if (!session || !account || account.role !== USER_ROLES.INSTRUCTOR) {
      return
    }

    clearMessage()

    if (!isFutureTime(schedule.startTime)) {
      setErrorText('已开始或过期排班不能删除')
      return
    }
    if (schedule.reservedCount > 0) {
      setErrorText('已有预约记录的排班不能删除，可关闭排班')
      return
    }

    try {
      removeInstructorSchedule(session.userId, schedule.id)
      setSuccessText(`排班已删除：${getScheduleSummary(schedule)}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const handleReviewAppointment = (appointmentId: string, approved: boolean, rejectReason = '') => {
    if (!session || !account || account.role !== USER_ROLES.INSTRUCTOR) {
      return
    }

    clearMessage()

    try {
      reviewTrainingAppointment(
        session.userId,
        appointmentId,
        approved,
        rejectReason,
      )
      setSuccessText(
        approved
          ? `预约已确认：${appointmentId}`
          : `预约已拒绝：${appointmentId}${rejectReason ? `，原因：${rejectReason}` : ''}`,
      )
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const handleCancelAppointment = (appointmentId: string, cancelReason = '') => {
    if (!session || !account) {
      return
    }

    clearMessage()

    try {
      cancelTrainingAppointment(
        session.userId,
        account.role,
        appointmentId,
        cancelReason,
      )
      setSuccessText(`预约已取消${cancelReason ? `，原因：${cancelReason}` : ''}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const handleSubmitTrainingRecord = (
    appointmentId: string,
    input: {
      performanceSummary: string
      deductionItems: string
      masteryLevel: number
      addedHours: number
    },
  ) => {
    if (!session || !account || account.role !== USER_ROLES.INSTRUCTOR) {
      return
    }

    clearMessage()

    try {
      submitTrainingSessionRecord(session.userId, {
        appointmentId,
        performanceSummary: input.performanceSummary,
        deductionItems: input.deductionItems,
        masteryLevel: input.masteryLevel,
        addedHours: input.addedHours,
      })
      setSuccessText(`训练记录已提交：${appointmentId}，预约已自动完成`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const handleSubmitTrainingEvaluation = (
    appointmentId: string,
    input: {
      teachingScore: number
      vehicleScore: number
      serviceScore: number
      comment: string
    },
  ) => {
    if (!session || !account || account.role !== USER_ROLES.STUDENT) {
      return
    }

    clearMessage()

    try {
      submitTrainingEvaluation(session.userId, {
        appointmentId,
        teachingScore: input.teachingScore,
        vehicleScore: input.vehicleScore,
        serviceScore: input.serviceScore,
        comment: input.comment,
      })
      setSuccessText(
        `评价已提交：教学 ${input.teachingScore} / 车辆 ${input.vehicleScore} / 服务 ${input.serviceScore}`,
      )
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const handleMarkMessageRead = (messageId: string) => {
    if (!session) {
      return
    }
    clearMessage()
    try {
      markMessageRead(session.userId, messageId)
      setSuccessText('消息已标记为已读')
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const handleMarkAllMessageRead = () => {
    if (!session) {
      return
    }
    clearMessage()
    try {
      const count = markAllMessagesRead(session.userId)
      setSuccessText(`已将 ${count} 条消息标记为已读`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const toastMessage = errorText || successText
  const toastType = errorText ? 'error' : 'success'
  const passwordConfirmState =
    registerConfirmPassword.length === 0
      ? ''
      : registerPassword === registerConfirmPassword
        ? '两次输入的密码一致'
        : '两次输入的密码不一致'

  if (!session || !currentUser || !account) {
    return (
      <>
        {toastMessage ? (
          <div className="toast-stack">
            <p className={`toast ${toastType}`}>{toastMessage}</p>
          </div>
        ) : null}
        <main className="login-page">
          <section className="login-card card portal-login-card">
            <div className="login-brand">
              <div className="logo-shell">
                <AppstoreOutlined />
              </div>
              <div className="brand-title-wrap">
                <h2>{SYSTEM_NAME}</h2>
                <p>{authMode === 'login' ? '学员 / 教练登录' : '学员账号注册'}</p>
              </div>
            </div>
            <div className="login-form-block">
              {authMode === 'login' ? (
                <>
                  <label>
                    角色
                    <select
                      value={loginRole}
                      onChange={(event) => setLoginRole(event.target.value as PortalRole)}
                    >
                      <option value={USER_ROLES.STUDENT}>学员</option>
                      <option value={USER_ROLES.INSTRUCTOR}>教练</option>
                    </select>
                  </label>
                  <label>
                    用户名
                    <input
                      value={loginUsername}
                      onChange={(event) => setLoginUsername(event.target.value)}
                    />
                  </label>
                  <label>
                    密码
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(event) => setLoginPassword(event.target.value)}
                    />
                  </label>
                  <div className="login-actions">
                    <button className="primary-btn submit-btn" onClick={handleLogin}>
                      立即登录
                    </button>
                    <button className="ghost-btn" onClick={() => setAuthMode('register')}>
                      没有账号？去注册
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <label>
                    姓名
                    <input
                      value={registerName}
                      onChange={(event) => setRegisterName(event.target.value)}
                    />
                  </label>
                  <div className="grid-2 compact-grid">
                    <label>
                      用户名
                      <input
                        value={registerUsername}
                        onChange={(event) => setRegisterUsername(event.target.value)}
                      />
                    </label>
                    <label>
                      手机号
                      <input
                        value={registerPhone}
                        onChange={(event) => setRegisterPhone(event.target.value)}
                      />
                    </label>
                  </div>
                  <div className="grid-2 compact-grid">
                    <label>
                      密码
                      <input
                        type="password"
                        value={registerPassword}
                        onChange={(event) => setRegisterPassword(event.target.value)}
                      />
                    </label>
                    <label>
                      确认密码
                      <input
                        type="password"
                        value={registerConfirmPassword}
                        onChange={(event) => setRegisterConfirmPassword(event.target.value)}
                      />
                    </label>
                  </div>
                  {passwordConfirmState ? (
                    <p
                      className={`field-tip ${
                        registerPassword === registerConfirmPassword ? 'success' : 'error'
                      }`}
                    >
                      {passwordConfirmState}
                    </p>
                  ) : null}
                  <label>
                    邮箱
                    <input
                      value={registerEmail}
                      onChange={(event) => setRegisterEmail(event.target.value)}
                    />
                  </label>
                  <label>
                    地址
                    <input
                      value={registerAddress}
                      onChange={(event) => setRegisterAddress(event.target.value)}
                    />
                  </label>
                  <label>
                    紧急联系人
                    <input
                      value={registerEmergency}
                      onChange={(event) => setRegisterEmergency(event.target.value)}
                    />
                  </label>
                  <div className="login-actions">
                    <button className="primary-btn submit-btn" onClick={handleRegister}>
                      创建学员账号
                    </button>
                    <button className="ghost-btn" onClick={() => setAuthMode('login')}>
                      返回登录
                    </button>
                  </div>
                </>
              )}
            </div>
          </section>
        </main>
      </>
    )
  }

  return (
    <>
      {toastMessage ? (
        <div className="toast-stack">
          <p className={`toast ${toastType}`}>{toastMessage}</p>
        </div>
      ) : null}
      <main className="portal-page">
        {navOpen ? <div className="workspace-overlay" onClick={() => setNavOpen(false)} /> : null}
        <div className="workspace-shell">
          <aside
            className={`workspace-sidebar ${navOpen ? 'open' : ''} ${
              sidebarCollapsed ? 'collapsed' : ''
            }`}
          >
            <button
              className="sidebar-brand brand"
              onClick={() => setSidebarCollapsed((value) => !value)}
            >
              <div className="sidebar-brand-mark">
                <AppstoreOutlined />
              </div>
              <div className="brand-copy">
                <strong className="brand-name">驾培门户</strong>
              </div>
            </button>

            <div className="sidebar-summary">
              <p className="sidebar-user">
                {account.name} · {ROLE_LABELS[currentUser.role as keyof typeof ROLE_LABELS]}
              </p>
              <p className="sidebar-note">会话至 {formatDateTime(session.expiresAt)}</p>
              {account.role === USER_ROLES.STUDENT ? (
                <p className="sidebar-note">
                  报名状态：{STATUS_LABELS.enrollment[account.enrollmentStatus ?? ENROLLMENT_STATUS.PENDING]}
                </p>
              ) : null}
            </div>

            <nav className="sidebar-nav">
              {allowedTabs.map((item) => {
                return (
                  <button
                    key={item.key}
                    onClick={() => setActiveTab(item.key)}
                    className={activeTab === item.key ? 'active' : ''}
                  >
                    <span className="nav-label">
                      <i>{item.icon}</i>
                      <b>{item.label}</b>
                    </span>
                  </button>
                )
              })}
            </nav>
          </aside>

          <section className="workspace-main">
            <header className="workspace-mobilebar">
              <button className="icon-btn" onClick={() => setNavOpen((value) => !value)}>
                <MenuOutlined />
              </button>
              <div className="mobilebar-text">
                <strong>{activeTabMeta.title}</strong>
                <span>{account.name}</span>
              </div>
              <div className="mobilebar-mark">
                <AppstoreOutlined />
              </div>
            </header>
            <div className="page-wrap">
              <header className="topbar">
                <div className="topbar-left">
                  <span className="page-title">{activeTabMeta.title}</span>
                </div>
                <div className="topbar-right">
                  <button className="secondary-btn" onClick={handleRefreshToken}>
                    刷新令牌
                  </button>
                  <button className="danger-btn" onClick={handleLogout}>
                    退出登录
                  </button>
                </div>
              </header>

              <section className="page-hero">
                <h3>{activeTabMeta.title}</h3>
                <p>{activeTabMeta.description}</p>
              </section>

              {toastMessage ? (
                <p className={`field-tip ${toastType}`}>{toastMessage}</p>
              ) : null}

      <AccessGate user={currentUser} rule={activeTabRule}>
        {activeTab === 'profile' ? (
          <section className="page-stack">
            <SectionTabs
              items={[
                { key: 'overview', label: '档案概览' },
                { key: 'edit', label: '编辑资料' },
              ]}
              value={profileSection}
              onChange={(next) => setProfileSection(next as 'overview' | 'edit')}
            />

            {profileSection === 'overview' ? (
              <section className="split-panel">
                <SurfaceCard title="账号概览" subtitle="以详情卡方式集中展示当前账号状态">
                  <div className="meta-row">
                    <DotTag
                      label={ROLE_LABELS[currentUser.role as keyof typeof ROLE_LABELS]}
                      color="#1d4ed8"
                    />
                    {account.role === USER_ROLES.STUDENT ? (
                      <DotTag
                        label={`报名状态：${STATUS_LABELS.enrollment[account.enrollmentStatus ?? ENROLLMENT_STATUS.PENDING]}`}
                        color={
                          account.enrollmentStatus === ENROLLMENT_STATUS.APPROVED
                            ? '#16a34a'
                            : account.enrollmentStatus === ENROLLMENT_STATUS.REJECTED
                              ? '#dc2626'
                              : '#f59e0b'
                        }
                      />
                    ) : null}
                  </div>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <span>姓名</span>
                      <strong>{account.name}</strong>
                    </div>
                    <div className="detail-item">
                      <span>用户名</span>
                      <strong>{account.username}</strong>
                    </div>
                    <div className="detail-item">
                      <span>手机号</span>
                      <strong>{account.phone}</strong>
                    </div>
                    <div className="detail-item">
                      <span>邮箱</span>
                      <strong>{account.email || '-'}</strong>
                    </div>
                    <div className="detail-item">
                      <span>地址</span>
                      <strong>{account.address || '-'}</strong>
                    </div>
                    <div className="detail-item">
                      <span>紧急联系人</span>
                      <strong>{account.emergencyContact || '-'}</strong>
                    </div>
                  </div>
                </SurfaceCard>

                <SurfaceCard title="业务规则" subtitle="按学员 / 教练身份显示当前业务状态">
                  {account.role === USER_ROLES.STUDENT ? (
                    <>
                      <p>
                        当前分配教练：<strong>{assignedInstructorName}</strong>
                      </p>
                      <p>
                        预约入口状态：
                        <strong>
                          {account.enrollmentStatus === ENROLLMENT_STATUS.APPROVED
                            ? '可预约（审核通过）'
                            : '不可预约（待审核/已拒绝）'}
                        </strong>
                      </p>
                      {account.enrollmentStatus === ENROLLMENT_STATUS.REJECTED ? (
                        <p>拒绝原因：{account.enrollmentRejectReason || '未填写'}</p>
                      ) : null}
                    </>
                  ) : (
                    <>
                      <p>教练资质：{account.instructorQualification || '未维护'}</p>
                      <p>准教车型：{account.instructorCarTypes || '未维护'}</p>
                      <p>教龄：{account.instructorYears ?? 0} 年</p>
                    </>
                  )}
                </SurfaceCard>
              </section>
            ) : null}

            {profileSection === 'edit' ? (
              <PortalProfileEditor account={account} onSave={handleProfileSave} />
            ) : null}
          </section>
        ) : null}

        {activeTab === 'learning' ? (
          <section className="page-stack">
            <SectionTabs
              items={[
                { key: 'materials', label: '学习资料' },
                { key: 'stats', label: '学习统计' },
              ]}
              value={learningSection}
              onChange={(next) => setLearningSection(next as 'materials' | 'stats')}
            />

            {learningSection === 'materials' ? (
              <section className="split-panel">
                <SurfaceCard title="学习资料目录" subtitle="按分类筛选后选择资料，在右侧查看详情">
                  <label>
                    分类筛选
                    <select
                      value={selectedCategoryId}
                      onChange={(event) => setSelectedCategoryId(event.target.value)}
                    >
                      <option value="ALL">全部分类</option>
                      {categories.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="entity-list">
                    {filteredMaterials.map((material) => {
                      const percent =
                        selectedMaterial?.id === material.id
                          ? selectedMaterialDisplayPercent
                          : learningRecordMap.get(material.id) ?? 0
                      return (
                        <button
                          key={material.id}
                          type="button"
                          className={`list-item entity-list-item ${
                            selectedMaterial?.id === material.id ? 'selected-card' : ''
                          }`}
                          onClick={() => setSelectedMaterialId(material.id)}
                        >
                          <div>
                            <strong>{material.title}</strong>
                            <p>
                              {categoryMap.get(material.categoryId) ?? '未分类'} ·{' '}
                              {material.type === MATERIAL_TYPE.VIDEO ? '视频课' : '图文课'}
                            </p>
                            <p>当前进度：{percent}%</p>
                          </div>
                          <span className="list-item-tail">{percent === 100 ? '已完成' : '学习中'}</span>
                        </button>
                      )
                    })}
                  </div>
                </SurfaceCard>

                <SurfaceCard
                  title={selectedMaterial ? selectedMaterial.title : '资料详情'}
                  subtitle="支持图文与视频学习，打开详情后自动记录学习进度"
                >
                  {selectedMaterial ? (
                    <div className="content-detail">
                      <div className="detail-grid">
                        <div className="detail-item">
                          <span>资料分类</span>
                          <strong>{categoryMap.get(selectedMaterial.categoryId) ?? '未分类'}</strong>
                        </div>
                        <div className="detail-item">
                          <span>资料类型</span>
                          <strong>
                            {selectedMaterial.type === MATERIAL_TYPE.VIDEO ? '视频资料' : '图文资料'}
                          </strong>
                        </div>
                        <div className="detail-item">
                          <span>学习进度</span>
                          <strong>{selectedMaterialDisplayPercent}%</strong>
                        </div>
                        <div className="detail-item">
                          <span>预计时长</span>
                          <strong>
                            {selectedMaterial.durationSeconds
                              ? `${Math.ceil(selectedMaterial.durationSeconds / 60)} 分钟`
                              : '未设置'}
                          </strong>
                        </div>
                        <div className="detail-item">
                          <span>已记录时长</span>
                          <strong>{toSecondsLabel(selectedMaterialDurationSec)}</strong>
                        </div>
                        <div className="detail-item">
                          <span>最近落库</span>
                          <strong>
                            {selectedMaterialLearningRecord
                              ? formatDateTime(selectedMaterialLearningRecord.updatedAt)
                              : '暂无记录'}
                          </strong>
                        </div>
                      </div>

                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{ width: `${Math.min(selectedMaterialDisplayPercent, 100)}%` }}
                        />
                      </div>

                      {selectedMaterial.coverUrl ? (
                        <DisplayImage
                          className="material-cover"
                          src={normalizeDisplayMediaUrl(selectedMaterial.coverUrl)}
                          alt={selectedMaterial.title}
                        />
                      ) : null}

                      {selectedMaterialPreviewMode === 'video' ? (
                        <div className="media-frame">
                          {isVideoUrl(normalizeDisplayMediaUrl(selectedMaterial.content)) ? (
                            <video
                              key={selectedMaterial.id}
                              className="media-player"
                              controls
                              preload="metadata"
                              src={normalizeDisplayMediaUrl(selectedMaterial.content)}
                              onPlay={(event) => {
                                videoLastPlayTimeRef.current[selectedMaterial.id] =
                                  event.currentTarget.currentTime
                              }}
                              onPause={() => {
                                const watchedSeconds = Math.floor(
                                  videoWatchedSecondsRef.current[selectedMaterial.id] ?? selectedMaterialDurationSec,
                                )
                                const duration = selectedMaterialTargetSec
                                const percent = Math.min(100, Math.round((watchedSeconds / duration) * 100))
                                if (watchedSeconds > (videoLastSyncDurationRef.current[selectedMaterial.id] ?? selectedMaterialDurationSec)) {
                                  videoLastSyncDurationRef.current[selectedMaterial.id] = watchedSeconds
                                  videoLastSyncPercentRef.current[selectedMaterial.id] = percent
                                  syncMaterialProgress(selectedMaterial.id, percent, watchedSeconds)
                                }
                                videoLastPlayTimeRef.current[selectedMaterial.id] = 0
                              }}
                              onTimeUpdate={(event) => {
                                const player = event.currentTarget
                                const duration =
                                  Number.isFinite(player.duration) && player.duration > 0
                                    ? player.duration
                                    : selectedMaterialTargetSec
                                const lastPlayTime =
                                  videoLastPlayTimeRef.current[selectedMaterial.id] ?? player.currentTime
                                if (!player.paused && player.currentTime > lastPlayTime) {
                                  const deltaSeconds = Math.min(player.currentTime - lastPlayTime, 2)
                                  videoWatchedSecondsRef.current[selectedMaterial.id] =
                                    (videoWatchedSecondsRef.current[selectedMaterial.id] ?? selectedMaterialDurationSec) +
                                    deltaSeconds
                                }
                                videoLastPlayTimeRef.current[selectedMaterial.id] = player.currentTime
                                const watchedSeconds = Math.floor(
                                  videoWatchedSecondsRef.current[selectedMaterial.id] ?? selectedMaterialDurationSec,
                                )
                                const percent = Math.min(
                                  100,
                                  Math.round((watchedSeconds / duration) * 100),
                                )
                                const lastSynced =
                                  videoLastSyncPercentRef.current[selectedMaterial.id] ?? 0
                                const lastSyncedDuration =
                                  videoLastSyncDurationRef.current[selectedMaterial.id] ?? selectedMaterialDurationSec
                                setVideoProgressPercent(percent)
                                if (
                                  percent >= 100 ||
                                  percent - lastSynced >= 10 ||
                                  watchedSeconds - lastSyncedDuration >= 5
                                ) {
                                  videoLastSyncPercentRef.current[selectedMaterial.id] = percent
                                  videoLastSyncDurationRef.current[selectedMaterial.id] = watchedSeconds
                                  syncMaterialProgress(
                                    selectedMaterial.id,
                                    percent,
                                    watchedSeconds,
                                    percent >= 100,
                                  )
                                }
                              }}
                              onEnded={() => {
                                setVideoProgressPercent(100)
                                videoLastSyncPercentRef.current[selectedMaterial.id] = 100
                                videoWatchedSecondsRef.current[selectedMaterial.id] = Math.max(
                                  videoWatchedSecondsRef.current[selectedMaterial.id] ?? 0,
                                  selectedMaterialTargetSec,
                                )
                                videoLastSyncDurationRef.current[selectedMaterial.id] = Math.floor(
                                  videoWatchedSecondsRef.current[selectedMaterial.id] ?? selectedMaterialTargetSec,
                                )
                                videoLastPlayTimeRef.current[selectedMaterial.id] = 0
                                syncMaterialProgress(
                                  selectedMaterial.id,
                                  100,
                                  Math.max(
                                    Math.floor(videoWatchedSecondsRef.current[selectedMaterial.id] ?? 0),
                                    selectedMaterialDurationSec,
                                  ),
                                  true,
                                )
                              }}
                            />
                          ) : (
                            <DisplayVideo
                              className="media-player"
                              src={selectedMaterial.content}
                              title={selectedMaterial.title}
                            />
                          )}
                        </div>
                      ) : null}

                      {selectedMaterialPreviewMode === 'image' ? (
                        <DisplayImage
                          className="material-inline-image"
                          src={normalizeDisplayMediaUrl(selectedMaterial.content)}
                          alt={selectedMaterial.title}
                        />
                      ) : null}

                      {selectedMaterialPreviewMode === 'text' ? (
                        <article className="article-viewer">
                          {(() => {
                            const mediaUrls = extractMediaUrls(selectedMaterial.content)
                            const articleText = mediaUrls.reduce(
                              (text, url) => text.replace(url, '').trim(),
                              selectedMaterial.content,
                            )

                            return (
                              <>
                                <p>{articleText || '当前资料暂无详细正文。'}</p>
                                {mediaUrls.length ? (
                                  <div className="article-media-list">
                                    {mediaUrls.map((url) =>
                                      isVideoUrl(url) ? (
                                        <video
                                          key={url}
                                            className="article-media-video"
                                            controls
                                            preload="metadata"
                                          src={normalizeDisplayMediaUrl(url)}
                                        />
                                      ) : (
                                        <DisplayImage
                                          key={url}
                                          className="article-media-image"
                                          src={normalizeDisplayMediaUrl(url)}
                                          alt={selectedMaterial.title}
                                        />
                                      ),
                                    )}
                                  </div>
                                ) : null}
                              </>
                            )
                          })()}
                        </article>
                      ) : null}

                      {selectedMaterialPreviewMode === 'video' ? (
                        <p className="helper-text">
                          视频课程会根据实际播放时长自动统计学习百分比，无需手动点击完成。
                          当前已播放并记录 {toSecondsLabel(selectedMaterialDurationSec)}。
                        </p>
                      ) : (
                        <p className="helper-text">
                          图文课程会按照页面可见停留时长自动统计。当前已学习{' '}
                          {toSecondsLabel(
                            Math.min(selectedMaterialDurationSec + textLearningSeconds, selectedMaterialTargetSec),
                          )}
                          ，还需{' '}
                          {toSecondsLabel(
                            Math.max(
                              selectedMaterialTargetSec -
                                Math.min(
                                  selectedMaterialDurationSec + textLearningSeconds,
                                  selectedMaterialTargetSec,
                                ),
                              0,
                            ),
                          )}
                          完成本资料。
                        </p>
                      )}
                      {learningSyncStatus ? <p className="helper-text strong-tip">{learningSyncStatus}</p> : null}
                    </div>
                  ) : (
                    <div className="empty-panel">
                      <strong>请选择学习资料</strong>
                      <p>从左侧目录选择一份资料后，可在这里查看正文、视频和学习进度。</p>
                    </div>
                  )}
                </SurfaceCard>
              </section>
            ) : null}

            {learningSection === 'stats' ? (
              <SurfaceCard title="学习统计" subtitle="学习轨迹单独展示">
                <p>已完成资料：{effectiveLearningRecords.filter((item) => item.completed).length}</p>
                <p>
                  累计学习时长：
                  {toSecondsLabel(
                    effectiveLearningRecords.reduce((sum, item) => sum + item.durationSec, 0),
                  )}
                </p>
                <p>学习记录条数：{effectiveLearningRecords.length}</p>
                {learningSyncStatus ? <p className="helper-text strong-tip">{learningSyncStatus}</p> : null}
              </SurfaceCard>
            ) : null}
          </section>
        ) : null}

        {activeTab === 'practice' ? (
          <section className="page-stack">
            <SectionTabs
              items={[
                { key: 'practice', label: '开始刷题' },
                { key: 'history', label: '刷题结果' },
              ]}
              value={practiceSection}
              onChange={(next) => setPracticeSection(next as 'practice' | 'history')}
            />

            {practiceSection === 'practice' ? (
              <SurfaceCard title="刷题模式" subtitle="提交后立即回显正确答案与解析">
                <div className="compact-toolbar">
                  <label>
                    题目分类
                    <select
                      value={selectedPracticeCategoryId}
                      onChange={(event) => setSelectedPracticeCategoryId(event.target.value)}
                    >
                      <option value="ALL">全部分类</option>
                      {categories.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    练习模式
                    <select
                      value={practiceMode}
                      onChange={(event) => setPracticeMode(event.target.value as PracticeMode)}
                    >
                      <option value={PRACTICE_MODE.SEQUENTIAL}>顺序刷题</option>
                      <option value={PRACTICE_MODE.RANDOM}>随机刷题</option>
                      <option value={PRACTICE_MODE.WRONG_ONLY}>错题重练</option>
                    </select>
                  </label>
                  <button type="button" onClick={startPractice}>
                    开始刷题
                  </button>
                </div>

                {practiceMessage ? <p className="helper-text strong-tip">{practiceMessage}</p> : null}

                {practiceCurrent ? (
                  <div className="question-card">
                    <div className="question-head">
                      <p>
                        第 {practiceIndex + 1} / {practiceQuestions.length} 题
                      </p>
                      <span>{practiceCurrent.type === QUESTION_TYPE.MULTI ? '多选题' : '单选/判断题'}</span>
                    </div>
                    <h4>{practiceCurrent.stem}</h4>
                    {practiceCurrent.imageUrl ? (
                      <DisplayImage
                        className="question-media"
                        src={normalizeDisplayMediaUrl(practiceCurrent.imageUrl)}
                        alt={practiceCurrent.stem}
                      />
                    ) : null}
                    <ul className="option-list">
                      {practiceCurrent.options.map((option, index) => {
                        const isSubmitted =
                          practiceFeedback?.submittedQuestionId === practiceCurrent.id
                        const isCorrectAnswer =
                          practiceFeedback?.correctAnswers.includes(index) ?? false
                        const isSelected = practiceAnswers.includes(index)
                        const optionClass = isSubmitted
                          ? isCorrectAnswer
                            ? 'correct'
                            : isSelected
                              ? 'wrong'
                              : ''
                          : isSelected
                            ? 'selected'
                            : ''

                        return (
                          <li key={`${practiceCurrent.id}_${index}`}>
                            <label className={`option-item ${optionClass}`}>
                              <input
                                type={practiceCurrent.type === QUESTION_TYPE.MULTI ? 'checkbox' : 'radio'}
                                checked={isSelected}
                                onChange={() => togglePracticeAnswer(index)}
                              />
                              <span className="option-index">{ANSWER_LABELS[index] ?? index + 1}</span>
                              <span>{option}</span>
                            </label>
                          </li>
                        )
                      })}
                    </ul>
                    <div className="actions-row">
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={prevPracticeQuestion}
                        disabled={practiceIndex === 0}
                      >
                        上一题
                      </button>
                      <button type="button" onClick={submitPractice}>
                        提交本题
                      </button>
                      <button type="button" className="secondary-btn" onClick={nextPracticeQuestion}>
                        下一题
                      </button>
                    </div>

                    {practiceFeedback?.submittedQuestionId === practiceCurrent.id ? (
                      <div
                        className={`answer-feedback ${
                          practiceFeedback.isCorrect ? 'answer-feedback-success' : 'answer-feedback-error'
                        }`}
                      >
                        <strong>{practiceFeedback.isCorrect ? '回答正确' : '回答错误'}</strong>
                        <p>正确答案：{formatAnswerLabels(practiceFeedback.correctAnswers)}</p>
                        <p>你的答案：{formatAnswerLabels(practiceAnswers)}</p>
                        <p>题目解析：{practiceFeedback.explanation || '暂无解析'}</p>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <div className="empty-panel">
                    <strong>尚未开始刷题</strong>
                    <p>选择练习模式后开始刷题，提交本题后会自动显示正确答案和解析。</p>
                  </div>
                )}
              </SurfaceCard>
            ) : null}

            {practiceSection === 'history' ? (
              <section className="split-panel">
                <SurfaceCard title="刷题概况" subtitle="查看累计练习与错题沉淀情况">
                  <div className="detail-grid">
                    <div className="detail-item">
                      <span>累计刷题记录</span>
                      <strong>{practiceRecords.length}</strong>
                    </div>
                    <div className="detail-item">
                      <span>错题数量</span>
                      <strong>{wrongQuestions.length}</strong>
                    </div>
                    <div className="detail-item">
                      <span>最近一次刷题</span>
                      <strong>
                        {practiceRecords[0] ? formatDateTime(practiceRecords[0].createdAt) : '暂无'}
                      </strong>
                    </div>
                  </div>
                </SurfaceCard>

                <SurfaceCard title="错题本" subtitle="在记录页可查看每道错题的详细信息">
                  <ul className="plain-list">
                    {wrongQuestions.slice(0, 6).map((item) => (
                      <li key={item.id}>
                        {item.stem} · 正确答案 {formatAnswerLabels(item.correctAnswers)}
                      </li>
                    ))}
                    {!wrongQuestions.length ? <li>当前没有错题。</li> : null}
                  </ul>
                </SurfaceCard>
              </section>
            ) : null}
          </section>
        ) : null}

        {activeTab === 'exam' ? (
          <section className="page-stack">
            <SectionTabs
              items={[
                { key: 'exam', label: '当前考试' },
                { key: 'history', label: '历史结果' },
              ]}
              value={examSection}
              onChange={(next) => setExamSection(next as 'exam' | 'history')}
            />

            {examSection === 'exam' ? (
              <SurfaceCard title="模拟考试" subtitle={`通过线：${passScore} 分`}>
                {!examBundle ? (
                  <div className="empty-panel">
                    <strong>当前没有进行中的考试</strong>
                    <p>开始考试后将自动生成试卷、倒计时并在交卷后进入历史结果页。</p>
                    <div className="actions-row">
                      <button type="button" onClick={startExam}>
                        开始模拟考试
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p>
                      倒计时：<strong>{toSecondsLabel(examRemainingSeconds)}</strong>
                    </p>
                    <p>
                      第 {examQuestionIndex + 1}/{examQuestions.length} 题
                    </p>

                    {examCurrent ? (
                      <div className="question-card">
                        <div className="question-head">
                          <p>{examCurrent.type === QUESTION_TYPE.MULTI ? '多选题' : '单选/判断题'}</p>
                          <span>正确答案在交卷后按成绩判定</span>
                        </div>
                        <h4>{examCurrent.stem}</h4>
                        {examCurrent.imageUrl ? (
                          <DisplayImage
                            className="question-media"
                            src={normalizeDisplayMediaUrl(examCurrent.imageUrl)}
                            alt={examCurrent.stem}
                          />
                        ) : null}
                        <ul className="option-list">
                          {examCurrent.options.map((option, index) => {
                            const selected = examAnswersByQuestion[examCurrent.id] ?? []
                            return (
                              <li key={`${examCurrent.id}_${index}`}>
                                <label className={`option-item ${selected.includes(index) ? 'selected' : ''}`}>
                                  <input
                                    type={examCurrent.type === QUESTION_TYPE.MULTI ? 'checkbox' : 'radio'}
                                    checked={selected.includes(index)}
                                    onChange={() => toggleExamAnswer(index)}
                                  />
                                  <span className="option-index">{ANSWER_LABELS[index] ?? index + 1}</span>
                                  <span>{option}</span>
                                </label>
                              </li>
                            )
                          })}
                        </ul>
                      </div>
                    ) : null}

                    <div className="actions-row">
                      <button onClick={() => moveExamQuestion('prev')}>上一题</button>
                      <button onClick={() => moveExamQuestion('next')}>下一题</button>
                      <button onClick={() => submitExamPaper(false)}>交卷</button>
                    </div>
                  </>
                )}
              </SurfaceCard>
            ) : null}

            {examSection === 'history' ? (
              <SurfaceCard title="考试结果" subtitle="支持超时自动交卷，不可重复交卷">
                {examResult ? (
                  <>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <span>成绩</span>
                        <strong>{examResult.score} / 100</strong>
                      </div>
                      <div className="detail-item">
                        <span>判定</span>
                        <strong>{examResult.passed ? '通过' : '未通过'}</strong>
                      </div>
                      <div className="detail-item">
                        <span>正确题数</span>
                        <strong>
                          {examResult.correctCount}/{examResult.totalCount}
                        </strong>
                      </div>
                      <div className="detail-item">
                        <span>交卷方式</span>
                        <strong>{examResult.timeout ? '超时自动交卷' : '主动交卷'}</strong>
                      </div>
                    </div>
                    <p className="helper-text">交卷时间：{formatDateTime(examResult.submittedAt)}</p>
                  </>
                ) : (
                  <ul className="plain-list">
                    {examRecords.map((item) => (
                      <li key={item.id}>
                        {formatDateTime(item.submittedAt)} - {item.score} 分 -
                        {item.passed ? '通过' : '未通过'}
                      </li>
                    ))}
                    {!examRecords.length ? <li>暂无历史考试记录。</li> : null}
                  </ul>
                )}
              </SurfaceCard>
            ) : null}
          </section>
        ) : null}

        {activeTab === 'records' ? (
          <section className="page-stack">
            <SectionTabs
              items={[
                { key: 'learning', label: '学习与考试' },
                { key: 'wrong', label: '错题与规则' },
              ]}
              value={recordsSection}
              onChange={(next) => setRecordsSection(next as 'learning' | 'wrong')}
            />

            {recordsSection === 'learning' ? (
              <SurfaceCard title="学习与考试历史" subtitle="学习进度、考试记录沉淀">
                <h4>学习记录</h4>
                <ul>
                  {effectiveLearningRecords.map((item) => (
                    <li key={item.id}>
                      资料 {item.materialId}：{item.progressPercent}% / 已记录 {toSecondsLabel(item.durationSec)}
                      （{formatDateTime(item.updatedAt)}）
                    </li>
                  ))}
                </ul>

                <h4>考试记录</h4>
                <ul>
                  {examRecords.map((item) => (
                    <li key={item.id}>
                      {formatDateTime(item.submittedAt)} - {item.score} 分 -
                      {item.passed ? '通过' : '未通过'}
                    </li>
                  ))}
                </ul>
              </SurfaceCard>
            ) : null}

            {recordsSection === 'wrong' ? (
              <section className="split-panel">
                <SurfaceCard title="错题目录" subtitle="点击错题后在右侧查看答案、解析和配图">
                  <div className="entity-list">
                    {wrongQuestions.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`list-item entity-list-item ${
                          selectedWrongQuestion?.id === item.id ? 'selected-card' : ''
                        }`}
                        onClick={() => setSelectedWrongQuestionId(item.id)}
                      >
                        <div>
                          <strong>{item.stem}</strong>
                          <p>正确答案：{formatAnswerLabels(item.correctAnswers)}</p>
                        </div>
                      </button>
                    ))}
                    {!wrongQuestions.length ? (
                      <div className="empty-panel">
                        <strong>当前没有错题</strong>
                        <p>完成刷题或模拟考后，答错题目会自动沉淀到这里。</p>
                      </div>
                    ) : null}
                  </div>
                </SurfaceCard>

                <SurfaceCard title="错题详情" subtitle="展示题干、选项、正确答案和解析">
                  {selectedWrongQuestion ? (
                    <div className="content-detail">
                      <div className="detail-grid">
                        <div className="detail-item">
                          <span>题型</span>
                          <strong>
                            {selectedWrongQuestion.type === QUESTION_TYPE.MULTI
                              ? '多选题'
                              : selectedWrongQuestion.type === QUESTION_TYPE.JUDGE
                                ? '判断题'
                                : '单选题'}
                          </strong>
                        </div>
                        <div className="detail-item">
                          <span>难度</span>
                          <strong>{selectedWrongQuestion.difficulty} 星</strong>
                        </div>
                        <div className="detail-item">
                          <span>正确答案</span>
                          <strong>{formatAnswerLabels(selectedWrongQuestion.correctAnswers)}</strong>
                        </div>
                        <div className="detail-item">
                          <span>题目状态</span>
                          <strong>{selectedWrongQuestion.enabled ? '启用中' : '已停用'}</strong>
                        </div>
                      </div>

                      <div className="question-card">
                        <h4>{selectedWrongQuestion.stem}</h4>
                        {selectedWrongQuestion.imageUrl ? (
                          <DisplayImage
                            className="material-inline-image"
                            src={normalizeDisplayMediaUrl(selectedWrongQuestion.imageUrl)}
                            alt={selectedWrongQuestion.stem}
                          />
                        ) : null}
                        <ul className="option-list">
                          {selectedWrongQuestion.options.map((option, index) => (
                            <li key={`${selectedWrongQuestion.id}_${index}`}>
                              <div
                                className={`option-item ${
                                  selectedWrongQuestion.correctAnswers.includes(index) ? 'correct' : ''
                                }`}
                              >
                                <span className="option-index">{ANSWER_LABELS[index] ?? index + 1}</span>
                                <span>{option}</span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="answer-feedback answer-feedback-success">
                        <strong>题目解析</strong>
                        <p>{selectedWrongQuestion.explanation || '暂无解析'}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="empty-panel">
                      <strong>请选择错题</strong>
                      <p>从左侧选择一条错题后，可在这里查看详细内容。</p>
                    </div>
                  )}
                </SurfaceCard>
              </section>
            ) : null}
          </section>
        ) : null}

        {activeTab === 'schedule' ? (
          <section className="page-stack">
            <SectionTabs
              items={
                account.role === USER_ROLES.STUDENT
                  ? [
                      { key: 'available', label: '可预约排班' },
                      { key: 'mine', label: '我的预约' },
                    ]
                  : [
                      { key: 'available', label: '排班发布' },
                      { key: 'mine', label: '预约审核' },
                    ]
              }
              value={scheduleSection}
              onChange={(next) => setScheduleSection(next as 'available' | 'mine')}
            />

            {account.role === USER_ROLES.STUDENT ? (
              <>
                {scheduleSection === 'available' ? (
                  <SurfaceCard title="可预约排班" subtitle="仅报名审核通过且已分配教练的学员可预约对应排班">
                    <p>
                      报名状态：
                      {STATUS_LABELS.enrollment[
                        account.enrollmentStatus ?? ENROLLMENT_STATUS.PENDING
                      ]}
                    </p>
                    <p>当前教练：{assignedInstructorName}</p>
                    {!account.assignedInstructorId ? (
                      <div className="empty-panel">
                        <strong>当前还未分配教练</strong>
                        <p>管理员为你分配教练后，这里会显示该教练可预约的排班。</p>
                      </div>
                    ) : null}
                    <ul>
                      {schedules.map((schedule) => {
                        const disabledReason = getScheduleDisabledReason(schedule, account)
                        return (
                          <li key={schedule.id} className="list-item">
                            <div>
                              <strong>{getScheduleSummary(schedule)}</strong>
                              <p>
                                预约数：{schedule.reservedCount}/{schedule.maxStudentCount}
                              </p>
                              <p>
                                预约模式：{schedule.autoConfirm ? '自动确认' : '教练手动确认'}
                              </p>
                              {disabledReason ? <p className="helper-text">{disabledReason}</p> : null}
                            </div>
                            <div className="actions-column">
                              <DotTag
                                label={
                                  isFutureTime(schedule.startTime)
                                    ? STATUS_LABELS.schedule[schedule.scheduleStatus]
                                    : '已过期'
                                }
                                color={
                                  isFutureTime(schedule.startTime)
                                    ? scheduleStatusColor(schedule.scheduleStatus)
                                    : '#94a3b8'
                                }
                              />
                              <button
                                onClick={() => handleBookSchedule(schedule.id)}
                                disabled={Boolean(disabledReason)}
                              >
                                立即预约
                              </button>
                            </div>
                          </li>
                        )
                      })}
                      {account.assignedInstructorId && !schedules.length ? (
                        <li className="empty-panel">
                          <strong>当前没有可预约排班</strong>
                          <p>已按你的分配教练筛选排班，等教练发布新的训练时段后可在这里预约。</p>
                        </li>
                      ) : null}
                    </ul>
                  </SurfaceCard>
                ) : null}

                {scheduleSection === 'mine' ? (
                  <section className="split-panel">
                    <SurfaceCard title="我的预约" subtitle="列表与取消操作拆开，输入时不再拖慢整页">
                      <ul>
                        {studentAppointments.map((item) => {
                          const schedule = scheduleMap.get(item.scheduleId)
                          return (
                            <li
                              key={item.id}
                              className={`list-item ${selectedStudentAppointment?.id === item.id ? 'selected-card' : ''}`}
                              onClick={() => setSelectedStudentAppointmentId(item.id)}
                            >
                              <div>
                                <strong>
                                  {schedule ? getScheduleSummary(schedule) : `排班 ${item.scheduleId}`}
                                </strong>
                                <p>预约创建：{formatDateTime(item.createdAt)}</p>
                              </div>
                              <div className="actions-column">
                                <DotTag
                                  label={STATUS_LABELS.appointment[item.status]}
                                  color={appointmentStatusColor(item.status)}
                                />
                              </div>
                            </li>
                          )
                        })}
                      </ul>
                    </SurfaceCard>
                    <StudentAppointmentCancelEditor
                      appointment={selectedStudentAppointment}
                      summary={
                        selectedStudentAppointment && scheduleMap.get(selectedStudentAppointment.scheduleId)
                          ? getScheduleSummary(scheduleMap.get(selectedStudentAppointment.scheduleId)!)
                          : selectedStudentAppointment?.scheduleId ?? ''
                      }
                      canCancel={
                        selectedStudentAppointment ? canCancelAppointment(selectedStudentAppointment) : false
                      }
                      onCancel={handleCancelAppointment}
                    />
                  </section>
                ) : null}
              </>
            ) : (
              <>
                {scheduleSection === 'available' ? (
                  <section className="split-panel">
                    <InstructorScheduleEditor
                      vehicles={availableScheduleVehicles}
                      onCreate={handleCreateSchedule}
                    />
                    <SurfaceCard title="我的排班" subtitle="排班结果按列表展示，和录入区分离">
                      <ul>
                        {instructorSchedules.map((schedule) => {
                          const canDeleteSchedule =
                            isFutureTime(schedule.startTime) && schedule.reservedCount === 0
                          return (
                            <li key={schedule.id} className="list-item">
                              <div>
                                <strong>{getScheduleSummary(schedule)}</strong>
                                <p>
                                  {STATUS_LABELS.schedule[schedule.scheduleStatus]} / {schedule.reservedCount}/
                                  {schedule.maxStudentCount}
                                </p>
                                {!isFutureTime(schedule.startTime) ? (
                                  <p className="helper-text">已开始或过期排班不能删除</p>
                                ) : schedule.reservedCount > 0 ? (
                                  <p className="helper-text">已有预约记录，不能删除，可关闭排班</p>
                                ) : null}
                              </div>
                              <div className="actions-column">
                                <DotTag
                                  label={
                                    isFutureTime(schedule.startTime)
                                      ? STATUS_LABELS.schedule[schedule.scheduleStatus]
                                      : '已过期'
                                  }
                                  color={
                                    isFutureTime(schedule.startTime)
                                      ? scheduleStatusColor(schedule.scheduleStatus)
                                      : '#94a3b8'
                                  }
                                />
                                <button
                                  type="button"
                                  className="secondary-btn"
                                  disabled={!canDeleteSchedule}
                                  onClick={() => handleDeleteSchedule(schedule)}
                                >
                                  删除排班
                                </button>
                              </div>
                            </li>
                          )
                        })}
                      </ul>
                    </SurfaceCard>
                  </section>
                ) : null}

                {scheduleSection === 'mine' ? (
                  <section className="split-panel">
                    <SurfaceCard title="预约列表" subtitle="选中预约后在右侧审核或取消">
                      <ul>
                        {instructorAppointments.map((item) => {
                          const schedule = scheduleMap.get(item.scheduleId)
                          const studentName = studentMap.get(item.studentId)?.name ?? item.studentId
                          return (
                            <li
                              key={item.id}
                              className={`list-item ${selectedInstructorAppointment?.id === item.id ? 'selected-card' : ''}`}
                              onClick={() => setSelectedInstructorAppointmentId(item.id)}
                            >
                              <div>
                                <strong>{studentName}</strong>
                                <p>
                                  {schedule ? getScheduleSummary(schedule) : `排班 ${item.scheduleId}`}
                                </p>
                              </div>
                              <div className="actions-column">
                                <DotTag
                                  label={STATUS_LABELS.appointment[item.status]}
                                  color={appointmentStatusColor(item.status)}
                                />
                              </div>
                            </li>
                          )
                        })}
                      </ul>
                    </SurfaceCard>
                    <InstructorAppointmentReviewEditor
                      appointment={selectedInstructorAppointment}
                      summary={
                        selectedInstructorAppointment && scheduleMap.get(selectedInstructorAppointment.scheduleId)
                          ? getScheduleSummary(scheduleMap.get(selectedInstructorAppointment.scheduleId)!)
                          : selectedInstructorAppointment?.scheduleId ?? ''
                      }
                      studentName={
                        selectedInstructorAppointment
                          ? studentMap.get(selectedInstructorAppointment.studentId)?.name ?? selectedInstructorAppointment.studentId
                          : ''
                      }
                      onReview={handleReviewAppointment}
                      onCancel={handleCancelAppointment}
                      canCancel={
                        selectedInstructorAppointment ? canCancelAppointment(selectedInstructorAppointment) : false
                      }
                    />
                  </section>
                ) : null}
              </>
            )}
          </section>
        ) : null}

        {activeTab === 'students' ? (
          <section className="page-stack">
            <SurfaceCard title="我的学员" subtitle="仅展示已分配给当前教练的学员">
              <div className="detail-grid">
                <div className="detail-item">
                  <span>学员总数</span>
                  <strong>{students.length}</strong>
                </div>
                <div className="detail-item">
                  <span>审核通过</span>
                  <strong>
                    {students.filter((item) => item.enrollmentStatus === ENROLLMENT_STATUS.APPROVED).length}
                  </strong>
                </div>
                <div className="detail-item">
                  <span>待审核/已拒绝</span>
                  <strong>
                    {students.filter((item) => item.enrollmentStatus !== ENROLLMENT_STATUS.APPROVED).length}
                  </strong>
                </div>
              </div>

              <ul>
                {students.map((student) => (
                  <li key={student.id} className="list-item">
                    <div>
                      <strong>{student.name}</strong>
                      <p>
                        {student.phone || '未留手机号'} · {student.email || '未留邮箱'}
                      </p>
                      <p>紧急联系人：{student.emergencyContact || '-'}</p>
                    </div>
                    <div className="actions-column">
                      <DotTag
                        label={STATUS_LABELS.enrollment[
                          student.enrollmentStatus ?? ENROLLMENT_STATUS.PENDING
                        ]}
                        color={
                          student.enrollmentStatus === ENROLLMENT_STATUS.APPROVED
                            ? '#16a34a'
                            : student.enrollmentStatus === ENROLLMENT_STATUS.REJECTED
                              ? '#dc2626'
                              : '#f59e0b'
                        }
                      />
                    </div>
                  </li>
                ))}
                {!students.length ? (
                  <li className="empty-panel">
                    <strong>暂无分配学员</strong>
                    <p>管理员完成学员分配后会出现在这里。</p>
                  </li>
                ) : null}
              </ul>
            </SurfaceCard>
          </section>
        ) : null}

        {activeTab === 'training' ? (
          <section className="page-stack">
            <SectionTabs
              items={
                account.role === USER_ROLES.STUDENT
                  ? [
                      { key: 'progress', label: '学时进度' },
                      { key: 'evaluation', label: '预约评价' },
                    ]
                  : [
                      { key: 'progress', label: '训练记录' },
                      { key: 'evaluation', label: '评价统计' },
                    ]
              }
              value={trainingSection}
              onChange={(next) => setTrainingSection(next as 'progress' | 'evaluation')}
            />

            {account.role === USER_ROLES.STUDENT ? (
              <>
                {trainingSection === 'progress' ? (
                  <SurfaceCard title="学时进度" subtitle="科目二/科目三与总学时可视化">
                    <p>科目二学时：{studentTrainingProgress?.subjectTwoHours ?? 0}</p>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(
                            ((studentTrainingProgress?.subjectTwoHours ?? 0) / 20) * 100,
                            100,
                          )}%`,
                        }}
                      />
                    </div>
                    <p>科目三学时：{studentTrainingProgress?.subjectThreeHours ?? 0}</p>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(
                            ((studentTrainingProgress?.subjectThreeHours ?? 0) / 20) * 100,
                            100,
                          )}%`,
                        }}
                      />
                    </div>
                    <p>总学时：{studentTrainingProgress?.totalHours ?? 0}</p>
                    <p>训练记录数：{studentTrainingProgress?.recordCount ?? 0}</p>
                    <p>训练明细条数：{studentTrainingRecords.length}</p>
                    <p>
                      最近更新时间：
                      {studentTrainingProgress
                        ? formatDateTime(studentTrainingProgress.updatedAt)
                        : '暂无'}
                    </p>
                  </SurfaceCard>
                ) : null}

                {trainingSection === 'evaluation' ? (
                  <section className="split-panel">
                    <SurfaceCard title="可评价预约" subtitle="列表与评价表单分离，减少输入卡顿">
                      <ul>
                        {studentCompletedAppointments.map((item) => {
                          const schedule = scheduleMap.get(item.scheduleId)
                          const evaluation = studentEvaluationMap.get(item.id) as
                            | TrainingEvaluation
                            | undefined
                          return (
                            <li
                              key={item.id}
                              className={`list-item ${selectedStudentEvaluationAppointment?.id === item.id ? 'selected-card' : ''}`}
                              onClick={() => setSelectedStudentEvaluationId(item.id)}
                            >
                              <div>
                                <strong>
                                  {schedule ? getScheduleSummary(schedule) : `排班 ${item.scheduleId}`}
                                </strong>
                                <p>{evaluation ? '已评价' : '待评价'}</p>
                              </div>
                              <div className="actions-column">
                                <DotTag
                                  label={evaluation ? '已评价' : '未评价'}
                                  color={evaluation ? '#16a34a' : '#f59e0b'}
                                />
                              </div>
                            </li>
                          )
                        })}
                      </ul>
                    </SurfaceCard>
                    <StudentEvaluationEditor
                      appointment={selectedStudentEvaluationAppointment}
                      scheduleSummary={
                        selectedStudentEvaluationAppointment && scheduleMap.get(selectedStudentEvaluationAppointment.scheduleId)
                          ? getScheduleSummary(scheduleMap.get(selectedStudentEvaluationAppointment.scheduleId)!)
                          : selectedStudentEvaluationAppointment?.scheduleId ?? ''
                      }
                      evaluation={
                        selectedStudentEvaluationAppointment
                          ? (studentEvaluationMap.get(selectedStudentEvaluationAppointment.id) as TrainingEvaluation | undefined)
                          : undefined
                      }
                      onSubmit={handleSubmitTrainingEvaluation}
                    />
                  </section>
                ) : null}
              </>
            ) : (
              <>
                {trainingSection === 'progress' ? (
                  <section className="split-panel">
                    <SurfaceCard title="待提交预约" subtitle="左侧选中预约，右侧单独录入训练记录">
                      <ul>
                        {instructorPendingRecordAppointments.map((item) => {
                          const schedule = scheduleMap.get(item.scheduleId)
                          const studentName = studentMap.get(item.studentId)?.name ?? item.studentId
                          return (
                            <li
                              key={item.id}
                              className={`list-item ${selectedInstructorRecordAppointment?.id === item.id ? 'selected-card' : ''}`}
                              onClick={() => setSelectedInstructorRecordId(item.id)}
                            >
                              <div>
                                <strong>{studentName}</strong>
                                <p>
                                  {schedule ? getScheduleSummary(schedule) : `排班 ${item.scheduleId}`}
                                </p>
                              </div>
                            </li>
                          )
                        })}
                      </ul>
                    </SurfaceCard>
                    <InstructorTrainingRecordEditor
                      appointment={selectedInstructorRecordAppointment}
                      scheduleSummary={
                        selectedInstructorRecordAppointment && scheduleMap.get(selectedInstructorRecordAppointment.scheduleId)
                          ? getScheduleSummary(scheduleMap.get(selectedInstructorRecordAppointment.scheduleId)!)
                          : selectedInstructorRecordAppointment?.scheduleId ?? ''
                      }
                      studentName={
                        selectedInstructorRecordAppointment
                          ? studentMap.get(selectedInstructorRecordAppointment.studentId)?.name ?? selectedInstructorRecordAppointment.studentId
                          : ''
                      }
                      onSubmit={handleSubmitTrainingRecord}
                    />
                  </section>
                ) : null}

                {trainingSection === 'evaluation' ? (
                  <SurfaceCard title="评价趋势与历史记录" subtitle="查看历史评价与平均分趋势">
                    <p>评价总数：{instructorEvaluationStats?.totalCount ?? 0}</p>
                    <p>综合均分：{instructorEvaluationStats?.averageScore ?? 0}</p>
                    <p>
                      教学/车辆/服务均分：{instructorEvaluationStats?.averageTeaching ?? 0} /{' '}
                      {instructorEvaluationStats?.averageVehicle ?? 0} /{' '}
                      {instructorEvaluationStats?.averageService ?? 0}
                    </p>

                    <h4>月度趋势</h4>
                    <ul>
                      {(instructorEvaluationStats?.trend ?? []).map((item) => (
                        <li key={item.month}>
                          {item.month}：均分 {item.averageScore}（{item.count} 条）
                        </li>
                      ))}
                    </ul>

                    <h4>评价明细</h4>
                    <ul>
                      {instructorTrainingEvaluations.map((item) => (
                        <li key={item.id}>
                          {formatDateTime(item.createdAt)} - 综合 {item.averageScore} -
                          {item.comment || '无'}
                        </li>
                      ))}
                    </ul>

                    <h4>训练记录</h4>
                    <ul>
                      {instructorTrainingRecords.map((item) => (
                        <li key={item.id}>
                          {formatDateTime(item.createdAt)} - {item.subject} - 新增学时 {item.addedHours}
                        </li>
                      ))}
                    </ul>
                  </SurfaceCard>
                ) : null}
              </>
            )}
          </section>
        ) : null}

        {activeTab === 'notice' ? (
          <section className="page-stack">
            <SectionTabs
              items={
                isRestrictedStudent
                  ? [{ key: 'notices', label: '公告中心' }]
                  : [
                      { key: 'notices', label: '公告中心' },
                      { key: 'messages', label: '消息中心' },
                    ]
              }
              value={noticeSection}
              onChange={(next) => setNoticeSection(next as 'notices' | 'messages')}
            />

            {noticeSection === 'notices' ? (
              <section className="split-panel">
                <SurfaceCard title="公告列表" subtitle="按发布时间查看当前角色可见公告">
                  <div className="detail-grid">
                    <div className="detail-item">
                      <span>当前角色</span>
                      <strong>{ROLE_LABELS[account.role as keyof typeof ROLE_LABELS]}</strong>
                    </div>
                    <div className="detail-item">
                      <span>公告数量</span>
                      <strong>{noticesForRole.length}</strong>
                    </div>
                  </div>
                  {isRestrictedStudent ? (
                    <p className="helper-text">当前报名尚未审核通过，系统仅开放账号档案与公告查看。</p>
                  ) : null}
                  <ul className="entity-list">
                    {noticesForRole.map((notice) => (
                      <li key={notice.id}>
                        <button
                          type="button"
                          className={`list-item entity-list-item ${
                            selectedNotice?.id === notice.id ? 'selected-card' : ''
                          }`}
                          onClick={() => setSelectedNoticeId(notice.id)}
                        >
                          <div>
                            <strong>{notice.title}</strong>
                            <p>
                              {notice.publishedAt ? formatDateTime(notice.publishedAt) : '未发布'} ·
                              目标角色 {notice.targetRoles.join('、') || '全部'}
                            </p>
                          </div>
                        </button>
                      </li>
                    ))}
                    {!noticesForRole.length ? (
                      <div className="empty-panel">
                        <strong>当前没有公告</strong>
                        <p>管理员发布公告后会显示在这里。</p>
                      </div>
                    ) : null}
                  </ul>
                </SurfaceCard>

                <SurfaceCard
                  title={selectedNotice?.title ?? '公告详情'}
                  subtitle="右侧查看完整公告内容、发布时间和适用角色"
                >
                  {selectedNotice ? (
                    <div className="content-detail">
                      <div className="detail-grid">
                        <div className="detail-item">
                          <span>发布时间</span>
                          <strong>
                            {selectedNotice.publishedAt
                              ? formatDateTime(selectedNotice.publishedAt)
                              : '未发布'}
                          </strong>
                        </div>
                        <div className="detail-item">
                          <span>适用角色</span>
                          <strong>{selectedNotice.targetRoles.join('、') || '全部角色'}</strong>
                        </div>
                      </div>
                      <article className="article-viewer">
                        {selectedNotice.content || '当前公告暂无详细内容。'}
                      </article>
                    </div>
                  ) : (
                    <div className="empty-panel">
                      <strong>请选择公告</strong>
                      <p>从左侧选择一条公告后查看完整内容。</p>
                    </div>
                  )}
                </SurfaceCard>
              </section>
            ) : null}

            {noticeSection === 'messages' ? (
              <section className="split-panel">
                <SurfaceCard title="消息列表" subtitle="未读、已读和轮询状态统一展示">
                  <div className="detail-grid">
                    <div className="detail-item">
                      <span>未读消息</span>
                      <strong>{unreadMessageCount}</strong>
                    </div>
                    <div className="detail-item">
                      <span>连接状态</span>
                      <strong>{wsConnected ? 'WebSocket 在线' : '轮询兜底中'}</strong>
                    </div>
                  </div>
                  <div className="actions-row">
                    <DotTag
                      label={wsConnected ? 'WebSocket 在线' : 'WebSocket 断开'}
                      color={wsConnected ? '#16a34a' : '#dc2626'}
                    />
                    <button onClick={() => setWsConnected((value) => !value)}>
                      {wsConnected ? '模拟断开（启用轮询）' : '恢复 WebSocket'}
                    </button>
                    <button className="secondary-btn" onClick={handleMarkAllMessageRead}>
                      全部标记已读
                    </button>
                  </div>
                  <p className="helper-text">
                    {wsConnected
                      ? '当前使用实时消息通道。'
                      : `${Math.round(messagePollIntervalMs / 1000)} 秒轮询中，最近轮询 ${formatDateTime(lastPollAt)}`}
                  </p>
                  <ul className="entity-list">
                    {userMessages.map((message) => (
                      <li key={message.id}>
                        <button
                          type="button"
                          className={`list-item entity-list-item ${
                            selectedMessage?.id === message.id ? 'selected-card' : ''
                          }`}
                          onClick={() => setSelectedMessageId(message.id)}
                        >
                          <div>
                            <strong>{message.title}</strong>
                            <p>{formatDateTime(message.createdAt)}</p>
                          </div>
                          <span className="list-item-tail">{message.read ? '已读' : '未读'}</span>
                        </button>
                      </li>
                    ))}
                    {!userMessages.length ? (
                      <div className="empty-panel">
                        <strong>当前没有站内消息</strong>
                        <p>系统消息或公告触达后会出现在这里。</p>
                      </div>
                    ) : null}
                  </ul>
                </SurfaceCard>

                <SurfaceCard
                  title={selectedMessage?.title ?? '消息详情'}
                  subtitle="查看完整消息内容、时间和已读状态"
                >
                  {selectedMessage ? (
                    <div className="content-detail">
                      <div className="detail-grid">
                        <div className="detail-item">
                          <span>消息类型</span>
                          <strong>{selectedMessage.type}</strong>
                        </div>
                        <div className="detail-item">
                          <span>阅读状态</span>
                          <strong>{selectedMessage.read ? '已读' : '未读'}</strong>
                        </div>
                        <div className="detail-item">
                          <span>发送时间</span>
                          <strong>{formatDateTime(selectedMessage.createdAt)}</strong>
                        </div>
                        <div className="detail-item">
                          <span>已读时间</span>
                          <strong>
                            {selectedMessage.readTime ? formatDateTime(selectedMessage.readTime) : '未读'}
                          </strong>
                        </div>
                      </div>
                      <article className="article-viewer">
                        {selectedMessage.content || '当前消息暂无详细内容。'}
                      </article>
                      {!selectedMessage.read ? (
                        <div className="actions-row">
                          <button onClick={() => handleMarkMessageRead(selectedMessage.id)}>
                            标记当前消息已读
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <div className="empty-panel">
                      <strong>请选择消息</strong>
                      <p>从左侧选择一条消息后查看完整内容。</p>
                    </div>
                  )}
                </SurfaceCard>
              </section>
            ) : null}
          </section>
        ) : null}
      </AccessGate>
            </div>
          </section>
        </div>
      </main>
    </>
  )
}

export default App
