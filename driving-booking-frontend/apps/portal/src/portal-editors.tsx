import { useEffect, useState } from 'react'
import {
  APPOINTMENT_STATUS,
  STATUS_LABELS,
  type DrivingVehicle,
  type TrainingAppointment,
  type TrainingEvaluation,
} from '@driving-booking/business'
import { USER_ROLES } from '@driving-booking/constants'
import { SurfaceCard } from '@driving-booking/ui'

function DetailGrid({
  items,
}: {
  items: { label: string; value: string | number }[]
}) {
  return (
    <div className="detail-grid">
      {items.map((item) => (
        <div key={item.label} className="detail-item">
          <span>{item.label}</span>
          <strong>{item.value || '-'}</strong>
        </div>
      ))}
    </div>
  )
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="empty-panel">
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  )
}

const toDatetimeLocalValue = (value: Date = new Date()): string => {
  const offsetMs = value.getTimezoneOffset() * 60_000
  return new Date(value.getTime() - offsetMs).toISOString().slice(0, 16)
}

export function PortalProfileEditor({
  account,
  onSave,
}: {
  account: {
    role: string
    name: string
    phone: string
    email?: string
    address?: string
    emergencyContact?: string
    instructorQualification?: string
    instructorCarTypes?: string
    instructorYears?: number
  }
  onSave: (input: {
    name: string
    phone: string
    email: string
    address: string
    emergencyContact: string
    instructorQualification: string
    instructorCarTypes: string
    instructorYears: number
  }) => void
}) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [emergencyContact, setEmergencyContact] = useState('')
  const [qualification, setQualification] = useState('')
  const [carTypes, setCarTypes] = useState('')
  const [years, setYears] = useState('0')

  useEffect(() => {
    setName(account.name)
    setPhone(account.phone)
    setEmail(account.email || '')
    setAddress(account.address || '')
    setEmergencyContact(account.emergencyContact || '')
    setQualification(account.instructorQualification || '')
    setCarTypes(account.instructorCarTypes || '')
    setYears(String(account.instructorYears ?? 0))
  }, [account])

  return (
    <SurfaceCard title="编辑档案" subtitle="资料编辑区独立渲染，避免输入时整页联动">
      <div className="grid-2 compact-form-grid">
        <label>
          姓名
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label>
          手机号
          <input value={phone} onChange={(event) => setPhone(event.target.value)} />
        </label>
        <label>
          邮箱
          <input value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label>
          地址
          <input value={address} onChange={(event) => setAddress(event.target.value)} />
        </label>
        <label className="span-2">
          紧急联系人
          <input
            value={emergencyContact}
            onChange={(event) => setEmergencyContact(event.target.value)}
          />
        </label>
        {account.role === USER_ROLES.INSTRUCTOR ? (
          <>
            <label>
              教练资质
              <input value={qualification} onChange={(event) => setQualification(event.target.value)} />
            </label>
            <label>
              准教车型
              <input value={carTypes} onChange={(event) => setCarTypes(event.target.value)} />
            </label>
            <label>
              教龄（年）
              <input type="number" value={years} onChange={(event) => setYears(event.target.value)} />
            </label>
          </>
        ) : null}
      </div>
      <div className="actions-row">
        <button
          onClick={() =>
            onSave({
              name,
              phone,
              email,
              address,
              emergencyContact,
              instructorQualification: qualification,
              instructorCarTypes: carTypes,
              instructorYears: Number(years || '0'),
            })
          }
        >
          保存档案
        </button>
      </div>
    </SurfaceCard>
  )
}

export function StudentAppointmentCancelEditor({
  appointment,
  summary,
  canCancel,
  onCancel,
}: {
  appointment: TrainingAppointment | null
  summary: string
  canCancel: boolean
  onCancel: (appointmentId: string, reason: string) => void
}) {
  const [reason, setReason] = useState('')

  useEffect(() => {
    setReason(appointment?.cancelReason || '')
  }, [appointment])

  return (
    <SurfaceCard title="预约详情" subtitle="选中预约后在右侧执行取消，不再在长列表中直接输入">
      {appointment ? (
        <>
          <DetailGrid
            items={[
              { label: '预约状态', value: STATUS_LABELS.appointment[appointment.status] },
              { label: '排班摘要', value: summary || appointment.scheduleId },
              { label: '拒绝原因', value: appointment.rejectReason || '-' },
              { label: '取消原因', value: appointment.cancelReason || '-' },
            ]}
          />
          {canCancel ? (
            <>
              <label>
                取消原因
                <textarea rows={3} value={reason} onChange={(event) => setReason(event.target.value)} />
              </label>
              <div className="actions-row">
                <button onClick={() => onCancel(appointment.id, reason)}>取消预约</button>
              </div>
            </>
          ) : (
            <p className="helper-text">当前状态不允许取消。</p>
          )}
        </>
      ) : (
        <EmptyState title="请选择预约" description="从左侧列表选择一条预约后查看详情。" />
      )}
    </SurfaceCard>
  )
}

export function InstructorScheduleEditor({
  vehicles,
  onCreate,
}: {
  vehicles: DrivingVehicle[]
  onCreate: (input: {
    subject: string
    startAt: string
    endAt: string
    vehicleId: string
    maxCount: string
    autoConfirm: boolean
  }) => void
}) {
  const [subject, setSubject] = useState('科目二')
  const [startAt, setStartAt] = useState('')
  const [endAt, setEndAt] = useState('')
  const [vehicleId, setVehicleId] = useState('')
  const [maxCount, setMaxCount] = useState('')
  const [autoConfirm, setAutoConfirm] = useState(true)
  const minScheduleTime = toDatetimeLocalValue()

  useEffect(() => {
    if (!vehicleId && vehicles[0]) {
      setVehicleId(vehicles[0].id)
    }
  }, [vehicleId, vehicles])

  return (
    <SurfaceCard title="发布排班" subtitle="排班录入区单独拆出，跟样例一样保持轻量">
      <div className="grid-2 compact-form-grid">
        <label>
          训练科目
          <select value={subject} onChange={(event) => setSubject(event.target.value)}>
            <option value="科目二">科目二</option>
            <option value="科目三">科目三</option>
          </select>
        </label>
        <label>
          开始时间
          <input
            type="datetime-local"
            min={minScheduleTime}
            value={startAt}
            onChange={(event) => setStartAt(event.target.value)}
          />
        </label>
        <label>
          结束时间
          <input
            type="datetime-local"
            min={startAt || minScheduleTime}
            value={endAt}
            onChange={(event) => setEndAt(event.target.value)}
          />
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
          容量
          <input type="number" min={1} max={20} value={maxCount} onChange={(event) => setMaxCount(event.target.value)} />
        </label>
        <label>
          预约确认方式
          <select value={autoConfirm ? 'AUTO' : 'MANUAL'} onChange={(event) => setAutoConfirm(event.target.value === 'AUTO')}>
            <option value="AUTO">自动确认</option>
            <option value="MANUAL">待教练确认</option>
          </select>
        </label>
      </div>
      <div className="actions-row">
        <button
          disabled={!vehicles.length}
          onClick={() => onCreate({ subject, startAt, endAt, vehicleId, maxCount, autoConfirm })}
        >
          发布排班
        </button>
      </div>
    </SurfaceCard>
  )
}

export function InstructorAppointmentReviewEditor({
  appointment,
  summary,
  studentName,
  onReview,
  onCancel,
  canCancel,
}: {
  appointment: TrainingAppointment | null
  summary: string
  studentName: string
  onReview: (appointmentId: string, approved: boolean, reason: string) => void
  onCancel: (appointmentId: string, reason: string) => void
  canCancel: boolean
}) {
  const [rejectReason, setRejectReason] = useState('')
  const [cancelReason, setCancelReason] = useState('')

  useEffect(() => {
    setRejectReason(appointment?.rejectReason || '')
    setCancelReason(appointment?.cancelReason || '')
  }, [appointment])

  return (
    <SurfaceCard title="预约审核" subtitle="选中预约后在右侧审核或取消">
      {appointment ? (
        <>
          <DetailGrid
            items={[
              { label: '学员', value: studentName || appointment.studentId },
              { label: '排班摘要', value: summary || appointment.scheduleId },
              { label: '状态', value: STATUS_LABELS.appointment[appointment.status] },
              { label: '创建时间', value: appointment.createdAt.slice(0, 19).replace('T', ' ') },
            ]}
          />
          {appointment.status === APPOINTMENT_STATUS.PENDING_CONFIRM ? (
            <>
              <label>
                拒绝原因
                <textarea rows={3} value={rejectReason} onChange={(event) => setRejectReason(event.target.value)} />
              </label>
              <div className="actions-row">
                <button onClick={() => onReview(appointment.id, true, rejectReason)}>确认</button>
                <button className="secondary-btn" onClick={() => onReview(appointment.id, false, rejectReason)}>
                  拒绝
                </button>
              </div>
            </>
          ) : null}
          {canCancel ? (
            <>
              <label>
                取消原因
                <textarea rows={3} value={cancelReason} onChange={(event) => setCancelReason(event.target.value)} />
              </label>
              <div className="actions-row">
                <button onClick={() => onCancel(appointment.id, cancelReason)}>取消预约</button>
              </div>
            </>
          ) : null}
        </>
      ) : (
        <EmptyState title="请选择预约" description="从左侧列表选择预约后进行审核。" />
      )}
    </SurfaceCard>
  )
}

export function StudentEvaluationEditor({
  appointment,
  scheduleSummary,
  evaluation,
  onSubmit,
}: {
  appointment: TrainingAppointment | null
  scheduleSummary: string
  evaluation?: TrainingEvaluation
  onSubmit: (appointmentId: string, input: {
    teachingScore: number
    vehicleScore: number
    serviceScore: number
    comment: string
  }) => void
}) {
  const [teachingScore, setTeachingScore] = useState('5')
  const [vehicleScore, setVehicleScore] = useState('5')
  const [serviceScore, setServiceScore] = useState('5')
  const [comment, setComment] = useState('')

  useEffect(() => {
    setTeachingScore(String(evaluation?.teachingScore ?? 5))
    setVehicleScore(String(evaluation?.vehicleScore ?? 5))
    setServiceScore(String(evaluation?.serviceScore ?? 5))
    setComment(evaluation?.comment ?? '')
  }, [evaluation, appointment])

  return (
    <SurfaceCard title="训练评价" subtitle="已完成预约在右侧独立评价，避免整列输入卡顿">
      {appointment ? (
        <>
          <DetailGrid
            items={[
              { label: '预约状态', value: STATUS_LABELS.appointment[appointment.status] },
              { label: '排班摘要', value: scheduleSummary || appointment.scheduleId },
              { label: '评价状态', value: evaluation ? '已评价' : '待评价' },
              { label: '创建时间', value: appointment.createdAt.slice(0, 19).replace('T', ' ') },
            ]}
          />
          {evaluation ? (
            <p className="helper-text">当前预约已完成评价，可在左侧切换其他预约。</p>
          ) : (
            <>
              <div className="grid-2 compact-form-grid">
                <label>
                  教学评分
                  <select value={teachingScore} onChange={(event) => setTeachingScore(event.target.value)}>
                    <option value="5">5</option>
                    <option value="4">4</option>
                    <option value="3">3</option>
                    <option value="2">2</option>
                    <option value="1">1</option>
                  </select>
                </label>
                <label>
                  车辆评分
                  <select value={vehicleScore} onChange={(event) => setVehicleScore(event.target.value)}>
                    <option value="5">5</option>
                    <option value="4">4</option>
                    <option value="3">3</option>
                    <option value="2">2</option>
                    <option value="1">1</option>
                  </select>
                </label>
                <label>
                  服务评分
                  <select value={serviceScore} onChange={(event) => setServiceScore(event.target.value)}>
                    <option value="5">5</option>
                    <option value="4">4</option>
                    <option value="3">3</option>
                    <option value="2">2</option>
                    <option value="1">1</option>
                  </select>
                </label>
              </div>
              <label>
                文字评价
                <textarea rows={3} value={comment} onChange={(event) => setComment(event.target.value)} />
              </label>
              <div className="actions-row">
                <button
                  onClick={() =>
                    onSubmit(appointment.id, {
                      teachingScore: Number(teachingScore),
                      vehicleScore: Number(vehicleScore),
                      serviceScore: Number(serviceScore),
                      comment,
                    })
                  }
                >
                  提交评价
                </button>
              </div>
            </>
          )}
        </>
      ) : (
        <EmptyState title="请选择预约" description="从左侧列表选择一个已完成预约后进行评价。" />
      )}
    </SurfaceCard>
  )
}

export function InstructorTrainingRecordEditor({
  appointment,
  scheduleSummary,
  studentName,
  onSubmit,
}: {
  appointment: TrainingAppointment | null
  scheduleSummary: string
  studentName: string
  onSubmit: (appointmentId: string, input: {
    performanceSummary: string
    deductionItems: string
    masteryLevel: number
    addedHours: number
  }) => void
}) {
  const [performanceSummary, setPerformanceSummary] = useState('')
  const [deductionItems, setDeductionItems] = useState('')
  const [masteryLevel, setMasteryLevel] = useState('80')
  const [addedHours, setAddedHours] = useState('1.5')

  useEffect(() => {
    setPerformanceSummary('')
    setDeductionItems('')
    setMasteryLevel('80')
    setAddedHours('1.5')
  }, [appointment])

  return (
    <SurfaceCard title="训练记录提交" subtitle="对选中的预约单独录入训练结果">
      {appointment ? (
        <>
          <DetailGrid
            items={[
              { label: '学员', value: studentName || appointment.studentId },
              { label: '排班摘要', value: scheduleSummary || appointment.scheduleId },
              { label: '预约状态', value: STATUS_LABELS.appointment[appointment.status] },
              { label: '报名要求', value: '仅已确认预约可提交训练记录' },
            ]}
          />
          <label>
            表现总结
            <input value={performanceSummary} onChange={(event) => setPerformanceSummary(event.target.value)} />
          </label>
          <label>
            扣分项
            <input value={deductionItems} onChange={(event) => setDeductionItems(event.target.value)} />
          </label>
          <div className="grid-2 compact-form-grid">
            <label>
              掌握度（0-100）
              <input type="number" min={0} max={100} value={masteryLevel} onChange={(event) => setMasteryLevel(event.target.value)} />
            </label>
            <label>
              新增学时
              <input type="number" step="0.1" min={0.1} max={8} value={addedHours} onChange={(event) => setAddedHours(event.target.value)} />
            </label>
          </div>
          <div className="actions-row">
            <button
              onClick={() =>
                onSubmit(appointment.id, {
                  performanceSummary,
                  deductionItems,
                  masteryLevel: Number(masteryLevel),
                  addedHours: Number(addedHours),
                })
              }
            >
              提交训练记录
            </button>
          </div>
        </>
      ) : (
        <EmptyState title="请选择预约" description="从左侧列表选择一个待记录预约后录入训练结果。" />
      )}
    </SurfaceCard>
  )
}
