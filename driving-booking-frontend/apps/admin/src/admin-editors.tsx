import { NotificationOutlined } from '@ant-design/icons'
import { useEffect, useState } from 'react'
import {
  ENROLLMENT_STATUS,
  INSTRUCTOR_WORK_STATUS,
  MAINTENANCE_ORDER_STATUS,
  NOTICE_STATUS,
  SCHEDULE_STATUS,
  STATUS_LABELS,
  VEHICLE_STATUS,
  type DemoUserAccount,
  type DrivingVehicle,
  type InstructorSchedule,
  type InstructorVehicleBinding,
  type InstructorWorkStatus,
  type SystemNotice,
  type TrainingAppointment,
  type TrainingEvaluation,
  type TrainingSessionRecord,
  type VehicleMaintenanceOrder,
  type VehicleStatus,
} from '@driving-booking/business'
import { USER_ROLES, type UserRole } from '@driving-booking/constants'
import { DotTag, SurfaceCard } from '@driving-booking/ui'
import { DetailGrid, EmptyPanel } from './admin-components'

type SaveInstructorDraft = {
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

type SaveVehicleDraft = {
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

type SaveNoticeDraft = {
  id?: string
  title: string
  content: string
  targetRoles: UserRole[]
}

export function EnrollmentAssignmentEditor({
  student,
  instructors,
  onAssign,
}: {
  student: DemoUserAccount | null
  instructors: DemoUserAccount[]
  onAssign: (studentId: string, instructorId: string) => void
}) {
  const [assignedInstructorId, setAssignedInstructorId] = useState('')

  useEffect(() => {
    setAssignedInstructorId(student?.assignedInstructorId ?? '')
  }, [student])

  return (
    <SurfaceCard title="学员详情" subtitle="在详情中查看档案、审核状态和教练分配">
      {student ? (
        <>
          <DetailGrid
            items={[
              { label: '姓名', value: student.name },
              { label: '用户名', value: student.username },
              { label: '手机号', value: student.phone },
              { label: '邮箱', value: student.email || '-' },
              {
                label: '报名状态',
                value:
                  STATUS_LABELS.enrollment[
                    student.enrollmentStatus ?? ENROLLMENT_STATUS.PENDING
                  ],
              },
              {
                label: '当前教练',
                value:
                  instructors.find((item) => item.id === student.assignedInstructorId)?.name ??
                  '未分配',
              },
            ]}
          />
          {student.enrollmentRejectReason ? (
            <p className="helper-text">最近拒绝原因：{student.enrollmentRejectReason}</p>
          ) : null}
          <div className="detail-panel">
            <div className="detail-panel-head">
              <strong>分配 / 改派教练</strong>
              <span>已审核通过的学员才允许分配在岗教练</span>
            </div>
            <label>
              教练选择
              <select
                value={assignedInstructorId}
                onChange={(event) => setAssignedInstructorId(event.target.value)}
              >
                <option value="">选择教练</option>
                {instructors
                  .filter((item) => item.instructorStatus === INSTRUCTOR_WORK_STATUS.ACTIVE)
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
              </select>
            </label>
            <div className="actions-row">
              <button
                onClick={() => onAssign(student.id, assignedInstructorId)}
                disabled={student.enrollmentStatus !== ENROLLMENT_STATUS.APPROVED}
              >
                保存教练分配
              </button>
            </div>
          </div>
        </>
      ) : (
        <EmptyPanel
          icon={<NotificationOutlined />}
          title="请选择学员"
          description="从左侧表格选择一名学员后查看详细资料和教练分配。"
        />
      )}
    </SurfaceCard>
  )
}

export function EnrollmentReviewEditor({
  student,
  onReview,
}: {
  student: DemoUserAccount | null
  onReview: (studentId: string, approved: boolean, reason: string) => void
}) {
  const [reason, setReason] = useState('')

  useEffect(() => {
    setReason(student?.enrollmentRejectReason ?? '')
  }, [student])

  return (
    <SurfaceCard title="报名审核详情" subtitle="注册可立即登录，审核只控制后续报名与练车流程">
      {student ? (
        <>
          <DetailGrid
            items={[
              { label: '姓名', value: student.name },
              { label: '手机号', value: student.phone },
              { label: '邮箱', value: student.email || '-' },
              { label: '当前状态', value: '待审核' },
            ]}
          />
          <label>
            拒绝原因
            <input
              placeholder="审核拒绝时填写原因"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
          <div className="actions-row">
            <button onClick={() => onReview(student.id, true, reason)}>审核通过</button>
            <button className="secondary-btn" onClick={() => onReview(student.id, false, reason)}>
              审核拒绝
            </button>
          </div>
        </>
      ) : (
        <EmptyPanel
          icon={<NotificationOutlined />}
          title="没有待审核学员"
          description="当前没有待审核的报名记录，或请先从左侧列表选择学员。"
        />
      )}
    </SurfaceCard>
  )
}

export function InstructorAccountEditor({
  instructor,
  onSave,
}: {
  instructor: DemoUserAccount | null
  onSave: (draft: SaveInstructorDraft) => void
}) {
  const [draft, setDraft] = useState<SaveInstructorDraft>({
    username: '',
    password: '',
    name: '',
    phone: '',
    email: '',
    instructorNo: '',
    instructorIdCard: '',
    instructorTeachSubject: '2,3',
    instructorHireDate: '',
    instructorIntro: '',
    instructorQualification: '',
    instructorCarTypes: '',
    instructorYears: 0,
    instructorStatus: INSTRUCTOR_WORK_STATUS.ACTIVE,
  })
  const [passwordConfirm, setPasswordConfirm] = useState('')

  useEffect(() => {
    setDraft({
      id: instructor?.id,
      username: instructor?.username ?? '',
      password: '',
      name: instructor?.name ?? '',
      phone: instructor?.phone ?? '',
      email: instructor?.email ?? '',
      instructorNo: instructor?.instructorNo ?? '',
      instructorIdCard: instructor?.instructorIdCard ?? '',
      instructorTeachSubject: instructor?.instructorTeachSubject ?? '2,3',
      instructorHireDate: instructor?.instructorHireDate?.slice(0, 10) ?? '',
      instructorIntro: instructor?.instructorIntro ?? '',
      instructorQualification: instructor?.instructorQualification ?? '',
      instructorCarTypes: instructor?.instructorCarTypes ?? '',
      instructorYears: instructor?.instructorYears ?? 0,
      instructorStatus: instructor?.instructorStatus ?? INSTRUCTOR_WORK_STATUS.ACTIVE,
    })
    setPasswordConfirm('')
  }, [instructor])

  const updateDraft = <K extends keyof SaveInstructorDraft>(key: K, value: SaveInstructorDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  const resetCreate = () => {
    setDraft({
      username: '',
      password: '',
      name: '',
      phone: '',
      email: '',
      instructorNo: '',
      instructorIdCard: '',
      instructorTeachSubject: '2,3',
      instructorHireDate: '',
      instructorIntro: '',
      instructorQualification: '',
      instructorCarTypes: '',
      instructorYears: 0,
      instructorStatus: INSTRUCTOR_WORK_STATUS.ACTIVE,
    })
    setPasswordConfirm('')
  }

  return (
    <SurfaceCard
      title={draft.id ? '编辑教练账号' : '新增教练账号'}
      subtitle="账号页负责用户名、密码、状态和基础身份信息录入"
    >
      <div className="grid-2 compact-form-grid">
        <label>
          用户名
          <input
            value={draft.username}
            onChange={(event) => updateDraft('username', event.target.value)}
          />
        </label>
        <label>
          状态
          <select
            value={draft.instructorStatus}
            onChange={(event) =>
              updateDraft('instructorStatus', event.target.value as InstructorWorkStatus)
            }
          >
            <option value={INSTRUCTOR_WORK_STATUS.ACTIVE}>在岗</option>
            <option value={INSTRUCTOR_WORK_STATUS.DISABLED}>停用</option>
            <option value={INSTRUCTOR_WORK_STATUS.LEFT}>离职</option>
          </select>
        </label>
        <label>
          密码{draft.id ? '（修改时填写）' : ''}
          <input
            type="password"
            value={draft.password ?? ''}
            onChange={(event) => updateDraft('password', event.target.value)}
          />
        </label>
        <label>
          确认密码
          <input
            type="password"
            value={passwordConfirm}
            onChange={(event) => setPasswordConfirm(event.target.value)}
          />
        </label>
        <label>
          教练姓名
          <input value={draft.name} onChange={(event) => updateDraft('name', event.target.value)} />
        </label>
        <label>
          手机号
          <input value={draft.phone} onChange={(event) => updateDraft('phone', event.target.value)} />
        </label>
        <label className="span-2">
          邮箱
          <input value={draft.email} onChange={(event) => updateDraft('email', event.target.value)} />
        </label>
        <label>
          教练编号
          <input
            value={draft.instructorNo ?? ''}
            onChange={(event) => updateDraft('instructorNo', event.target.value)}
          />
        </label>
        <label>
          身份证号
          <input
            value={draft.instructorIdCard ?? ''}
            onChange={(event) => updateDraft('instructorIdCard', event.target.value)}
          />
        </label>
      </div>
      <div className="actions-row">
        <button
          onClick={() =>
            onSave({
              ...draft,
              passwordConfirm,
            } as SaveInstructorDraft & { passwordConfirm: string })
          }
        >
          {draft.id ? '保存账号信息' : '创建教练账号'}
        </button>
        <button className="ghost-btn" onClick={resetCreate}>
          新建空白表单
        </button>
      </div>
    </SurfaceCard>
  )
}

export function InstructorProfileEditor({
  instructor,
  onSave,
}: {
  instructor: DemoUserAccount | null
  onSave: (draft: SaveInstructorDraft) => void
}) {
  const [draft, setDraft] = useState<SaveInstructorDraft>({
    username: '',
    name: '',
    phone: '',
    email: '',
    instructorNo: '',
    instructorIdCard: '',
    instructorTeachSubject: '2,3',
    instructorHireDate: '',
    instructorIntro: '',
    instructorQualification: '',
    instructorCarTypes: '',
    instructorYears: 0,
    instructorStatus: INSTRUCTOR_WORK_STATUS.ACTIVE,
  })

  useEffect(() => {
    setDraft({
      id: instructor?.id,
      username: instructor?.username ?? '',
      name: instructor?.name ?? '',
      phone: instructor?.phone ?? '',
      email: instructor?.email ?? '',
      instructorNo: instructor?.instructorNo ?? '',
      instructorIdCard: instructor?.instructorIdCard ?? '',
      instructorTeachSubject: instructor?.instructorTeachSubject ?? '2,3',
      instructorHireDate: instructor?.instructorHireDate?.slice(0, 10) ?? '',
      instructorIntro: instructor?.instructorIntro ?? '',
      instructorQualification: instructor?.instructorQualification ?? '',
      instructorCarTypes: instructor?.instructorCarTypes ?? '',
      instructorYears: instructor?.instructorYears ?? 0,
      instructorStatus: instructor?.instructorStatus ?? INSTRUCTOR_WORK_STATUS.ACTIVE,
    })
  }, [instructor])

  const updateDraft = <K extends keyof SaveInstructorDraft>(key: K, value: SaveInstructorDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  return (
    <SurfaceCard title="档案详情维护" subtitle="分离教练详细信息维护，贴近主数据页面交互">
      {instructor ? (
        <>
          <DetailGrid
            items={[
              { label: '账号', value: instructor.username },
              { label: '姓名', value: instructor.name },
              { label: '手机号', value: instructor.phone },
              { label: '邮箱', value: instructor.email || '-' },
              { label: '教练编号', value: instructor.instructorNo || '-' },
              { label: '身份证号', value: instructor.instructorIdCard || '-' },
              { label: '教学科目', value: instructor.instructorTeachSubject || '-' },
              { label: '入职日期', value: instructor.instructorHireDate?.slice(0, 10) || '-' },
              { label: '资质说明', value: instructor.instructorQualification || '-' },
            ]}
          />
          <div className="grid-2 compact-form-grid">
            <label>
              教练姓名
              <input value={draft.name} onChange={(event) => updateDraft('name', event.target.value)} />
            </label>
            <label>
              手机号
              <input value={draft.phone} onChange={(event) => updateDraft('phone', event.target.value)} />
            </label>
            <label>
              邮箱
              <input value={draft.email} onChange={(event) => updateDraft('email', event.target.value)} />
            </label>
            <label>
              教练编号
              <input
                value={draft.instructorNo ?? ''}
                onChange={(event) => updateDraft('instructorNo', event.target.value)}
              />
            </label>
            <label>
              身份证号
              <input
                value={draft.instructorIdCard ?? ''}
                onChange={(event) => updateDraft('instructorIdCard', event.target.value)}
              />
            </label>
            <label>
              教学科目
              <input
                placeholder="例如 2,3"
                value={draft.instructorTeachSubject ?? ''}
                onChange={(event) => updateDraft('instructorTeachSubject', event.target.value)}
              />
            </label>
            <label>
              入职日期
              <input
                type="date"
                value={draft.instructorHireDate ?? ''}
                onChange={(event) => updateDraft('instructorHireDate', event.target.value)}
              />
            </label>
            <label>
              教练资质
              <input
                value={draft.instructorQualification}
                onChange={(event) =>
                  updateDraft('instructorQualification', event.target.value)
                }
              />
            </label>
            <label>
              准教车型
              <input
                value={draft.instructorCarTypes}
                onChange={(event) => updateDraft('instructorCarTypes', event.target.value)}
              />
            </label>
            <label>
              教龄（年）
              <input
                type="number"
                value={draft.instructorYears}
                onChange={(event) =>
                  updateDraft('instructorYears', Number(event.target.value || '0'))
                }
              />
            </label>
            <label className="span-2">
              教练简介
              <textarea
                rows={3}
                value={draft.instructorIntro ?? ''}
                onChange={(event) => updateDraft('instructorIntro', event.target.value)}
              />
            </label>
          </div>
          <div className="actions-row">
            <button onClick={() => onSave(draft)}>保存档案信息</button>
          </div>
        </>
      ) : (
        <EmptyPanel
          icon={<NotificationOutlined />}
          title="请选择教练"
          description="从左侧表格选择一名教练后查看并维护档案信息。"
        />
      )}
    </SurfaceCard>
  )
}

export function CategoryEditor({
  categories,
  onSave,
}: {
  categories: { id: string; name: string; parentId?: string | null }[]
  onSave: (name: string, parentId: string) => void
}) {
  const [name, setName] = useState('')
  const [parentId, setParentId] = useState('ROOT')

  useEffect(() => {
    if (!parentId) {
      setParentId('ROOT')
    }
  }, [parentId])

  return (
    <div className="compact-editor">
      <div className="grid-2 compact-form-grid">
        <label>
          分类名称
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label>
          父级分类
          <select value={parentId} onChange={(event) => setParentId(event.target.value)}>
            <option value="ROOT">无（顶级）</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="actions-row">
        <button onClick={() => onSave(name, parentId)}>保存分类</button>
        <button
          className="ghost-btn"
          onClick={() => {
            setName('')
            setParentId('ROOT')
          }}
        >
          清空
        </button>
      </div>
    </div>
  )
}

export function ExamPassScoreEditor({
  score,
  onSave,
}: {
  score: number
  onSave: (nextScore: number) => void
}) {
  const [value, setValue] = useState(String(score))

  useEffect(() => {
    setValue(String(score))
  }, [score])

  return (
    <SurfaceCard title="模拟考分数线" subtitle="分数线配置独立显示，交互更轻">
      <p>当前分数线：{score}</p>
      <label>
        新分数线
        <input
          type="number"
          min={1}
          max={100}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      </label>
      <div className="actions-row">
        <button onClick={() => onSave(Number(value))}>保存分数线</button>
      </div>
    </SurfaceCard>
  )
}

export function ScheduleFreezeEditor({
  schedule,
  instructorName,
  onToggle,
}: {
  schedule: InstructorSchedule | null
  instructorName: string
  onToggle: (scheduleId: string, nextFrozen: boolean, reason: string) => void
}) {
  const [reason, setReason] = useState('')

  useEffect(() => {
    setReason(schedule?.freezeReason ?? '')
  }, [schedule])

  return (
    <SurfaceCard title="排班治理" subtitle="按排班维度执行冻结与解冻，不再在列表中直接输入">
      {schedule ? (
        <>
          <DetailGrid
            items={[
              { label: '训练科目', value: schedule.subject },
              { label: '教练', value: instructorName || schedule.instructorId },
              { label: '容量', value: `${schedule.reservedCount}/${schedule.maxStudentCount}` },
              { label: '状态', value: STATUS_LABELS.schedule[schedule.scheduleStatus] },
            ]}
          />
          <label>
            冻结原因
            <textarea
              rows={3}
              placeholder="冻结时填写原因，解冻时可留空"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
          <div className="actions-row">
            <button
              onClick={() =>
                onToggle(
                  schedule.id,
                  schedule.scheduleStatus !== SCHEDULE_STATUS.FROZEN,
                  reason,
                )
              }
              disabled={schedule.scheduleStatus === SCHEDULE_STATUS.CLOSED}
            >
              {schedule.scheduleStatus === SCHEDULE_STATUS.FROZEN ? '解冻排班' : '冻结排班'}
            </button>
          </div>
        </>
      ) : (
        <EmptyPanel
          icon={<NotificationOutlined />}
          title="请选择排班"
          description="从左侧表格选择一条排班后查看详情并执行冻结。"
        />
      )}
    </SurfaceCard>
  )
}

export function AppointmentAdminEditor({
  appointment,
  summary,
  onCancel,
  canCancel,
}: {
  appointment: TrainingAppointment | null
  summary: string
  onCancel: (appointmentId: string, reason: string) => void
  canCancel: boolean
}) {
  const [reason, setReason] = useState('')

  useEffect(() => {
    setReason(appointment?.cancelReason ?? '')
  }, [appointment])

  return (
    <SurfaceCard title="预约异常处理" subtitle="使用表格选中预约后，在右侧完成取消处理">
      {appointment ? (
        <>
          <DetailGrid
            items={[
              { label: '预约状态', value: STATUS_LABELS.appointment[appointment.status] },
              { label: '预约摘要', value: summary || appointment.id },
              { label: '拒绝原因', value: appointment.rejectReason || '-' },
              { label: '取消原因', value: appointment.cancelReason || '-' },
            ]}
          />
          {canCancel ? (
            <>
              <label>
                管理员取消原因
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                />
              </label>
              <div className="actions-row">
                <button onClick={() => onCancel(appointment.id, reason)}>管理员取消</button>
              </div>
            </>
          ) : (
            <p className="helper-text">当前状态不允许管理员取消。</p>
          )}
        </>
      ) : (
        <EmptyPanel
          icon={<NotificationOutlined />}
          title="请选择预约"
          description="从左侧表格选择一条预约后查看详细状态和人工处理入口。"
        />
      )}
    </SurfaceCard>
  )
}

export function TrainingRecordCorrectionEditor({
  record,
  onSave,
}: {
  record: TrainingSessionRecord | null
  onSave: (recordId: string, masteryLevel: number, addedHours: number, note: string) => void
}) {
  const [masteryLevel, setMasteryLevel] = useState('80')
  const [addedHours, setAddedHours] = useState('1.5')
  const [note, setNote] = useState('')

  useEffect(() => {
    setMasteryLevel(record ? String(record.masteryLevel) : '80')
    setAddedHours(record ? String(record.addedHours) : '1.5')
    setNote(record?.correctionNote ?? '')
  }, [record])

  return (
    <SurfaceCard title="训练记录纠错" subtitle="选中记录后在右侧修正，不再在长列表中逐行输入">
      {record ? (
        <>
          <DetailGrid
            items={[
              { label: '训练科目', value: record.subject },
              { label: '当前掌握度', value: record.masteryLevel },
              { label: '当前学时', value: record.addedHours },
              { label: '最近纠错', value: record.correctionNote || '-' },
            ]}
          />
          <label>
            修正掌握度
            <input
              type="number"
              min={0}
              max={100}
              value={masteryLevel}
              onChange={(event) => setMasteryLevel(event.target.value)}
            />
          </label>
          <label>
            修正新增学时
            <input
              type="number"
              min={0.1}
              max={8}
              step="0.1"
              value={addedHours}
              onChange={(event) => setAddedHours(event.target.value)}
            />
          </label>
          <label>
            纠错备注
            <textarea rows={3} value={note} onChange={(event) => setNote(event.target.value)} />
          </label>
          <div className="actions-row">
            <button
              onClick={() =>
                onSave(record.id, Number(masteryLevel), Number(addedHours), note || '管理员纠错')
              }
            >
              提交纠错
            </button>
          </div>
        </>
      ) : (
        <EmptyPanel
          icon={<NotificationOutlined />}
          title="请选择训练记录"
          description="从左侧表格选择训练记录后查看详情并执行纠错。"
        />
      )}
    </SurfaceCard>
  )
}

export function TrainingEvaluationEditor({
  evaluation,
  onToggle,
}: {
  evaluation: TrainingEvaluation | null
  onToggle: (evaluation: TrainingEvaluation, abnormal: boolean, note: string) => void
}) {
  const [note, setNote] = useState('')

  useEffect(() => {
    setNote(evaluation?.handleNote ?? '')
  }, [evaluation])

  return (
    <SurfaceCard title="评价治理" subtitle="集中查看评分与异常处理，不再在长列表中输入备注">
      {evaluation ? (
        <>
          <DetailGrid
            items={[
              { label: '教学评分', value: evaluation.teachingScore },
              { label: '车辆评分', value: evaluation.vehicleScore },
              { label: '服务评分', value: evaluation.serviceScore },
              { label: '综合得分', value: evaluation.averageScore },
            ]}
          />
          <p className="helper-text">评价内容：{evaluation.comment || '无'}</p>
          <label>
            处理备注
            <textarea rows={3} value={note} onChange={(event) => setNote(event.target.value)} />
          </label>
          <div className="actions-row">
            <button onClick={() => onToggle(evaluation, !evaluation.abnormal, note)}>
              {evaluation.abnormal ? '解除异常' : '标记异常'}
            </button>
          </div>
        </>
      ) : (
        <EmptyPanel
          icon={<NotificationOutlined />}
          title="请选择评价"
          description="从左侧表格选择一条评价后查看详情并执行异常处理。"
        />
      )}
    </SurfaceCard>
  )
}

export function VehicleArchiveEditor({
  vehicle,
  onSave,
}: {
  vehicle: DrivingVehicle | null
  onSave: (draft: SaveVehicleDraft) => void
}) {
  const [draft, setDraft] = useState<SaveVehicleDraft>({
    plateNo: '',
    model: '',
    brand: '',
    subjectType: 2,
    seatCount: 5,
    purchaseDate: '',
    status: VEHICLE_STATUS.NORMAL,
    currentMileage: 0,
    remark: '',
  })

  useEffect(() => {
    setDraft({
      id: vehicle?.id,
      plateNo: vehicle?.plateNo ?? '',
      model: vehicle?.model ?? '',
      brand: vehicle?.brand ?? '',
      subjectType: vehicle?.subjectType ?? 2,
      seatCount: vehicle?.seatCount ?? 5,
      purchaseDate: vehicle?.purchaseDate?.slice(0, 10) ?? '',
      status: vehicle?.status ?? VEHICLE_STATUS.NORMAL,
      currentMileage: vehicle?.currentMileage ?? 0,
      remark: vehicle?.remark ?? '',
    })
  }, [vehicle])

  const updateDraft = <K extends keyof SaveVehicleDraft>(key: K, value: SaveVehicleDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  return (
    <SurfaceCard title={draft.id ? '编辑车辆档案' : '新增车辆档案'} subtitle="改成主数据样式，使用表格选中后右侧编辑">
      <div className="grid-2 compact-form-grid">
        <label>
          车牌号
          <input
            value={draft.plateNo}
            onChange={(event) => updateDraft('plateNo', event.target.value)}
          />
        </label>
        <label>
          车型
          <input
            value={draft.model}
            onChange={(event) => updateDraft('model', event.target.value)}
          />
        </label>
        <label>
          品牌
          <input
            value={draft.brand ?? ''}
            onChange={(event) => updateDraft('brand', event.target.value)}
          />
        </label>
        <label>
          所属科目
          <select
            value={draft.subjectType ?? 2}
            onChange={(event) => updateDraft('subjectType', Number(event.target.value))}
          >
            <option value={2}>科目二</option>
            <option value={3}>科目三</option>
          </select>
        </label>
        <label>
          座位数
          <input
            type="number"
            min={1}
            value={draft.seatCount ?? 5}
            onChange={(event) => updateDraft('seatCount', Number(event.target.value || '0'))}
          />
        </label>
        <label>
          购入日期
          <input
            type="date"
            value={draft.purchaseDate ?? ''}
            onChange={(event) => updateDraft('purchaseDate', event.target.value)}
          />
        </label>
        <label>
          当前里程
          <input
            type="number"
            min={0}
            step="0.1"
            value={draft.currentMileage ?? 0}
            onChange={(event) => updateDraft('currentMileage', Number(event.target.value || '0'))}
          />
        </label>
        <label>
          状态
          <select
            value={draft.status}
            onChange={(event) => updateDraft('status', event.target.value as VehicleStatus)}
          >
            <option value={VEHICLE_STATUS.NORMAL}>正常</option>
            <option value={VEHICLE_STATUS.MAINTENANCE}>维修中</option>
            <option value={VEHICLE_STATUS.DISABLED}>停用</option>
            <option value={VEHICLE_STATUS.SCRAPPED}>报废</option>
          </select>
        </label>
        <label className="span-2">
          备注
          <textarea
            rows={3}
            value={draft.remark ?? ''}
            onChange={(event) => updateDraft('remark', event.target.value)}
          />
        </label>
      </div>
      <div className="actions-row">
        <button onClick={() => onSave(draft)}>{draft.id ? '保存车辆' : '新增车辆'}</button>
        <button
          className="ghost-btn"
          onClick={() =>
            setDraft({
              plateNo: '',
              model: '',
              brand: '',
              subjectType: 2,
              seatCount: 5,
              purchaseDate: '',
              status: VEHICLE_STATUS.NORMAL,
              currentMileage: 0,
              remark: '',
            })
          }
        >
          新建空白表单
        </button>
      </div>
    </SurfaceCard>
  )
}

export function VehicleBindingEditor({
  bindings,
  instructors,
  vehicles,
  onSave,
}: {
  bindings: InstructorVehicleBinding[]
  instructors: DemoUserAccount[]
  vehicles: DrivingVehicle[]
  onSave: (input: {
    instructorId: string
    vehicleId: string
    isPrimary: boolean
    validFrom: string
    validTo: string
  }) => void
}) {
  const [instructorId, setInstructorId] = useState('')
  const [vehicleId, setVehicleId] = useState('')
  const [primary, setPrimary] = useState(true)
  const [validFrom, setValidFrom] = useState('')
  const [validTo, setValidTo] = useState('')

  useEffect(() => {
    if (!instructorId && instructors[0]) {
      setInstructorId(instructors[0].id)
    }
    if (!vehicleId && vehicles[0]) {
      setVehicleId(vehicles[0].id)
    }
    if (!validFrom) {
      setValidFrom(new Date().toISOString().slice(0, 10))
    }
    if (!validTo) {
      const date = new Date()
      date.setFullYear(date.getFullYear() + 1)
      setValidTo(date.toISOString().slice(0, 10))
    }
  }, [instructorId, instructors, validFrom, validTo, vehicleId, vehicles])

  return (
    <SurfaceCard title="人车绑定管理" subtitle="主要维护关系，列表放在下方统一查看">
      <div className="grid-2 compact-form-grid">
        <label>
          教练
          <select value={instructorId} onChange={(event) => setInstructorId(event.target.value)}>
            {instructors.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          车辆
          <select value={vehicleId} onChange={(event) => setVehicleId(event.target.value)}>
            {vehicles.map((item) => (
              <option key={item.id} value={item.id}>
                {item.plateNo} / {item.model}
              </option>
            ))}
          </select>
        </label>
        <label>
          是否主车
          <select value={primary ? 'Y' : 'N'} onChange={(event) => setPrimary(event.target.value === 'Y')}>
            <option value="Y">是</option>
            <option value="N">否</option>
          </select>
        </label>
        <label>
          生效日期
          <input type="date" value={validFrom} onChange={(event) => setValidFrom(event.target.value)} />
        </label>
        <label>
          失效日期
          <input type="date" value={validTo} onChange={(event) => setValidTo(event.target.value)} />
        </label>
      </div>
      <div className="actions-row">
        <button onClick={() => onSave({ instructorId, vehicleId, isPrimary: primary, validFrom, validTo })}>
          保存绑定
        </button>
      </div>
      <div className="detail-panel">
        <div className="detail-panel-head">
          <strong>当前绑定列表</strong>
          <span>按生效区间展示教练与车辆关系</span>
        </div>
        <ul className="plain-list">
          {bindings.map((item) => (
            <li key={item.id}>
              {instructors.find((row) => row.id === item.instructorId)?.name ?? item.instructorId}
              {' / '}
              {vehicles.find((row) => row.id === item.vehicleId)?.plateNo ?? item.vehicleId}
              {' / '}
              {item.isPrimary ? '主车' : '副车'}
              {' / '}
              {item.validFrom.slice(0, 10)} ~ {item.validTo.slice(0, 10)}
            </li>
          ))}
        </ul>
      </div>
    </SurfaceCard>
  )
}

export function MaintenanceOrderEditor({
  order,
  vehicles,
  onCreate,
  onStart,
  onComplete,
}: {
  order: VehicleMaintenanceOrder | null
  vehicles: DrivingVehicle[]
  onCreate: (vehicleId: string, title: string, description: string) => void
  onStart: (orderId: string) => void
  onComplete: (orderId: string, cost: number) => void
}) {
  const [vehicleId, setVehicleId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [cost, setCost] = useState('')

  useEffect(() => {
    if (!vehicleId && vehicles[0]) {
      setVehicleId(vehicles[0].id)
    }
  }, [vehicleId, vehicles])

  useEffect(() => {
    setCost(order ? String(order.cost ?? '') : '')
  }, [order])

  const submitCreate = () => {
    if (!vehicleId || !title.trim() || !description.trim()) {
      return
    }
    onCreate(vehicleId, title.trim(), description.trim())
    setTitle('')
    setDescription('')
  }

  return (
    <SurfaceCard title="维修工单流程" subtitle="左侧查看工单，右侧创建新单或处理当前选中工单">
      <div className="detail-panel">
        <div className="detail-panel-head">
          <strong>新建工单</strong>
          <span>登记后会联动车辆进入维修状态</span>
        </div>
        <label>
          车辆
          <select value={vehicleId} onChange={(event) => setVehicleId(event.target.value)}>
            <option value="">请选择车辆</option>
            {vehicles.map((item) => (
              <option key={item.id} value={item.id}>
                {item.plateNo} / {item.model}
              </option>
            ))}
          </select>
        </label>
        <label>
          工单标题
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="例如：离合器异响" />
        </label>
        <label>
          工单描述
          <textarea
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="请填写故障现象、发现时间和处理备注"
          />
        </label>
        <div className="actions-row">
          <button
            onClick={submitCreate}
            disabled={!vehicleId || !title.trim() || !description.trim()}
          >
            登记工单
          </button>
        </div>
      </div>

      <div className="detail-panel">
        <div className="detail-panel-head">
          <strong>工单处理</strong>
          <span>对左侧当前选中的工单执行开工或完工</span>
        </div>
        {order ? (
          <>
            <DetailGrid
              items={[
                { label: '工单标题', value: order.title },
                { label: '工单状态', value: order.status },
                {
                  label: '关联车辆',
                  value:
                    vehicles.find((item) => item.id === order.vehicleId)?.plateNo ?? order.vehicleId,
                },
                { label: '当前费用', value: order.cost || 0 },
              ]}
            />
            <p className="helper-text">{order.description}</p>
            <div className="actions-row">
              {order.status === MAINTENANCE_ORDER_STATUS.REPORTED ? (
                <button onClick={() => onStart(order.id)}>开工</button>
              ) : null}
            </div>
            {order.status !== MAINTENANCE_ORDER_STATUS.DONE ? (
              <>
                <label>
                  完工费用
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={cost}
                    onChange={(event) => setCost(event.target.value)}
                  />
                </label>
                <div className="actions-row">
                  <button onClick={() => onComplete(order.id, Number(cost || '0'))}>完工</button>
                </div>
              </>
            ) : null}
          </>
        ) : (
          <EmptyPanel
            icon={<NotificationOutlined />}
            title="请选择工单"
            description="从左侧表格选择一张工单后在右侧处理进度。"
          />
        )}
      </div>
    </SurfaceCard>
  )
}

export function NoticeEditor({
  notice,
  stats,
  onSave,
  onPublish,
  onRevoke,
}: {
  notice: SystemNotice | null
  stats: { total: number; read: number; unread: number } | null
  onSave: (draft: SaveNoticeDraft) => void
  onPublish: (noticeId: string) => void
  onRevoke: (noticeId: string) => void
}) {
  const [draft, setDraft] = useState<SaveNoticeDraft>({
    title: '',
    content: '',
    targetRoles: [USER_ROLES.STUDENT],
  })

  useEffect(() => {
    setDraft({
      id: notice?.id,
      title: notice?.title ?? '',
      content: notice?.content ?? '',
      targetRoles: notice?.targetRoles ?? [USER_ROLES.STUDENT],
    })
  }, [notice])

  const toggleRole = (role: UserRole) => {
    setDraft((current) => ({
      ...current,
      targetRoles: current.targetRoles.includes(role)
        ? current.targetRoles.filter((item) => item !== role)
        : [...current.targetRoles, role],
    }))
  }

  return (
    <SurfaceCard title="公告编辑与发布" subtitle="公告改成主列表 + 右侧编辑的交互，不再堆大块输入模块">
      {notice ? (
        <DetailGrid
          items={[
            { label: '公告状态', value: notice.status },
            { label: '发布时间', value: notice.publishedAt ? notice.publishedAt.slice(0, 19) : '-' },
            { label: '目标角色', value: notice.targetRoles.join('、') || '-' },
            { label: '消息回执', value: stats ? `总 ${stats.total} / 已读 ${stats.read} / 未读 ${stats.unread}` : '-' },
          ]}
        />
      ) : null}
      <label>
        公告标题
        <input value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} />
      </label>
      <label>
        公告内容
        <textarea rows={4} value={draft.content} onChange={(event) => setDraft((current) => ({ ...current, content: event.target.value }))} />
      </label>
      <div className="actions-row checkbox-row">
        {[USER_ROLES.STUDENT, USER_ROLES.INSTRUCTOR, USER_ROLES.ADMIN].map((role) => (
          <label key={role}>
            <input
              type="checkbox"
              checked={draft.targetRoles.includes(role)}
              onChange={() => toggleRole(role)}
            />
            {role === USER_ROLES.STUDENT ? '学员' : role === USER_ROLES.INSTRUCTOR ? '教练' : '管理员'}
          </label>
        ))}
      </div>
      <div className="actions-row">
        <button
          onClick={() => onSave(draft)}
          disabled={!draft.title.trim() || !draft.content.trim() || !draft.targetRoles.length}
        >
          {draft.id ? '保存草稿编辑' : '保存草稿'}
        </button>
        {notice && notice.status !== NOTICE_STATUS.PUBLISHED ? (
          <button className="secondary-btn" onClick={() => onPublish(notice.id)}>
            发布
          </button>
        ) : null}
        {notice && notice.status === NOTICE_STATUS.PUBLISHED ? (
          <button className="secondary-btn" onClick={() => onRevoke(notice.id)}>
            撤回
          </button>
        ) : null}
        <button
          className="ghost-btn"
          onClick={() =>
            setDraft({
              title: '',
              content: '',
              targetRoles: [USER_ROLES.STUDENT],
            })
          }
        >
          新建空白表单
        </button>
      </div>
    </SurfaceCard>
  )
}

export function SystemMessageEditor({
  onSend,
}: {
  onSend: (role: UserRole, title: string, content: string) => void
}) {
  const [role, setRole] = useState<UserRole>(USER_ROLES.STUDENT)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  return (
    <SurfaceCard title="系统消息（定向发送）" subtitle="将消息发送表单压成单一编辑区，避免整页跟随重绘">
      <div className="compact-editor-head">
        <DotTag label="定向触达" color="#1677ff" />
        <span className="helper-inline">目标角色与消息内容分离维护</span>
      </div>
      <label>
        目标角色
        <select value={role} onChange={(event) => setRole(event.target.value as UserRole)}>
          <option value={USER_ROLES.STUDENT}>学员</option>
          <option value={USER_ROLES.INSTRUCTOR}>教练</option>
          <option value={USER_ROLES.ADMIN}>管理员</option>
        </select>
      </label>
      <label>
        消息标题
        <input value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label>
        消息内容
        <textarea rows={4} value={content} onChange={(event) => setContent(event.target.value)} />
      </label>
      <div className="actions-row">
        <button
          disabled={!title.trim() || !content.trim()}
          onClick={() => {
            onSend(role, title, content)
            setTitle('')
            setContent('')
          }}
        >
          发送系统消息
        </button>
      </div>
    </SurfaceCard>
  )
}
