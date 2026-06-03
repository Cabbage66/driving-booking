export const ENROLLMENT_STATUS = {
  PENDING: 0,
  APPROVED: 1,
  REJECTED: 2,
} as const

export type EnrollmentStatus =
  (typeof ENROLLMENT_STATUS)[keyof typeof ENROLLMENT_STATUS]

export const APPOINTMENT_STATUS = {
  PENDING_CONFIRM: 1,
  BOOKED: 2,
  COMPLETED: 3,
  CANCELED: 4,
  REJECTED: 5,
  NO_SHOW: 6,
} as const

export type AppointmentStatus =
  (typeof APPOINTMENT_STATUS)[keyof typeof APPOINTMENT_STATUS]

export const SCHEDULE_STATUS = {
  AVAILABLE: 1,
  FULL: 2,
  CLOSED: 3,
  FROZEN: 4,
} as const

export type ScheduleStatus =
  (typeof SCHEDULE_STATUS)[keyof typeof SCHEDULE_STATUS]

export const STATUS_LABELS = {
  enrollment: {
    [ENROLLMENT_STATUS.PENDING]: '待审核',
    [ENROLLMENT_STATUS.APPROVED]: '已通过',
    [ENROLLMENT_STATUS.REJECTED]: '已拒绝',
  },
  appointment: {
    [APPOINTMENT_STATUS.PENDING_CONFIRM]: '待确认',
    [APPOINTMENT_STATUS.BOOKED]: '已预约',
    [APPOINTMENT_STATUS.COMPLETED]: '已完成',
    [APPOINTMENT_STATUS.CANCELED]: '已取消',
    [APPOINTMENT_STATUS.REJECTED]: '已拒绝',
    [APPOINTMENT_STATUS.NO_SHOW]: '已失约',
  },
  schedule: {
    [SCHEDULE_STATUS.AVAILABLE]: '可预约',
    [SCHEDULE_STATUS.FULL]: '已满',
    [SCHEDULE_STATUS.CLOSED]: '已关闭',
    [SCHEDULE_STATUS.FROZEN]: '冻结',
  },
} as const
