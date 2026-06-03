import {
  AppstoreOutlined,
  AuditOutlined,
  BookOutlined,
  CalendarOutlined,
  CarOutlined,
  DashboardOutlined,
  MenuOutlined,
  SafetyOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { AccessGate, canAccessRoute, tokenStorage, type AppUser, type RouteGuardRule } from '@driving-booking/auth'
import {
  APPOINTMENT_STATUS,
  ENROLLMENT_STATUS,
  INSTRUCTOR_WORK_STATUS,
  MATERIAL_STATUS,
  MATERIAL_TYPE,
  QUESTION_TYPE,
  STATUS_LABELS,
  VEHICLE_STATUS,
  assignStudentInstructor,
  cancelTrainingAppointment,
  completeMaintenanceOrder,
  correctTrainingSessionRecord,
  createMaintenanceOrder,
  getExamPassScore,
  getAdminDashboardSnapshot,
  getUserAccountById,
  listAllAccounts,
  listAppointmentsForAdmin,
  listInstructorAccounts,
  listLearningCategories,
  listLearningMaterialsForAdmin,
  listMaintenanceOrders,
  listPendingEnrollments,
  listQuestionBankForAdmin,
  listNoticeMessageStats,
  listNoticesForAdmin,
  listSchedulesForAdmin,
  listStudentAccounts,
  listInstructorVehicleBindings,
  listTrainingEvaluationsForAdmin,
  listTrainingSessionRecordsForAdmin,
  listVehiclesForAdmin,
  loginByRole,
  publishNotice,
  processAppointmentTimeoutCancels,
  refreshAuthToken,
  revokeNotice,
  removeLearningMaterial,
  removeLearningCategory,
  reviewStudentEnrollment,
  saveInstructorVehicleBinding,
  saveNoticeDraft,
  saveVehicleArchive,
  saveInstructorAccount,
  saveLearningCategory,
  saveLearningMaterial,
  saveQuestionBankItem,
  setExamPassScore,
  setLearningMaterialStatus,
  sendSystemMessageByRole,
  setQuestionEnabled,
  setScheduleFreezeState,
  STABILITY_CHECK_SEVERITY,
  setTrainingEvaluationAbnormalFlag,
  setUserLockState,
  setVehicleMaintenanceState,
  startMaintenanceOrder,
  runStabilityChecks,
  uploadAdminMedia,
  type DemoUserAccount,
  type DrivingVehicle,
  type InstructorWorkStatus,
  type InstructorSchedule,
  type LearningMaterial,
  type MaterialStatus,
  type MaterialType,
  type SaveMaterialInput,
  type SaveQuestionInput,
  type QuestionType,
  type SystemNotice,
  type StabilityCheckReport,
  type TrainingAppointment,
  type TrainingEvaluation,
  type VehicleStatus,
} from '@driving-booking/business'
import {
  PERMISSION_CODES,
  ROLE_LABELS,
  USER_ROLES,
  type UserRole,
} from '@driving-booking/constants'
import { DotTag, SurfaceCard } from '@driving-booking/ui'
import {
  AdminDataTable,
  LearningMaterialManager,
  QuestionBankManager,
  SectionTabs,
  TrendBars,
  TrendLine,
} from './admin-components'
import {
  AppointmentAdminEditor,
  CategoryEditor,
  EnrollmentAssignmentEditor,
  EnrollmentReviewEditor,
  ExamPassScoreEditor,
  InstructorAccountEditor,
  InstructorProfileEditor,
  MaintenanceOrderEditor,
  NoticeEditor,
  ScheduleFreezeEditor,
  SystemMessageEditor,
  TrainingEvaluationEditor,
  TrainingRecordCorrectionEditor,
  VehicleArchiveEditor,
  VehicleBindingEditor,
} from './admin-editors'
import './App.css'

type AdminSession = {
  userId: string
  accessToken: string
  refreshToken: string
  expiresAt: string
}

type AdminTab = {
  key:
    | 'enrollment'
    | 'instructor'
    | 'learning'
    | 'schedule'
    | 'training'
    | 'operations'
    | 'stability'
  label: string
  icon: ReactNode
  rule: RouteGuardRule
}

const SESSION_KEY = 'driving_booking_admin_session_v1'
const SYSTEM_NAME = '驾培预约管理系统'
const QUESTION_OPTION_LABELS = ['A', 'B', 'C', 'D'] as const

const createQuestionOptions = (type: QuestionType): string[] =>
  type === QUESTION_TYPE.JUDGE ? ['正确', '错误', '', ''] : ['', '', '', '']

const normalizeQuestionOptions = (options: string[]): string[] => [...options, '', '', '', ''].slice(0, 4)

const tabs: AdminTab[] = [
  {
    key: 'enrollment',
    label: '学员管理',
    icon: <AuditOutlined />,
    rule: { requiredAny: [PERMISSION_CODES.USER_REVIEW] },
  },
  {
    key: 'instructor',
    label: '教练管理',
    icon: <TeamOutlined />,
    rule: { requiredAny: [PERMISSION_CODES.USER_ASSIGN_INSTRUCTOR] },
  },
  {
    key: 'learning',
    label: '学习考试管理',
    icon: <BookOutlined />,
    rule: {
      requiredAny: [
        PERMISSION_CODES.LEARNING_CATEGORY_MANAGE,
        PERMISSION_CODES.LEARNING_MATERIAL_MANAGE,
        PERMISSION_CODES.QUESTION_BANK_MANAGE,
        PERMISSION_CODES.EXAM_PASS_SCORE_CONFIG,
      ],
    },
  },
  {
    key: 'schedule',
    label: '排班预约治理',
    icon: <CalendarOutlined />,
    rule: {
      requiredAny: [
        PERMISSION_CODES.SCHEDULE_FREEZE,
        PERMISSION_CODES.APPOINTMENT_ADMIN_REVIEW,
      ],
    },
  },
  {
    key: 'training',
    label: '学时与评价治理',
    icon: <SafetyOutlined />,
    rule: {
      requiredAny: [PERMISSION_CODES.APPOINTMENT_ADMIN_REVIEW],
    },
  },
  {
    key: 'operations',
    label: '运营与消息',
    icon: <CarOutlined />,
    rule: {
      requiredAny: [
        PERMISSION_CODES.VEHICLE_MANAGE,
        PERMISSION_CODES.INSTRUCTOR_VEHICLE_BIND,
        PERMISSION_CODES.VEHICLE_MAINTENANCE_MANAGE,
        PERMISSION_CODES.DASHBOARD_VIEW,
        PERMISSION_CODES.NOTICE_MANAGE,
      ],
    },
  },
  {
    key: 'stability',
    label: '稳定性与上线',
    icon: <DashboardOutlined />,
    rule: {
      requiredAny: [PERMISSION_CODES.DASHBOARD_VIEW, PERMISSION_CODES.NOTICE_MANAGE],
    },
  },
]

const tabMeta: Record<AdminTab['key'], { title: string; description: string }> = {
  enrollment: {
    title: '学员管理',
    description: '查看全部学员、处理报名审核，并在档案详情中完成教练分配。',
  },
  instructor: {
    title: '教练档案管理',
    description: '按账号信息与档案信息拆分维护教练数据，使用表格与详情流操作。',
  },
  learning: {
    title: '学习与考试配置',
    description: '维护学习资料、题库内容与模拟考试通过分数线。',
  },
  schedule: {
    title: '排班预约治理',
    description: '联动车辆状态、冻结排班并处理预约异常场景。',
  },
  training: {
    title: '学时与评价治理',
    description: '查看训练记录、异常评价和人工纠错处理入口。',
  },
  operations: {
    title: '运营与资产中心',
    description: '统一管理账号安全、车辆资产、公告消息与运营数据。',
  },
  stability: {
    title: '稳定性巡检',
    description: '查看当前系统关键能力接通情况与剩余接口缺口。',
  },
}

const loadSession = (): AdminSession | null => {
  const text = window.localStorage.getItem(SESSION_KEY)
  if (!text) {
    return null
  }

  try {
    return JSON.parse(text) as AdminSession
  } catch {
    return null
  }
}

const saveSession = (session: AdminSession | null): void => {
  if (!session) {
    window.localStorage.removeItem(SESSION_KEY)
    return
  }

  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

const toAppUser = (account: DemoUserAccount): AppUser => ({
  id: account.id,
  role: account.role,
  name: account.name,
})

const formatDateTime = (value: string): string =>
  new Date(value).toLocaleString('zh-CN', { hour12: false })

function App() {
  const [session, setSession] = useState<AdminSession | null>(() => loadSession())
  const [activeTab, setActiveTab] = useState<AdminTab['key']>('enrollment')
  const [enrollmentSection, setEnrollmentSection] = useState<'students' | 'review'>('students')
  const [instructorSection, setInstructorSection] = useState<'accounts' | 'profiles'>('accounts')
  const [learningSection, setLearningSection] = useState<
    'categories' | 'materials' | 'questions' | 'score'
  >('categories')
  const [scheduleSection, setScheduleSection] = useState<'vehicles' | 'schedules' | 'appointments'>(
    'vehicles',
  )
  const [trainingSection, setTrainingSection] = useState<'records' | 'evaluations'>('records')
  const [operationsSection, setOperationsSection] = useState<
    'security' | 'vehicles' | 'bindings' | 'maintenance' | 'notices' | 'messages' | 'dashboard'
  >('security')
  const [navOpen, setNavOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [, setVersion] = useState(0)
  const [errorText, setErrorText] = useState('')
  const [successText, setSuccessText] = useState('')

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({})

  const [editingInstructorId, setEditingInstructorId] = useState<string>('')
  const [insUsername, setInsUsername] = useState('')
  const [insPassword, setInsPassword] = useState('')
  const [insPasswordConfirm, setInsPasswordConfirm] = useState('')
  const [insName, setInsName] = useState('')
  const [insPhone, setInsPhone] = useState('')
  const [insEmail, setInsEmail] = useState('')
  const [insQualification, setInsQualification] = useState('')
  const [insCarTypes, setInsCarTypes] = useState('')
  const [insYears, setInsYears] = useState('')
  const [insStatus, setInsStatus] = useState<InstructorWorkStatus>(INSTRUCTOR_WORK_STATUS.ACTIVE)

  const [assignmentMap, setAssignmentMap] = useState<Record<string, string>>({})

  const [categoryName, setCategoryName] = useState('')
  const [categoryParentId, setCategoryParentId] = useState<string>('ROOT')

  const [editingMaterialId, setEditingMaterialId] = useState('')
  const [materialTitle, setMaterialTitle] = useState('')
  const [materialCategoryId, setMaterialCategoryId] = useState('')
  const [materialType, setMaterialType] = useState<MaterialType>(MATERIAL_TYPE.TEXT)
  const [materialContent, setMaterialContent] = useState('')
  const [materialStatus, setMaterialStatus] = useState<MaterialStatus>(MATERIAL_STATUS.UNPUBLISHED)

  const [editingQuestionId, setEditingQuestionId] = useState('')
  const [questionCategoryId, setQuestionCategoryId] = useState('')
  const [questionType, setQuestionType] = useState<QuestionType>(QUESTION_TYPE.SINGLE)
  const [questionStem, setQuestionStem] = useState('')
  const [questionOptions, setQuestionOptions] = useState<string[]>(() =>
    createQuestionOptions(QUESTION_TYPE.SINGLE),
  )
  const [questionCorrectAnswers, setQuestionCorrectAnswers] = useState<number[]>([])
  const [questionExplanation, setQuestionExplanation] = useState('')
  const [questionDifficulty, setQuestionDifficulty] = useState('3')
  const [questionEnabled, setQuestionEnabledFlag] = useState(true)

  const [examPassScoreInput, setExamPassScoreInput] = useState('')
  const [scheduleFreezeReasons, setScheduleFreezeReasons] = useState<Record<string, string>>({})
  const [appointmentCancelReasons, setAppointmentCancelReasons] = useState<Record<string, string>>({})
  const [recordMasteryFixMap, setRecordMasteryFixMap] = useState<Record<string, string>>({})
  const [recordHoursFixMap, setRecordHoursFixMap] = useState<Record<string, string>>({})
  const [recordFixNoteMap, setRecordFixNoteMap] = useState<Record<string, string>>({})
  const [evaluationHandleNoteMap, setEvaluationHandleNoteMap] = useState<Record<string, string>>({})

  const [editingVehicleId, setEditingVehicleId] = useState('')
  const [vehiclePlateNo, setVehiclePlateNo] = useState('')
  const [vehicleModel, setVehicleModel] = useState('')
  const [vehicleStatus, setVehicleStatus] = useState<VehicleStatus>(
    VEHICLE_STATUS.NORMAL,
  )

  const [bindingInstructorId, setBindingInstructorId] = useState('')
  const [bindingVehicleId, setBindingVehicleId] = useState('')
  const [bindingPrimary, setBindingPrimary] = useState(true)
  const [bindingValidFrom, setBindingValidFrom] = useState('')
  const [bindingValidTo, setBindingValidTo] = useState('')

  const [maintenanceVehicleId, setMaintenanceVehicleId] = useState('')
  const [maintenanceTitle, setMaintenanceTitle] = useState('')
  const [maintenanceDescription, setMaintenanceDescription] = useState('')
  const [maintenanceCostMap, setMaintenanceCostMap] = useState<Record<string, string>>({})

  const [editingNoticeId, setEditingNoticeId] = useState('')
  const [noticeTitle, setNoticeTitle] = useState('')
  const [noticeContent, setNoticeContent] = useState('')
  const [noticeTargets, setNoticeTargets] = useState<Record<string, boolean>>({
    [USER_ROLES.STUDENT]: true,
    [USER_ROLES.INSTRUCTOR]: true,
    [USER_ROLES.ADMIN]: false,
  })

  const [messageRole, setMessageRole] = useState<UserRole>(USER_ROLES.STUDENT)
  const [messageTitle, setMessageTitle] = useState('')
  const [messageContent, setMessageContent] = useState('')
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [selectedPendingStudentId, setSelectedPendingStudentId] = useState('')
  const [selectedInstructorId, setSelectedInstructorId] = useState('')
  const [selectedScheduleId, setSelectedScheduleId] = useState('')
  const [selectedAppointmentId, setSelectedAppointmentId] = useState('')
  const [selectedRecordId, setSelectedRecordId] = useState('')
  const [selectedEvaluationId, setSelectedEvaluationId] = useState('')
  const [selectedVehicleArchiveId, setSelectedVehicleArchiveId] = useState('')
  const [selectedMaintenanceOrderId, setSelectedMaintenanceOrderId] = useState('')
  const [selectedNoticeId, setSelectedNoticeId] = useState('')

  void [
    rejectReasons,
    setRejectReasons,
    editingInstructorId,
    insUsername,
    insPassword,
    insPasswordConfirm,
    insName,
    insPhone,
    insEmail,
    insQualification,
    insCarTypes,
    insYears,
    insStatus,
    assignmentMap,
    setAssignmentMap,
    categoryName,
    setCategoryName,
    categoryParentId,
    setCategoryParentId,
    examPassScoreInput,
    scheduleFreezeReasons,
    setScheduleFreezeReasons,
    appointmentCancelReasons,
    setAppointmentCancelReasons,
    recordMasteryFixMap,
    setRecordMasteryFixMap,
    recordHoursFixMap,
    setRecordHoursFixMap,
    recordFixNoteMap,
    setRecordFixNoteMap,
    evaluationHandleNoteMap,
    setEvaluationHandleNoteMap,
    editingVehicleId,
    vehiclePlateNo,
    vehicleModel,
    vehicleStatus,
    bindingPrimary,
    setBindingPrimary,
    maintenanceTitle,
    setMaintenanceTitle,
    maintenanceDescription,
    setMaintenanceDescription,
    maintenanceCostMap,
    setMaintenanceCostMap,
    editingNoticeId,
    noticeTitle,
    noticeContent,
    messageRole,
    setMessageRole,
    messageTitle,
    setMessageTitle,
    messageContent,
    setMessageContent,
  ]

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
  const canLoadAdminData = Boolean(session && currentUser?.role === USER_ROLES.ADMIN)
  const allowedTabs = currentUser ? tabs.filter((item) => canAccessRoute(currentUser, item.rule)) : []
  const activeTabRule = tabs.find((item) => item.key === activeTab)?.rule
  const activeTabMeta = tabMeta[activeTab]

  const pendingStudents = canLoadAdminData ? safeRead(() => listPendingEnrollments(), []) : []
  const students = canLoadAdminData ? safeRead(() => listStudentAccounts(), []) : []
  const instructors = canLoadAdminData ? safeRead(() => listInstructorAccounts(), []) : []
  const accounts = canLoadAdminData ? safeRead(() => listAllAccounts(), []) : []
  const categories = canLoadAdminData ? safeRead(() => listLearningCategories(), []) : []
  const materials = canLoadAdminData ? safeRead(() => listLearningMaterialsForAdmin(), []) : []
  const questions = canLoadAdminData ? safeRead(() => listQuestionBankForAdmin(), []) : []
  const examPassScore = getExamPassScore()
  const schedules = canLoadAdminData ? safeRead(() => listSchedulesForAdmin(), []) : []
  const appointments = canLoadAdminData ? safeRead(() => listAppointmentsForAdmin(), []) : []
  const vehicles = canLoadAdminData ? safeRead(() => listVehiclesForAdmin(), []) : []
  const instructorVehicleBindings = canLoadAdminData
    ? safeRead(() => listInstructorVehicleBindings(), [])
    : []
  const maintenanceOrders = canLoadAdminData ? safeRead(() => listMaintenanceOrders(), []) : []
  const notices = canLoadAdminData ? safeRead(() => listNoticesForAdmin(), []) : []
  const noticeMessageStats = canLoadAdminData ? safeRead(() => listNoticeMessageStats(), []) : []
  const dashboardSnapshot = canLoadAdminData
    ? safeRead(() => getAdminDashboardSnapshot(), {
        enrollmentTrend: [],
        examPassRate: 0,
        subjectPassRates: [],
        instructorHeat: [],
        vehicleUsageByHour: [],
      })
    : {
        enrollmentTrend: [],
        examPassRate: 0,
        subjectPassRates: [],
        instructorHeat: [],
        vehicleUsageByHour: [],
      }
  const stabilityReport: StabilityCheckReport = canLoadAdminData
    ? safeRead(() => runStabilityChecks(), {
        generatedAt: new Date().toISOString(),
        passedCount: 0,
        failedCount: 0,
        score: 0,
        items: [],
      })
    : {
        generatedAt: new Date().toISOString(),
        passedCount: 0,
        failedCount: 0,
        score: 0,
        items: [],
      }
  const trainingRecords = canLoadAdminData
    ? safeRead(() => listTrainingSessionRecordsForAdmin(), [])
    : []
  const trainingEvaluations = canLoadAdminData
    ? safeRead(() => listTrainingEvaluationsForAdmin(), [])
    : []

  useEffect(() => {
    setExamPassScoreInput(String(examPassScore))
  }, [examPassScore])

  useEffect(() => {
    if (runtimeLoadError) {
      setErrorText(runtimeLoadError)
    }
  }, [runtimeLoadError])

  useEffect(() => {
    if (!currentUser) {
      return
    }

    const hasActive = allowedTabs.some((item) => item.key === activeTab)

    if (!hasActive && allowedTabs[0]) {
      setActiveTab(allowedTabs[0].key)
    }
  }, [activeTab, allowedTabs, currentUser])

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

    if (account.role !== USER_ROLES.ADMIN) {
      setErrorText('当前账号无管理员权限')
      setSession(null)
      saveSession(null)
      tokenStorage.clear()
      return
    }

    if (account.locked) {
      setErrorText('管理员账号已被禁用')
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
    setNavOpen(false)
  }, [activeTab])

  const clearMessage = () => {
    setErrorText('')
    setSuccessText('')
  }

  const resetInstructorForm = () => {
    setEditingInstructorId('')
    setInsUsername('')
    setInsPassword('')
    setInsPasswordConfirm('')
    setInsName('')
    setInsPhone('')
    setInsEmail('')
    setInsQualification('')
    setInsCarTypes('')
    setInsYears('')
    setInsStatus(INSTRUCTOR_WORK_STATUS.ACTIVE)
  }

  const resetMaterialForm = () => {
    setEditingMaterialId('')
    setMaterialTitle('')
    setMaterialCategoryId(categories[0]?.id ?? '')
    setMaterialType(MATERIAL_TYPE.TEXT)
    setMaterialContent('')
    setMaterialStatus(MATERIAL_STATUS.UNPUBLISHED)
  }

  const resetQuestionForm = () => {
    setEditingQuestionId('')
    setQuestionCategoryId(categories[0]?.id ?? '')
    setQuestionType(QUESTION_TYPE.SINGLE)
    setQuestionStem('')
    setQuestionOptions(createQuestionOptions(QUESTION_TYPE.SINGLE))
    setQuestionCorrectAnswers([])
    setQuestionExplanation('')
    setQuestionDifficulty('3')
    setQuestionEnabledFlag(true)
  }

  useEffect(() => {
    if (!materialCategoryId && categories[0]) {
      setMaterialCategoryId(categories[0].id)
    }

    if (!questionCategoryId && categories[0]) {
      setQuestionCategoryId(categories[0].id)
    }
  }, [categories, materialCategoryId, questionCategoryId])

  useEffect(() => {
    if (!selectedStudentId && students[0]) {
      setSelectedStudentId(students[0].id)
    }
    if (!selectedPendingStudentId && pendingStudents[0]) {
      setSelectedPendingStudentId(pendingStudents[0].id)
    }
    if (!selectedInstructorId && instructors[0]) {
      setSelectedInstructorId(instructors[0].id)
    }
    if (!selectedScheduleId && schedules[0]) {
      setSelectedScheduleId(schedules[0].id)
    }
    if (!selectedAppointmentId && appointments[0]) {
      setSelectedAppointmentId(appointments[0].id)
    }
    if (!selectedRecordId && trainingRecords[0]) {
      setSelectedRecordId(trainingRecords[0].id)
    }
    if (!selectedEvaluationId && trainingEvaluations[0]) {
      setSelectedEvaluationId(trainingEvaluations[0].id)
    }
    if (!selectedVehicleArchiveId && vehicles[0]) {
      setSelectedVehicleArchiveId(vehicles[0].id)
    }
    if (!selectedMaintenanceOrderId && maintenanceOrders[0]) {
      setSelectedMaintenanceOrderId(maintenanceOrders[0].id)
    }
    if (!selectedNoticeId && notices[0]) {
      setSelectedNoticeId(notices[0].id)
    }
  }, [
    appointments,
    instructors,
    maintenanceOrders,
    notices,
    pendingStudents,
    schedules,
    selectedAppointmentId,
    selectedEvaluationId,
    selectedInstructorId,
    selectedMaintenanceOrderId,
    selectedNoticeId,
    selectedPendingStudentId,
    selectedRecordId,
    selectedScheduleId,
    selectedStudentId,
    selectedVehicleArchiveId,
    students,
    trainingEvaluations,
    trainingRecords,
    vehicles,
  ])

  useEffect(() => {
    if (!bindingInstructorId && instructors[0]) {
      setBindingInstructorId(instructors[0].id)
    }
    if (!bindingVehicleId && vehicles[0]) {
      setBindingVehicleId(vehicles[0].id)
    }
    if (!maintenanceVehicleId && vehicles[0]) {
      setMaintenanceVehicleId(vehicles[0].id)
    }
    if (!bindingValidFrom) {
      setBindingValidFrom(new Date().toISOString().slice(0, 10))
    }
    if (!bindingValidTo) {
      const date = new Date()
      date.setFullYear(date.getFullYear() + 1)
      setBindingValidTo(date.toISOString().slice(0, 10))
    }
  }, [
    bindingInstructorId,
    bindingValidFrom,
    bindingValidTo,
    bindingVehicleId,
    instructors,
    maintenanceVehicleId,
    vehicles,
  ])

  useEffect(() => {
    if (questionType === QUESTION_TYPE.JUDGE) {
      setQuestionOptions(createQuestionOptions(QUESTION_TYPE.JUDGE))
      setQuestionCorrectAnswers((prev) =>
        prev.filter((item) => item === 0 || item === 1).slice(0, 1),
      )
      return
    }

    setQuestionOptions((prev) => normalizeQuestionOptions(prev))
    if (questionType === QUESTION_TYPE.SINGLE) {
      setQuestionCorrectAnswers((prev) => (prev[0] !== undefined ? [prev[0]] : []))
    }
  }, [questionType])

  const studentMap = useMemo(
    () => new Map(students.map((item) => [item.id, item] as const)),
    [students],
  )

  const instructorMap = useMemo(
    () => new Map(instructors.map((item) => [item.id, item] as const)),
    [instructors],
  )

  const vehicleMap = useMemo(
    () => new Map(vehicles.map((item) => [item.id, item] as const)),
    [vehicles],
  )

  const scheduleMap = useMemo(
    () => new Map(schedules.map((item) => [item.id, item] as const)),
    [schedules],
  )

  const selectedStudent =
    students.find((item) => item.id === selectedStudentId) ?? students[0] ?? null

  const selectedPendingStudent =
    pendingStudents.find((item) => item.id === selectedPendingStudentId) ?? pendingStudents[0] ?? null

  const selectedInstructor =
    instructors.find((item) => item.id === selectedInstructorId) ?? instructors[0] ?? null

  const selectedSchedule =
    schedules.find((item) => item.id === selectedScheduleId) ?? schedules[0] ?? null

  const selectedAppointment =
    appointments.find((item) => item.id === selectedAppointmentId) ?? appointments[0] ?? null

  const selectedTrainingRecord =
    trainingRecords.find((item) => item.id === selectedRecordId) ?? trainingRecords[0] ?? null

  const selectedTrainingEvaluation =
    trainingEvaluations.find((item) => item.id === selectedEvaluationId) ??
    trainingEvaluations[0] ??
    null

  const selectedVehicleArchive =
    vehicles.find((item) => item.id === selectedVehicleArchiveId) ?? vehicles[0] ?? null

  const selectedMaintenanceOrder =
    maintenanceOrders.find((item) => item.id === selectedMaintenanceOrderId) ??
    maintenanceOrders[0] ??
    null

  const selectedNotice =
    notices.find((item) => item.id === selectedNoticeId) ?? notices[0] ?? null

  const handleLogin = () => {
    clearMessage()

    try {
      const auth = loginByRole({
        role: USER_ROLES.ADMIN,
        username: username.trim(),
        password,
      })

      const nextSession: AdminSession = {
        userId: auth.user.id,
        accessToken: auth.accessToken,
        refreshToken: auth.refreshToken,
        expiresAt: auth.expiresAt,
      }

      tokenStorage.setTokens(auth.accessToken, auth.refreshToken)
      setSession(nextSession)
      saveSession(nextSession)
      setSuccessText('管理员登录成功')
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
      const nextSession: AdminSession = {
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
    setSuccessText('已退出管理员登录')
  }

  const handleEnrollmentReview = (studentId: string, approved: boolean, rejectReason = '') => {
    clearMessage()

    try {
      reviewStudentEnrollment(studentId, approved, rejectReason)
      const studentName = students.find((item) => item.id === studentId)?.name ?? '该学员'
      setSuccessText(
        approved
          ? `${studentName} 的报名审核已通过`
          : `${studentName} 的报名审核已拒绝${rejectReason ? `，原因：${rejectReason}` : ''}`,
      )
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const selectInstructorForEdit = (item: DemoUserAccount) => {
    setEditingInstructorId(item.id)
    setInsUsername(item.username)
    setInsPassword('')
    setInsPasswordConfirm('')
    setInsName(item.name)
    setInsPhone(item.phone)
    setInsEmail(item.email)
    setInsQualification(item.instructorQualification ?? '')
    setInsCarTypes(item.instructorCarTypes ?? '')
    setInsYears(String(item.instructorYears ?? 0))
    setInsStatus(item.instructorStatus ?? INSTRUCTOR_WORK_STATUS.ACTIVE)
  }

  const saveInstructor = (
    input: {
      id?: string
      username: string
      password?: string
      passwordConfirm?: string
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
    },
  ) => {
    clearMessage()

    if (!input.username.trim() || !input.name.trim() || !input.phone.trim()) {
      setErrorText('请补全教练用户名、姓名和手机号')
      return
    }

    if (!input.id && (!input.instructorNo?.trim() || !input.instructorIdCard?.trim())) {
      setErrorText('新增教练时请补全教练编号和身份证号')
      return
    }

    if (input.password || input.passwordConfirm) {
      if ((input.password ?? '').length < 6) {
        setErrorText('教练密码长度至少 6 位')
        return
      }
      if (input.password !== input.passwordConfirm) {
        setErrorText('两次输入的教练密码不一致')
        return
      }
    }

    try {
      saveInstructorAccount({
        id: input.id,
        username: input.username,
        password: input.password || undefined,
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
        instructorYears: Number(input.instructorYears),
        instructorStatus: input.instructorStatus,
      })

      setSuccessText(
        input.id
          ? `教练账号已更新：${input.name}（${input.username}）`
          : `教练账号已新增：${input.name}（${input.username}）`,
      )
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const assignInstructor = (studentId: string, instructorId: string) => {
    if (!instructorId) {
      setErrorText('请先选择教练')
      return
    }

    clearMessage()

    try {
      assignStudentInstructor(studentId, instructorId)
      const studentName = students.find((item) => item.id === studentId)?.name ?? '该学员'
      const instructorName = instructors.find((item) => item.id === instructorId)?.name ?? '所选教练'
      setSuccessText(`已为 ${studentName} 分配教练：${instructorName}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const toggleLockState = (userId: string, nextLocked: boolean) => {
    clearMessage()

    try {
      setUserLockState(userId, nextLocked)
      setSuccessText(nextLocked ? '账号已禁用' : '账号已解锁')
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const saveCategory = (categoryNameValue: string, categoryParentIdValue: string) => {
    if (!categoryNameValue.trim()) {
      setErrorText('请输入分类名称')
      return
    }

    clearMessage()

    try {
      saveLearningCategory({
        name: categoryNameValue.trim(),
        parentId: categoryParentIdValue === 'ROOT' ? null : categoryParentIdValue,
      })
      setSuccessText(`资料分类已保存：${categoryNameValue.trim()}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const deleteCategory = (categoryId: string) => {
    clearMessage()

    try {
      const categoryName = categories.find((item) => item.id === categoryId)?.name ?? '所选分类'
      removeLearningCategory(categoryId)
      setSuccessText(`资料分类已删除：${categoryName}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const selectMaterialForEdit = (item: LearningMaterial) => {
    setEditingMaterialId(item.id)
    setMaterialTitle(item.title)
    setMaterialCategoryId(item.categoryId)
    setMaterialType(item.type)
    setMaterialContent(item.content)
    setMaterialStatus(item.status)
  }

  const saveMaterial = () => {
    if (!materialTitle.trim() || !materialCategoryId) {
      setErrorText('请补全资料标题和分类')
      return
    }

    if (!materialContent.trim()) {
      setErrorText(materialType === MATERIAL_TYPE.VIDEO ? '请输入视频地址' : '请输入资料正文')
      return
    }

    clearMessage()

    try {
      saveLearningMaterial({
        id: editingMaterialId || undefined,
        title: materialTitle,
        categoryId: materialCategoryId,
        type: materialType,
        content: materialContent,
        status: materialStatus,
      })
      setSuccessText(
        `${editingMaterialId ? '资料已更新' : '资料已新增'}：${materialTitle}（${
          materialType === MATERIAL_TYPE.VIDEO ? '视频资料' : '图文资料'
        }）`,
      )
      resetMaterialForm()
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const selectQuestionForEdit = (questionId: string) => {
    const target = questions.find((item) => item.id === questionId)
    if (!target) {
      return
    }

    setEditingQuestionId(target.id)
    setQuestionCategoryId(target.categoryId)
    setQuestionType(target.type)
    setQuestionStem(target.stem)
    setQuestionOptions(
      target.type === QUESTION_TYPE.JUDGE
        ? createQuestionOptions(QUESTION_TYPE.JUDGE)
        : normalizeQuestionOptions(target.options),
    )
    setQuestionCorrectAnswers(target.correctAnswers)
    setQuestionExplanation(target.explanation)
    setQuestionDifficulty(String(target.difficulty))
    setQuestionEnabledFlag(target.enabled)
  }

  const saveQuestion = () => {
    if (!questionStem.trim() || !questionCategoryId) {
      setErrorText('请补全题目标题和分类')
      return
    }

    clearMessage()

    try {
      const rawOptions =
        questionType === QUESTION_TYPE.JUDGE
          ? ['正确', '错误']
          : questionOptions.map((item) => item.trim())
      const hasOptionGap =
        questionType !== QUESTION_TYPE.JUDGE &&
        rawOptions.some(
          (item, index) =>
            !item && rawOptions.slice(index + 1).some((nextItem) => Boolean(nextItem)),
        )
      if (hasOptionGap) {
        setErrorText('题目选项请按顺序填写，不要跳项')
        return
      }

      const options =
        questionType === QUESTION_TYPE.JUDGE
          ? ['正确', '错误']
          : rawOptions.filter(Boolean)

      if (questionType !== QUESTION_TYPE.JUDGE && options.length < 2) {
        setErrorText('单选题和多选题至少需要 2 个选项')
        return
      }

      const answers = [...new Set(questionCorrectAnswers)]
        .filter((item) => item >= 0 && item < options.length)
        .sort((left, right) => left - right)

      if (!answers.length) {
        setErrorText(questionType === QUESTION_TYPE.MULTI ? '请至少选择一个正确答案' : '请选择正确答案')
        return
      }

      if (questionType !== QUESTION_TYPE.MULTI && answers.length > 1) {
        setErrorText('当前题型只允许设置一个正确答案')
        return
      }

      saveQuestionBankItem({
        id: editingQuestionId || undefined,
        categoryId: questionCategoryId,
        type: questionType,
        stem: questionStem,
        options,
        correctAnswers: answers,
        explanation: questionExplanation,
        difficulty: Number(questionDifficulty) as 1 | 2 | 3 | 4 | 5,
        enabled: questionEnabled,
      })

      setSuccessText(
        `${editingQuestionId ? '题目已更新' : '题目已新增'}：${questionStem.slice(0, 24)}${
          questionStem.length > 24 ? '...' : ''
        }`,
      )
      resetQuestionForm()
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const saveMaterialFromManager = (input: SaveMaterialInput) => {
    if (!input.title.trim() || !input.categoryId) {
      setErrorText('请补全资料标题和分类')
      return
    }
    if (!input.content.trim()) {
      setErrorText(input.type === MATERIAL_TYPE.VIDEO ? '请输入视频地址' : '请输入资料正文')
      return
    }

    clearMessage()
    try {
      saveLearningMaterial(input)
      setSuccessText(
        `${input.id ? '资料已更新' : '资料已新增'}：${input.title}（${
          input.type === MATERIAL_TYPE.VIDEO ? '视频资料' : '图文资料'
        }）`,
      )
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const deleteMaterialFromManager = (materialId: string) => {
    clearMessage()
    try {
      const materialTitle = materials.find((item) => item.id === materialId)?.title ?? '所选资料'
      removeLearningMaterial(materialId)
      setSuccessText(`资料已删除：${materialTitle}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const saveQuestionFromManager = (input: SaveQuestionInput) => {
    if (!input.stem.trim() || !input.categoryId) {
      setErrorText('请补全题目标题和分类')
      return
    }

    const options = input.type === QUESTION_TYPE.JUDGE ? ['正确', '错误'] : input.options.map((item) => item.trim()).filter(Boolean)
    if (input.type !== QUESTION_TYPE.JUDGE && options.length < 2) {
      setErrorText('单选题和多选题至少需要 2 个选项')
      return
    }
    const answers = [...new Set(input.correctAnswers)]
      .filter((item) => item >= 0 && item < options.length)
      .sort((left, right) => left - right)
    if (!answers.length) {
      setErrorText(input.type === QUESTION_TYPE.MULTI ? '请至少选择一个正确答案' : '请选择正确答案')
      return
    }
    if (input.type !== QUESTION_TYPE.MULTI && answers.length > 1) {
      setErrorText('当前题型只允许设置一个正确答案')
      return
    }

    clearMessage()
    try {
      saveQuestionBankItem({
        ...input,
        options,
        correctAnswers: answers,
        stem: input.stem.trim(),
        explanation: input.explanation.trim(),
      })
      setSuccessText(
        `${input.id ? '题目已更新' : '题目已新增'}：${input.stem.slice(0, 24)}${
          input.stem.length > 24 ? '...' : ''
        }`,
      )
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const updateExamPassScore = (nextScore: number) => {
    clearMessage()

    try {
      setExamPassScore(nextScore)
      setSuccessText(`模拟考通过分数线已更新为 ${nextScore} 分`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const toggleMaterialStatus = (materialId: string, nextStatus: MaterialStatus) => {
    clearMessage()

    try {
      setLearningMaterialStatus(materialId, nextStatus)
      const materialTitle = materials.find((item) => item.id === materialId)?.title ?? '所选资料'
      setSuccessText(
        `${materialTitle}${nextStatus === MATERIAL_STATUS.PUBLISHED ? ' 已上架' : ' 已下架'}`,
      )
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const toggleQuestionStatus = (questionId: string, nextEnabled: boolean) => {
    clearMessage()

    try {
      setQuestionEnabled(questionId, nextEnabled)
      setSuccessText(nextEnabled ? '题目已启用' : '题目已禁用')
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const getScheduleSummary = (schedule: InstructorSchedule): string => {
    const instructor = instructorMap.get(schedule.instructorId)
    const vehicle = vehicleMap.get(schedule.vehicleId) as DrivingVehicle | undefined
    const instructorName = instructor ? instructor.name : schedule.instructorId
    const vehicleText = vehicle ? `${vehicle.plateNo} ${vehicle.model}` : schedule.vehicleId
    return `${schedule.subject} / ${formatDateTime(schedule.startTime)} ~ ${formatDateTime(schedule.endTime)} / ${instructorName} / ${vehicleText}`
  }

  const updateQuestionOption = (optionIndex: number, value: string) => {
    setQuestionOptions((prev) =>
      prev.map((item, index) => (index === optionIndex ? value : item)),
    )
  }

  const toggleQuestionCorrectAnswer = (optionIndex: number) => {
    if (questionType === QUESTION_TYPE.MULTI) {
      setQuestionCorrectAnswers((prev) =>
        prev.includes(optionIndex)
          ? prev.filter((item) => item !== optionIndex)
          : [...prev, optionIndex].sort((left, right) => left - right),
      )
      return
    }
    setQuestionCorrectAnswers([optionIndex])
  }

  void [
    QUESTION_OPTION_LABELS,
    resetInstructorForm,
    selectMaterialForEdit,
    saveMaterial,
    selectQuestionForEdit,
    saveQuestion,
    updateQuestionOption,
    toggleQuestionCorrectAnswer,
    selectInstructorForEdit,
  ]

  const canAdminCancelAppointment = (item: TrainingAppointment): boolean =>
    item.status === APPOINTMENT_STATUS.PENDING_CONFIRM ||
    item.status === APPOINTMENT_STATUS.BOOKED

  const toggleVehicleMaintenance = (vehicleId: string, nextMaintenance: boolean) => {
    clearMessage()

    try {
      setVehicleMaintenanceState(vehicleId, nextMaintenance)
      const plateNo = vehicles.find((item) => item.id === vehicleId)?.plateNo ?? '所选车辆'
      setSuccessText(
        nextMaintenance
          ? `${plateNo} 已设为维修中，关联排班已冻结`
          : `${plateNo} 已恢复正常，可继续安排排班`,
      )
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const toggleScheduleFreeze = (scheduleId: string, nextFrozen: boolean, reason = '') => {
    clearMessage()

    try {
      setScheduleFreezeState(scheduleId, nextFrozen, reason)
      const schedule = schedules.find((item) => item.id === scheduleId)
      setSuccessText(
        nextFrozen
          ? `${schedule?.subject ?? '所选排班'}已冻结${reason ? `，原因：${reason}` : ''}`
          : `${schedule?.subject ?? '所选排班'}已解冻`,
      )
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const cancelAppointmentAsAdmin = (appointmentId: string, cancelReason = '管理员取消') => {
    if (!account) {
      return
    }

    clearMessage()

    try {
      cancelTrainingAppointment(
        account.id,
        USER_ROLES.ADMIN,
        appointmentId,
        cancelReason || '管理员取消',
      )
      setSuccessText(`预约已取消，原因：${cancelReason || '管理员取消'}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const processTimeoutAppointments = () => {
    clearMessage()

    try {
      const canceled = processAppointmentTimeoutCancels(4)
      setSuccessText(`超时取消处理完成，本次处理 ${canceled.length} 条预约`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const resetVehicleForm = () => {
    setEditingVehicleId('')
    setVehiclePlateNo('')
    setVehicleModel('')
    setVehicleStatus(VEHICLE_STATUS.NORMAL)
  }

  const selectVehicleForEdit = (vehicle: DrivingVehicle) => {
    setEditingVehicleId(vehicle.id)
    setVehiclePlateNo(vehicle.plateNo)
    setVehicleModel(vehicle.model)
    setVehicleStatus(vehicle.status)
  }

  const saveVehicle = (input: {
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
  }) => {
    if (!account) {
      return
    }
    clearMessage()
    if (!input.plateNo.trim() || !input.model.trim()) {
      setErrorText('请补全车牌号和车辆型号')
      return
    }
    try {
      saveVehicleArchive(account.id, {
        id: input.id,
        plateNo: input.plateNo,
        model: input.model,
        brand: input.brand,
        subjectType: input.subjectType,
        seatCount: input.seatCount,
        purchaseDate: input.purchaseDate,
        status: input.status,
        currentMileage: input.currentMileage,
        remark: input.remark,
      })
      setSuccessText(
        input.id
          ? `车辆档案已更新：${input.plateNo} / ${input.model}`
          : `车辆档案已新增：${input.plateNo} / ${input.model}`,
      )
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const saveVehicleBinding = (input: {
    instructorId: string
    vehicleId: string
    isPrimary: boolean
    validFrom: string
    validTo: string
  }) => {
    if (!account) {
      return
    }
    clearMessage()
    if (!input.instructorId || !input.vehicleId) {
      setErrorText('请选择教练和车辆')
      return
    }
    if (!input.validFrom || !input.validTo) {
      setErrorText('请补全生效日期和失效日期')
      return
    }
    if (input.validFrom > input.validTo) {
      setErrorText('失效日期不能早于生效日期')
      return
    }
    try {
      saveInstructorVehicleBinding(account.id, {
        instructorId: input.instructorId,
        vehicleId: input.vehicleId,
        isPrimary: input.isPrimary,
        validFrom: `${input.validFrom}T00:00:00.000Z`,
        validTo: `${input.validTo}T23:59:59.000Z`,
      })
      const instructorName = instructors.find((item) => item.id === input.instructorId)?.name ?? '所选教练'
      const vehicleLabel = vehicles.find((item) => item.id === input.vehicleId)?.plateNo ?? '所选车辆'
      setSuccessText(`人车绑定已保存：${instructorName} / ${vehicleLabel}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const createOrder = (vehicleId: string, title: string, description: string) => {
    if (!account) {
      return
    }
    clearMessage()
    if (!vehicleId) {
      setErrorText('请先选择故障车辆')
      return
    }
    if (!title.trim() || !description.trim()) {
      setErrorText('请补全工单标题和工单描述')
      return
    }
    try {
      createMaintenanceOrder(account.id, {
        vehicleId,
        title,
        description,
      })
      const plateNo = vehicles.find((item) => item.id === vehicleId)?.plateNo ?? '所选车辆'
      setSuccessText(`维修工单已创建：${title}（${plateNo}）`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const startOrder = (orderId: string) => {
    if (!account) {
      return
    }
    clearMessage()
    try {
      startMaintenanceOrder(account.id, orderId)
      setSuccessText(`工单已开工：${maintenanceOrders.find((item) => item.id === orderId)?.title ?? orderId}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const completeOrder = (orderId: string, cost: number) => {
    if (!account) {
      return
    }
    clearMessage()
    if (!Number.isFinite(cost) || cost < 0) {
      setErrorText('请填写合法的完工费用')
      return
    }
    try {
      completeMaintenanceOrder(account.id, orderId, {
        cost,
      })
      setSuccessText(
        `工单已完工：${maintenanceOrders.find((item) => item.id === orderId)?.title ?? orderId}，费用 ${cost} 元`,
      )
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const selectNoticeForEdit = (notice: SystemNotice) => {
    setEditingNoticeId(notice.id)
    setNoticeTitle(notice.title)
    setNoticeContent(notice.content)
    setNoticeTargets({
      [USER_ROLES.STUDENT]: notice.targetRoles.includes(USER_ROLES.STUDENT),
      [USER_ROLES.INSTRUCTOR]: notice.targetRoles.includes(USER_ROLES.INSTRUCTOR),
      [USER_ROLES.ADMIN]: notice.targetRoles.includes(USER_ROLES.ADMIN),
    })
  }

  const getSelectedNoticeRoles = () =>
    (Object.entries(noticeTargets)
      .filter(([, checked]) => checked)
      .map(([role]) => role) as (typeof USER_ROLES)[keyof typeof USER_ROLES][])

  void [resetVehicleForm, selectVehicleForEdit, selectNoticeForEdit, getSelectedNoticeRoles]

  const saveNotice = (draft: { id?: string; title: string; content: string; targetRoles: UserRole[] }) => {
    if (!account) {
      return
    }
    clearMessage()
    if (!draft.title.trim() || !draft.content.trim()) {
      setErrorText('请补全公告标题和公告内容')
      return
    }
    if (!draft.targetRoles.length) {
      setErrorText('请至少选择一个公告目标角色')
      return
    }
    try {
      saveNoticeDraft(account.id, {
        id: draft.id,
        title: draft.title,
        content: draft.content,
        targetRoles: draft.targetRoles,
      })
      setSuccessText(`${draft.id ? '公告草稿已更新' : '公告草稿已创建'}：${draft.title}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const publishNoticeById = (noticeId: string) => {
    if (!account) {
      return
    }
    clearMessage()
    try {
      publishNotice(account.id, noticeId)
      setSuccessText(`公告已发布：${notices.find((item) => item.id === noticeId)?.title ?? noticeId}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const revokeNoticeById = (noticeId: string) => {
    if (!account) {
      return
    }
    clearMessage()
    try {
      revokeNotice(account.id, noticeId)
      setSuccessText(`公告已撤回：${notices.find((item) => item.id === noticeId)?.title ?? noticeId}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const sendSystemMessage = (messageRoleValue: UserRole, messageTitleValue: string, messageContentValue: string) => {
    if (!account) {
      return
    }
    clearMessage()
    if (!messageTitleValue.trim() || !messageContentValue.trim()) {
      setErrorText('请补全消息标题和消息内容')
      return
    }
    try {
      const count = sendSystemMessageByRole(
        account.id,
        messageRoleValue,
        messageTitleValue,
        messageContentValue,
      )
      setSuccessText(`系统消息已发送：${messageTitleValue}，触达 ${count} 个账号`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const uploadMedia = (scene: string, file: File) => {
    clearMessage()
    try {
      return uploadAdminMedia(scene, file)
    } catch (error) {
      setErrorText((error as Error).message)
      throw error
    }
  }

  const correctTrainingRecord = (
    recordId: string,
    masteryLevel: number,
    addedHours: number,
    correctionNote: string,
  ) => {
    if (!account) {
      return
    }

    clearMessage()

    try {
      correctTrainingSessionRecord(account.id, recordId, {
        masteryLevel,
        addedHours,
        correctionNote,
      })
      setSuccessText(`训练记录已纠错，修正学时 ${addedHours}，掌握度 ${masteryLevel}`)
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const setEvaluationAbnormalState = (
    evaluation: TrainingEvaluation,
    abnormal: boolean,
    handleNote = '',
  ) => {
    if (!account) {
      return
    }

    clearMessage()

    try {
      setTrainingEvaluationAbnormalFlag(
        account.id,
        evaluation.id,
        abnormal,
        handleNote,
      )
      setSuccessText(abnormal ? '评价已标记为异常' : '评价异常已解除')
      setVersion((value) => value + 1)
    } catch (error) {
      setErrorText((error as Error).message)
    }
  }

  const toastMessage = errorText || successText
  const toastType = errorText ? 'error' : 'success'

  if (!session || !currentUser || !account) {
    return (
      <>
        {toastMessage ? (
          <div className="toast-stack">
            <p className={`toast ${toastType}`}>{toastMessage}</p>
          </div>
        ) : null}
        <main className="login-page">
          <section className="login-card card">
            <div className="login-brand">
              <div className="logo-shell">
                <AppstoreOutlined />
              </div>
              <div className="brand-title-wrap">
                <h2>{SYSTEM_NAME}</h2>
                <p>管理员工作台</p>
              </div>
            </div>
            <div className="login-form-block">
              <label>
                用户名
                <input value={username} onChange={(event) => setUsername(event.target.value)} />
              </label>
              <label>
                密码
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>
              <button className="primary-btn submit-btn" onClick={handleLogin}>
                登录后台
              </button>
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
      <main className="admin-page">
        {navOpen ? <div className="workspace-overlay" onClick={() => setNavOpen(false)} /> : null}
        <div className="workspace-shell">
          <aside className={`workspace-sidebar ${navOpen ? 'open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}>
            <button className="sidebar-brand brand" onClick={() => setSidebarCollapsed((value) => !value)}>
              <div className="sidebar-brand-mark">
                <AppstoreOutlined />
              </div>
              <div className="brand-copy">
                <strong className="brand-name">驾培后台</strong>
              </div>
            </button>

            <div className="sidebar-summary">
              <p className="sidebar-user">
                {account.name} · {ROLE_LABELS[currentUser.role as keyof typeof ROLE_LABELS]}
              </p>
              <p className="sidebar-note">会话至 {formatDateTime(session.expiresAt)}</p>
            </div>

            <nav className="sidebar-nav">
              {tabs.map((item) => {
                const allowed = canAccessRoute(currentUser, item.rule)
                return (
                  <button
                    key={item.key}
                    onClick={() => setActiveTab(item.key)}
                    disabled={!allowed}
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

              {toastMessage ? <p className={`banner ${toastType}`}>{toastMessage}</p> : null}

      <AccessGate user={currentUser} rule={activeTabRule}>
        {activeTab === 'enrollment' ? (
          <section className="page-stack">
            <SectionTabs
              items={[
                { key: 'students', label: '学员列表' },
                { key: 'review', label: '报名审核' },
              ]}
              value={enrollmentSection}
              onChange={(next) => setEnrollmentSection(next as 'students' | 'review')}
            />

            {enrollmentSection === 'students' ? (
              <section className="split-panel">
                <SurfaceCard title="学员列表" subtitle="查看全部学员，支持表格选中后查看详情">
                  <AdminDataTable
                    caption="学员列表"
                    rows={students}
                    rowKey={(row) => row.id}
                    selectedKey={selectedStudent?.id}
                    onSelect={(row) => setSelectedStudentId(row.id)}
                    columns={[
                      {
                        key: 'name',
                        title: '学员',
                        render: (row) => (
                          <div className="table-main-cell">
                            <strong>{row.name}</strong>
                            <span>{row.phone}</span>
                          </div>
                        ),
                      },
                      {
                        key: 'status',
                        title: '报名状态',
                        className: 'cell-narrow',
                        render: (row) =>
                          STATUS_LABELS.enrollment[
                            row.enrollmentStatus ?? ENROLLMENT_STATUS.PENDING
                          ],
                      },
                      {
                        key: 'instructor',
                        title: '当前教练',
                        render: (row) =>
                          instructors.find((item) => item.id === row.assignedInstructorId)?.name ??
                          '未分配',
                      },
                    ]}
                  />
                </SurfaceCard>

                <EnrollmentAssignmentEditor
                  student={selectedStudent}
                  instructors={instructors}
                  onAssign={assignInstructor}
                />
              </section>
            ) : null}

            {enrollmentSection === 'review' ? (
              <section className="split-panel">
                <SurfaceCard title="待审核报名" subtitle="只显示待审核的报名学员">
                  <AdminDataTable
                    caption="待审核报名"
                    rows={pendingStudents}
                    rowKey={(row) => row.id}
                    selectedKey={selectedPendingStudent?.id}
                    onSelect={(row) => setSelectedPendingStudentId(row.id)}
                    emptyText="当前没有待审核的报名学员"
                    columns={[
                      {
                        key: 'name',
                        title: '学员',
                        render: (row) => (
                          <div className="table-main-cell">
                            <strong>{row.name}</strong>
                            <span>{row.phone}</span>
                          </div>
                        ),
                      },
                      {
                        key: 'email',
                        title: '邮箱',
                        render: (row) => row.email || '-',
                      },
                      {
                        key: 'status',
                        title: '状态',
                        className: 'cell-narrow',
                        render: () => '待审核',
                      },
                    ]}
                  />
                </SurfaceCard>

                <EnrollmentReviewEditor
                  student={selectedPendingStudent}
                  onReview={handleEnrollmentReview}
                />
              </section>
            ) : null}
          </section>
        ) : null}

        {activeTab === 'instructor' ? (
          <section className="page-stack">
            <SectionTabs
              items={[
                { key: 'accounts', label: '账号信息' },
                { key: 'profiles', label: '档案信息' },
              ]}
              value={instructorSection}
              onChange={(next) => setInstructorSection(next as 'accounts' | 'profiles')}
            />

            {instructorSection === 'accounts' ? (
              <section className="split-panel">
                <SurfaceCard title="教练账号列表" subtitle="先建立账号，再进入档案维护补齐详细信息">
                  <AdminDataTable
                    caption="教练账号"
                    rows={instructors}
                    rowKey={(row) => row.id}
                    selectedKey={selectedInstructor?.id}
                    onSelect={(row) => setSelectedInstructorId(row.id)}
                    columns={[
                      {
                        key: 'name',
                        title: '教练',
                        render: (row) => (
                          <div className="table-main-cell">
                            <strong>{row.name}</strong>
                            <span>{row.username} / {row.instructorNo || '未填编号'}</span>
                          </div>
                        ),
                      },
                      {
                        key: 'phone',
                        title: '联系方式',
                        render: (row) => `${row.phone} / ${row.email || '-'}`,
                      },
                      {
                        key: 'status',
                        title: '账号状态',
                        className: 'cell-narrow',
                        render: (row) => row.instructorStatus ?? INSTRUCTOR_WORK_STATUS.ACTIVE,
                      },
                    ]}
                  />
                </SurfaceCard>

                <InstructorAccountEditor instructor={selectedInstructor} onSave={saveInstructor} />
              </section>
            ) : null}

            {instructorSection === 'profiles' ? (
              <section className="split-panel">
                <SurfaceCard title="教练档案列表" subtitle="使用表格选中教练后维护详细档案">
                  <AdminDataTable
                    caption="教练档案"
                    rows={instructors}
                    rowKey={(row) => row.id}
                    selectedKey={selectedInstructor?.id}
                    onSelect={(row) => setSelectedInstructorId(row.id)}
                    columns={[
                      {
                        key: 'name',
                        title: '教练',
                        render: (row) => (
                          <div className="table-main-cell">
                            <strong>{row.name}</strong>
                            <span>
                              {row.instructorNo || '未填编号'} / {row.instructorTeachSubject || '未填科目'}
                            </span>
                          </div>
                        ),
                      },
                      {
                        key: 'license',
                        title: '准教车型',
                        render: (row) => row.instructorCarTypes || '-',
                      },
                      {
                        key: 'qualification',
                        title: '资质',
                        render: (row) => row.instructorQualification || '-',
                      },
                      {
                        key: 'status',
                        title: '在岗状态',
                        className: 'cell-narrow',
                        render: (row) => row.instructorStatus ?? INSTRUCTOR_WORK_STATUS.ACTIVE,
                      },
                    ]}
                  />
                </SurfaceCard>

                <InstructorProfileEditor instructor={selectedInstructor} onSave={saveInstructor} />
              </section>
            ) : null}
          </section>
        ) : null}

        {activeTab === 'learning' ? (
          <section className="page-stack">
            <SectionTabs
              items={[
                { key: 'categories', label: '分类管理' },
                { key: 'materials', label: '学习资料' },
                { key: 'questions', label: '题库管理' },
                { key: 'score', label: '分数线配置' },
              ]}
              value={learningSection}
              onChange={(next) =>
                setLearningSection(next as 'categories' | 'materials' | 'questions' | 'score')
              }
            />

            {learningSection === 'categories' ? (
              <SurfaceCard title="学习分类管理" subtitle="分类页单独显示，避免和资料、题库混在同一屏">
                <CategoryEditor categories={categories} onSave={saveCategory} />

                <AdminDataTable
                  caption="分类列表"
                  rows={categories}
                  rowKey={(row) => row.id}
                  columns={[
                    {
                      key: 'name',
                      title: '分类名称',
                      render: (row) => row.name,
                    },
                    {
                      key: 'parent',
                      title: '父级分类',
                      render: (row) =>
                        categories.find((item) => item.id === row.parentId)?.name ||
                        '顶级分类',
                    },
                    {
                      key: 'action',
                      title: '操作',
                      className: 'cell-narrow',
                      render: (row) => (
                        <button className="secondary-btn" onClick={() => deleteCategory(row.id)}>
                          删除
                        </button>
                      ),
                    },
                  ]}
                />
              </SurfaceCard>
            ) : null}

            {learningSection === 'materials' ? (
              <LearningMaterialManager
                categories={categories}
                materials={materials}
                onSave={saveMaterialFromManager}
                onDelete={deleteMaterialFromManager}
                onToggleStatus={toggleMaterialStatus}
                onUpload={uploadMedia}
              />
            ) : null}

            {learningSection === 'questions' ? (
              <QuestionBankManager
                categories={categories}
                questions={questions}
                onSave={saveQuestionFromManager}
                onToggleStatus={toggleQuestionStatus}
                onUpload={uploadMedia}
              />
            ) : null}

            {learningSection === 'score' ? (
              <ExamPassScoreEditor score={examPassScore} onSave={updateExamPassScore} />
            ) : null}
          </section>
        ) : null}

        {activeTab === 'schedule' ? (
          <section className="page-stack">
            <SectionTabs
              items={[
                { key: 'vehicles', label: '车辆联动' },
                { key: 'schedules', label: '排班治理' },
                { key: 'appointments', label: '预约处理' },
              ]}
              value={scheduleSection}
              onChange={(next) =>
                setScheduleSection(next as 'vehicles' | 'schedules' | 'appointments')
              }
            />

            {scheduleSection === 'vehicles' ? (
              <SurfaceCard title="车辆维修联动" subtitle="维修中车辆自动冻结关联排班">
                <ul>
                  {vehicles.map((item) => (
                    <li key={item.id} className="list-item">
                      <div>
                        <strong>
                          {item.plateNo} / {item.model}
                        </strong>
                        <p>车辆状态：{item.status}</p>
                      </div>
                      <div className="actions-column">
                        <DotTag
                          label={item.status === VEHICLE_STATUS.MAINTENANCE ? '维修中' : '可用'}
                          color={
                            item.status === VEHICLE_STATUS.MAINTENANCE ? '#dc2626' : '#16a34a'
                          }
                        />
                        <button
                          onClick={() =>
                            toggleVehicleMaintenance(
                              item.id,
                              item.status !== VEHICLE_STATUS.MAINTENANCE,
                            )
                          }
                          disabled={item.status === VEHICLE_STATUS.SCRAPPED}
                        >
                          {item.status === VEHICLE_STATUS.MAINTENANCE ? '标记恢复' : '标记维修中'}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </SurfaceCard>
            ) : null}

            {scheduleSection === 'schedules' ? (
              <section className="split-panel">
                <SurfaceCard title="排班列表" subtitle="表格查看排班，右侧单独处理冻结状态">
                  <AdminDataTable
                    caption="排班列表"
                    rows={schedules}
                    rowKey={(row) => row.id}
                    selectedKey={selectedSchedule?.id}
                    onSelect={(row) => setSelectedScheduleId(row.id)}
                    columns={[
                      {
                        key: 'summary',
                        title: '排班',
                        render: (row) => (
                          <div className="table-main-cell">
                            <strong>{row.subject}</strong>
                            <span>{getScheduleSummary(row)}</span>
                          </div>
                        ),
                      },
                      {
                        key: 'count',
                        title: '预约数',
                        className: 'cell-narrow',
                        render: (row) => `${row.reservedCount}/${row.maxStudentCount}`,
                      },
                      {
                        key: 'status',
                        title: '状态',
                        className: 'cell-narrow',
                        render: (row) => STATUS_LABELS.schedule[row.scheduleStatus],
                      },
                    ]}
                  />
                </SurfaceCard>
                <ScheduleFreezeEditor
                  schedule={selectedSchedule}
                  instructorName={
                    selectedSchedule
                      ? instructorMap.get(selectedSchedule.instructorId)?.name ?? selectedSchedule.instructorId
                      : ''
                  }
                  onToggle={toggleScheduleFreeze}
                />
              </section>
            ) : null}

            {scheduleSection === 'appointments' ? (
              <section className="split-panel">
                <SurfaceCard title="预约总览" subtitle="选择预约后在右侧查看并执行异常处理">
                  <div className="actions-row section-actions">
                    <button onClick={processTimeoutAppointments}>执行超时取消处理（4小时）</button>
                  </div>
                  <AdminDataTable
                    caption="预约列表"
                    rows={appointments}
                    rowKey={(row) => row.id}
                    selectedKey={selectedAppointment?.id}
                    onSelect={(row) => setSelectedAppointmentId(row.id)}
                    columns={[
                      {
                        key: 'student',
                        title: '学员 / 教练',
                        render: (row) => (
                          <div className="table-main-cell">
                            <strong>{studentMap.get(row.studentId)?.name ?? row.studentId}</strong>
                            <span>{instructorMap.get(row.instructorId)?.name ?? row.instructorId}</span>
                          </div>
                        ),
                      },
                      {
                        key: 'schedule',
                        title: '排班',
                        render: (row) =>
                          scheduleMap.get(row.scheduleId)
                            ? getScheduleSummary(scheduleMap.get(row.scheduleId)!)
                            : `排班 ${row.scheduleId}`,
                      },
                      {
                        key: 'status',
                        title: '状态',
                        className: 'cell-narrow',
                        render: (row) => STATUS_LABELS.appointment[row.status],
                      },
                    ]}
                  />
                </SurfaceCard>
                <AppointmentAdminEditor
                  appointment={selectedAppointment}
                  summary={
                    selectedAppointment && scheduleMap.get(selectedAppointment.scheduleId)
                      ? getScheduleSummary(scheduleMap.get(selectedAppointment.scheduleId)!)
                      : selectedAppointment?.scheduleId ?? ''
                  }
                  onCancel={cancelAppointmentAsAdmin}
                  canCancel={selectedAppointment ? canAdminCancelAppointment(selectedAppointment) : false}
                />
              </section>
            ) : null}
          </section>
        ) : null}

        {activeTab === 'training' ? (
          <section className="page-stack">
            <SectionTabs
              items={[
                { key: 'records', label: '训练记录' },
                { key: 'evaluations', label: '评价治理' },
              ]}
              value={trainingSection}
              onChange={(next) => setTrainingSection(next as 'records' | 'evaluations')}
            />

            {trainingSection === 'records' ? (
              <section className="split-panel">
                <SurfaceCard title="训练记录列表" subtitle="列表与纠错表单拆开，输入时不再联动整页">
                  <AdminDataTable
                    caption="训练记录"
                    rows={trainingRecords}
                    rowKey={(row) => row.id}
                    selectedKey={selectedTrainingRecord?.id}
                    onSelect={(row) => setSelectedRecordId(row.id)}
                    columns={[
                      {
                        key: 'student',
                        title: '学员 / 教练',
                        render: (row) => (
                          <div className="table-main-cell">
                            <strong>{studentMap.get(row.studentId)?.name ?? row.studentId}</strong>
                            <span>{instructorMap.get(row.instructorId)?.name ?? row.instructorId}</span>
                          </div>
                        ),
                      },
                      {
                        key: 'mastery',
                        title: '掌握度 / 学时',
                        render: (row) => `${row.masteryLevel} / ${row.addedHours}`,
                      },
                      {
                        key: 'subject',
                        title: '科目',
                        className: 'cell-narrow',
                        render: (row) => row.subject,
                      },
                    ]}
                  />
                </SurfaceCard>
                <TrainingRecordCorrectionEditor
                  record={selectedTrainingRecord}
                  onSave={correctTrainingRecord}
                />
              </section>
            ) : null}

            {trainingSection === 'evaluations' ? (
              <section className="split-panel">
                <SurfaceCard title="评价列表" subtitle="使用表格选中评价后，在右侧单独处理异常标记">
                  <AdminDataTable
                    caption="评价列表"
                    rows={trainingEvaluations}
                    rowKey={(row) => row.id}
                    selectedKey={selectedTrainingEvaluation?.id}
                    onSelect={(row) => setSelectedEvaluationId(row.id)}
                    columns={[
                      {
                        key: 'student',
                        title: '学员 / 教练',
                        render: (row) => (
                          <div className="table-main-cell">
                            <strong>{studentMap.get(row.studentId)?.name ?? row.studentId}</strong>
                            <span>{instructorMap.get(row.instructorId)?.name ?? row.instructorId}</span>
                          </div>
                        ),
                      },
                      {
                        key: 'score',
                        title: '综合评分',
                        className: 'cell-narrow',
                        render: (row) => row.averageScore,
                      },
                      {
                        key: 'flag',
                        title: '标记',
                        className: 'cell-narrow',
                        render: (row) => (row.abnormal ? '异常' : '正常'),
                      },
                    ]}
                  />
                </SurfaceCard>
                <TrainingEvaluationEditor
                  evaluation={selectedTrainingEvaluation}
                  onToggle={setEvaluationAbnormalState}
                />
              </section>
            ) : null}
          </section>
        ) : null}

        {activeTab === 'operations' ? (
          <section className="page-stack">
            <SectionTabs
              items={[
                { key: 'security', label: '账号安全' },
                { key: 'vehicles', label: '车辆档案' },
                { key: 'bindings', label: '人车绑定' },
                { key: 'maintenance', label: '维修工单' },
                { key: 'notices', label: '公告管理' },
                { key: 'messages', label: '系统消息' },
                { key: 'dashboard', label: '数据大盘' },
              ]}
              value={operationsSection}
              onChange={(next) =>
                setOperationsSection(
                  next as
                    | 'security'
                    | 'vehicles'
                    | 'bindings'
                    | 'maintenance'
                    | 'notices'
                    | 'messages'
                    | 'dashboard',
                )
              }
            />

            {operationsSection === 'security' ? (
              <SurfaceCard title="账号安全" subtitle="账号禁用/解锁已转移到运营中心">
                <AdminDataTable
                  caption="账号安全列表"
                  rows={accounts}
                  rowKey={(row) => row.id}
                  columns={[
                    {
                      key: 'name',
                      title: '账号',
                      render: (row) => (
                        <div className="table-main-cell">
                          <strong>{row.name}</strong>
                          <span>{row.username}</span>
                        </div>
                      ),
                    },
                    {
                      key: 'role',
                      title: '角色',
                      render: (row) => ROLE_LABELS[row.role as keyof typeof ROLE_LABELS],
                    },
                    {
                      key: 'status',
                      title: '状态',
                      className: 'cell-narrow',
                      render: (row) => (row.locked ? '已禁用' : '正常'),
                    },
                    {
                      key: 'action',
                      title: '操作',
                      className: 'cell-narrow',
                      render: (row) => (
                        <button onClick={() => toggleLockState(row.id, !row.locked)}>
                          {row.locked ? '解锁' : '禁用'}
                        </button>
                      ),
                    },
                  ]}
                />
              </SurfaceCard>
            ) : null}

            {operationsSection === 'vehicles' ? (
              <section className="split-panel">
                <SurfaceCard title="车辆列表" subtitle="主数据列表与右侧编辑区分离">
                  <AdminDataTable
                    caption="车辆档案"
                    rows={vehicles}
                    rowKey={(row) => row.id}
                    selectedKey={selectedVehicleArchive?.id}
                    onSelect={(row) => setSelectedVehicleArchiveId(row.id)}
                    columns={[
                      {
                        key: 'plate',
                        title: '车辆',
                        render: (row) => (
                          <div className="table-main-cell">
                            <strong>{row.plateNo}</strong>
                            <span>
                              {row.brand || '未填品牌'} / {row.model} /{' '}
                              {row.subjectType === 3 ? '科目三' : '科目二'}
                            </span>
                          </div>
                        ),
                      },
                      {
                        key: 'detail',
                        title: '车辆信息',
                        render: (row) =>
                          `${row.seatCount ?? 5}座 / ${row.currentMileage ?? 0}km / ${row.purchaseDate?.slice(0, 10) || '未填购入日期'}`,
                      },
                      {
                        key: 'status',
                        title: '状态',
                        className: 'cell-narrow',
                        render: (row) => row.status,
                      },
                    ]}
                  />
                </SurfaceCard>
                <VehicleArchiveEditor vehicle={selectedVehicleArchive} onSave={saveVehicle} />
              </section>
            ) : null}

            {operationsSection === 'bindings' ? (
              <VehicleBindingEditor
                bindings={instructorVehicleBindings}
                instructors={instructors}
                vehicles={vehicles}
                onSave={saveVehicleBinding}
              />
            ) : null}

            {operationsSection === 'maintenance' ? (
              <section className="split-panel">
                <SurfaceCard title="工单列表" subtitle="工单与处理表单拆开，交互更接近样例系统">
                  <AdminDataTable
                    caption="维修工单"
                    rows={maintenanceOrders}
                    rowKey={(row) => row.id}
                    selectedKey={selectedMaintenanceOrder?.id}
                    onSelect={(row) => setSelectedMaintenanceOrderId(row.id)}
                    columns={[
                      {
                        key: 'title',
                        title: '工单',
                        render: (row) => (
                          <div className="table-main-cell">
                            <strong>{row.title}</strong>
                            <span>{vehicleMap.get(row.vehicleId)?.plateNo ?? row.vehicleId}</span>
                          </div>
                        ),
                      },
                      {
                        key: 'status',
                        title: '状态',
                        className: 'cell-narrow',
                        render: (row) => row.status,
                      },
                      {
                        key: 'cost',
                        title: '费用',
                        className: 'cell-narrow',
                        render: (row) => row.cost,
                      },
                    ]}
                  />
                </SurfaceCard>
                <MaintenanceOrderEditor
                  order={selectedMaintenanceOrder}
                  vehicles={vehicles}
                  onCreate={createOrder}
                  onStart={startOrder}
                  onComplete={completeOrder}
                />
              </section>
            ) : null}

            {operationsSection === 'notices' ? (
              <section className="split-panel">
                <SurfaceCard title="公告列表" subtitle="公告列表左侧展示，右侧负责编辑与发布">
                  <AdminDataTable
                    caption="公告列表"
                    rows={notices}
                    rowKey={(row) => row.id}
                    selectedKey={selectedNotice?.id}
                    onSelect={(row) => setSelectedNoticeId(row.id)}
                    columns={[
                      {
                        key: 'title',
                        title: '公告',
                        render: (row) => (
                          <div className="table-main-cell">
                            <strong>{row.title}</strong>
                            <span>{row.targetRoles.join('、') || '-'}</span>
                          </div>
                        ),
                      },
                      {
                        key: 'status',
                        title: '状态',
                        className: 'cell-narrow',
                        render: (row) => row.status,
                      },
                    ]}
                  />
                </SurfaceCard>
                <NoticeEditor
                  notice={selectedNotice}
                  stats={
                    selectedNotice
                      ? noticeMessageStats.find((item) => item.noticeId === selectedNotice.id) ?? null
                      : null
                  }
                  onSave={saveNotice}
                  onPublish={publishNoticeById}
                  onRevoke={revokeNoticeById}
                />
              </section>
            ) : null}

            {operationsSection === 'messages' ? (
              <SystemMessageEditor onSend={sendSystemMessage} />
            ) : null}

            {operationsSection === 'dashboard' ? (
              <SurfaceCard title="运营数据大盘" subtitle="近期报名趋势、各科通过率、教练热度排行与车辆使用分布">
                <div className="dashboard-kpis">
                  <div className="kpi-card">
                    <span>近 30 天报名量</span>
                    <strong>
                      {dashboardSnapshot.enrollmentTrend.reduce((sum, item) => sum + item.count, 0)}
                    </strong>
                  </div>
                  <div className="kpi-card">
                    <span>模拟考通过率</span>
                    <strong>{dashboardSnapshot.examPassRate.toFixed(1)}%</strong>
                  </div>
                  <div className="kpi-card">
                    <span>高热度教练</span>
                    <strong>{dashboardSnapshot.instructorHeat[0]?.instructorName || '-'}</strong>
                  </div>
                  <div className="kpi-card">
                    <span>高频时段</span>
                    <strong>{dashboardSnapshot.vehicleUsageByHour[0]?.hour || '-'}</strong>
                  </div>
                </div>
                <div className="dashboard-grid">
                  <TrendLine
                    title="近期报名人数趋势"
                    points={dashboardSnapshot.enrollmentTrend.map((item) => ({
                      label: item.date.slice(5),
                      value: item.count,
                    }))}
                  />
                  <TrendBars
                    title="各科目通过率统计"
                    colorClass="amber"
                    points={dashboardSnapshot.subjectPassRates.map((item) => ({
                      label: item.subject,
                      value: Math.round(item.passRate),
                    }))}
                  />
                  <TrendBars
                    title="教练被预约热度排行"
                    colorClass="blue"
                    points={dashboardSnapshot.instructorHeat.map((item) => ({
                      label: item.instructorName,
                      value: item.appointmentCount,
                    }))}
                  />
                  <TrendBars
                    title="车辆高频使用时段"
                    colorClass="teal"
                    points={dashboardSnapshot.vehicleUsageByHour.map((item) => ({
                      label: item.hour,
                      value: item.count,
                    }))}
                  />
                </div>
              </SurfaceCard>
            ) : null}
          </section>
        ) : null}

        {activeTab === 'stability' ? (
          <section className="grid-2">
            <SurfaceCard title="状态机一致性自检" subtitle="回归：核心流程与数据一致性">
              <div className="actions-row">
                <DotTag
                  label={`健康分 ${stabilityReport.score}`}
                  color={stabilityReport.failedCount > 0 ? '#f59e0b' : '#16a34a'}
                />
                <p>
                  通过 {stabilityReport.passedCount} / 失败 {stabilityReport.failedCount}
                </p>
                <button onClick={() => setVersion((value) => value + 1)}>重新执行自检</button>
              </div>
              <p>报告时间：{formatDateTime(stabilityReport.generatedAt)}</p>
              <ul>
                {stabilityReport.items.map((item) => (
                  <li key={item.id} className="list-item">
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.detail}</p>
                    </div>
                    <div className="actions-column">
                      <DotTag
                        label={item.passed ? '通过' : '失败'}
                        color={item.passed ? '#16a34a' : '#dc2626'}
                      />
                      <DotTag
                        label={item.severity}
                        color={
                          item.severity === STABILITY_CHECK_SEVERITY.ERROR
                            ? '#dc2626'
                            : item.severity === STABILITY_CHECK_SEVERITY.WARN
                              ? '#f59e0b'
                              : '#475569'
                        }
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </SurfaceCard>

            <SurfaceCard title="上线准备核对" subtitle="灰度/回滚/监控告警清单">
              <p>1. 已完成：构建产物校验与主流程自检。</p>
              <p>2. 待执行：灰度流量切换与回滚演练（详见 docs）。</p>
              <p>3. 待执行：监控告警接入（接口失败率、消息堆积、登录异常）。</p>
              <p>
                参考文档：
                <code>docs/M6稳定性与上线准备清单.md</code>
              </p>
            </SurfaceCard>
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
