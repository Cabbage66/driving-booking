import { PictureOutlined, PlayCircleOutlined, ProfileOutlined, UploadOutlined } from '@ant-design/icons'
import { startTransition, useDeferredValue, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  MATERIAL_STATUS,
  MATERIAL_TYPE,
  QUESTION_TYPE,
  type LearningCategory,
  type LearningMaterial,
  type MaterialStatus,
  type MaterialType,
  type QuestionBankItem,
  type QuestionType,
  type SaveMaterialInput,
  type SaveQuestionInput,
} from '@driving-booking/business'
import { SurfaceCard } from '@driving-booking/ui'

type TableColumn<T> = {
  key: string
  title: string
  className?: string
  render: (row: T) => ReactNode
}

type AdminDataTableProps<T> = {
  caption?: string
  columns: TableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  selectedKey?: string
  onSelect?: (row: T) => void
  emptyText?: string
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
  return (
    /^[A-Za-z]:[\\/]/.test(stripped) ||
    /^file:\/\//i.test(stripped) ||
    /^\\\\/.test(stripped)
  )
}

const sameMediaValue = (left: string, right: string): boolean =>
  stripWrappingQuotes(left) === stripWrappingQuotes(right)

const isNewLocalFilePath = (value: string, initialValue: string): boolean =>
  isLocalFilePath(value) && !sameMediaValue(value, initialValue)

const omitUnchangedLocalPath = (value: string, initialValue: string): string =>
  isLocalFilePath(value) && sameMediaValue(value, initialValue) ? '' : value.trim()

const normalizePreviewMediaUrl = (value: string): string => {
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

const isDirectVideoUrl = (value: string): boolean =>
  /\.(mp4|webm|ogg|mov|m4v|m3u8)(\?.*)?$/i.test(value)

const getPreviewEmbedUrl = (value: string): string => {
  const url = normalizePreviewMediaUrl(value)
  const bilibiliBvid = url.match(/(?:bvid=|\/video\/)(BV[0-9A-Za-z]+)/i)?.[1]
  if (bilibiliBvid) {
    return `https://player.bilibili.com/player.html?bvid=${bilibiliBvid}&high_quality=1`
  }
  const youtubeId =
    url.match(/[?&]v=([0-9A-Za-z_-]{11})/)?.[1] ??
    url.match(/youtu\.be\/([0-9A-Za-z_-]{11})/)?.[1]
  return youtubeId ? `https://www.youtube.com/embed/${youtubeId}` : ''
}

function PreviewImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false)
  const normalizedSrc = normalizePreviewMediaUrl(src)

  if (isLocalFilePath(normalizedSrc)) {
    return (
      <div className="preview-fallback">
        <strong>本地路径无法在系统中展示</strong>
        <p>{normalizedSrc}</p>
        <span>请使用上传按钮上传图片，保存系统返回的 /api/v1/media/... 地址。</span>
      </div>
    )
  }

  if (failed) {
    return (
      <div className="preview-fallback">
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
      src={normalizedSrc}
      alt={alt}
      className="preview-image"
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  )
}

function PreviewVideo({ src, title }: { src: string; title: string }) {
  const [failed, setFailed] = useState(false)
  const normalizedSrc = normalizePreviewMediaUrl(src)
  const embedUrl = getPreviewEmbedUrl(normalizedSrc)

  if (isLocalFilePath(normalizedSrc)) {
    return (
      <div className="preview-fallback">
        <strong>本地路径无法在系统中展示</strong>
        <p>{normalizedSrc}</p>
        <span>请使用上传按钮上传视频，保存系统返回的 /api/v1/media/... 地址。</span>
      </div>
    )
  }

  if (isDirectVideoUrl(normalizedSrc)) {
    return failed ? (
      <div className="preview-fallback">
        <strong>视频加载失败</strong>
        <p>{normalizedSrc}</p>
        <a href={normalizedSrc} target="_blank" rel="noreferrer">
          打开视频资源
        </a>
      </div>
    ) : (
      <video
        src={normalizedSrc}
        controls
        className="preview-video"
        onError={() => setFailed(true)}
      />
    )
  }

  if (embedUrl) {
    return (
      <iframe
        className="preview-video"
        src={embedUrl}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="no-referrer"
      />
    )
  }

  return (
    <div className="preview-fallback">
      <strong>当前视频地址不是可直接播放的视频文件</strong>
      <p>{normalizedSrc}</p>
      <a href={normalizedSrc} target="_blank" rel="noreferrer">
        打开视频页面
      </a>
    </div>
  )
}

export function AdminDataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  selectedKey,
  onSelect,
  emptyText = '暂无数据',
}: AdminDataTableProps<T>) {
  return (
    <div className="table-shell">
      <table className="data-table">
        {caption ? <caption>{caption}</caption> : null}
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} className={column.className}>
                {column.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((row) => {
              const key = rowKey(row)
              return (
                <tr
                  key={key}
                  className={selectedKey === key ? 'selected' : undefined}
                  onClick={onSelect ? () => onSelect(row) : undefined}
                >
                  {columns.map((column) => (
                    <td key={column.key} className={column.className}>
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              )
            })
          ) : (
            <tr>
              <td colSpan={columns.length}>
                <div className="table-empty">{emptyText}</div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export function DetailGrid({
  items,
}: {
  items: { label: string; value: ReactNode }[]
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

export function EmptyPanel({
  icon,
  title,
  description,
}: {
  icon: ReactNode
  title: string
  description: string
}) {
  return (
    <div className="empty-panel">
      <i>{icon}</i>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  )
}

export function SectionTabs({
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

export function TrendBars({
  title,
  points,
  colorClass,
}: {
  title: string
  points: { label: string; value: number }[]
  colorClass: string
}) {
  const maxValue = Math.max(...points.map((item) => item.value), 1)
  return (
    <div className="chart-card">
      <div className="chart-head">
        <strong>{title}</strong>
      </div>
      <div className="bar-list">
        {points.length ? (
          points.map((item) => (
            <div key={item.label} className="bar-item">
              <span>{item.label}</span>
              <div className="bar-track">
                <div
                  className={`bar-fill ${colorClass}`}
                  style={{ width: `${Math.max((item.value / maxValue) * 100, 8)}%` }}
                />
              </div>
              <strong>{item.value}</strong>
            </div>
          ))
        ) : (
          <div className="chart-empty">暂无统计数据</div>
        )}
      </div>
    </div>
  )
}

export function TrendLine({
  title,
  points,
}: {
  title: string
  points: { label: string; value: number }[]
}) {
  const safePoints = points.length ? points : [{ label: '暂无', value: 0 }]
  const maxValue = Math.max(...safePoints.map((item) => item.value), 1)
  const polyline = safePoints
    .map((item, index) => {
      const x = safePoints.length === 1 ? 50 : (index / (safePoints.length - 1)) * 100
      const y = 100 - (item.value / maxValue) * 100
      return `${x},${y}`
    })
    .join(' ')

  return (
    <div className="chart-card">
      <div className="chart-head">
        <strong>{title}</strong>
      </div>
      <svg viewBox="0 0 100 100" className="trend-chart" preserveAspectRatio="none">
        <polyline fill="none" points={polyline} />
      </svg>
      <div className="trend-footer">
        {safePoints.map((item) => (
          <span key={item.label}>
            {item.label}
            <strong>{item.value}</strong>
          </span>
        ))}
      </div>
    </div>
  )
}

type LearningMaterialManagerProps = {
  categories: LearningCategory[]
  materials: LearningMaterial[]
  onSave: (input: SaveMaterialInput) => void
  onDelete: (materialId: string) => void
  onToggleStatus: (materialId: string, nextStatus: MaterialStatus) => void
  onUpload: (scene: string, file: File) => { url: string }
}

export function LearningMaterialManager({
  categories,
  materials,
  onSave,
  onDelete,
  onToggleStatus,
  onUpload,
}: LearningMaterialManagerProps) {
  const deferredMaterials = useDeferredValue(materials)
  const [selectedId, setSelectedId] = useState('')
  const [title, setTitle] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [type, setType] = useState<MaterialType>(MATERIAL_TYPE.TEXT)
  const [content, setContent] = useState('')
  const [coverUrl, setCoverUrl] = useState('')
  const [initialCoverUrl, setInitialCoverUrl] = useState('')
  const [initialContent, setInitialContent] = useState('')
  const [durationSeconds, setDurationSeconds] = useState('')
  const [status, setStatus] = useState<MaterialStatus>(MATERIAL_STATUS.UNPUBLISHED)
  const [formError, setFormError] = useState('')

  const selected = useMemo(
    () => deferredMaterials.find((item) => item.id === selectedId) ?? null,
    [deferredMaterials, selectedId],
  )

  useEffect(() => {
    if (selected) {
      setTitle(selected.title)
      setCategoryId(selected.categoryId)
      setType(selected.type)
      setContent(selected.content)
      setCoverUrl(selected.coverUrl ?? '')
      setInitialCoverUrl(selected.coverUrl ?? '')
      setInitialContent(selected.content)
      setDurationSeconds(selected.durationSeconds ? String(selected.durationSeconds) : '')
      setStatus(selected.status)
      return
    }
    setTitle('')
    setCategoryId(categories[0]?.id ?? '')
    setType(MATERIAL_TYPE.TEXT)
    setContent('')
    setCoverUrl('')
    setInitialCoverUrl('')
    setInitialContent('')
    setDurationSeconds('')
    setStatus(MATERIAL_STATUS.UNPUBLISHED)
  }, [categories, selected])

  useEffect(() => {
    if (!categoryId && categories[0]) {
      setCategoryId(categories[0].id)
    }
  }, [categories, categoryId])

  const categoryName = categories.find((item) => item.id === selected?.categoryId)?.name ?? '-'

  const handleSave = () => {
    setFormError('')
    if (isNewLocalFilePath(coverUrl, initialCoverUrl) || isNewLocalFilePath(content, initialContent)) {
      setFormError('检测到本地文件路径。请选择“上传图片/上传视频”按钮上传文件，不能直接保存 C:\\ 或 file:// 路径。')
      return
    }
    const nextCoverUrl = omitUnchangedLocalPath(coverUrl, initialCoverUrl)
    const nextContent = omitUnchangedLocalPath(content, initialContent)
    onSave({
      id: selected?.id,
      title: title.trim(),
      categoryId,
      type,
      content: nextContent,
      coverUrl: nextCoverUrl || undefined,
      durationSeconds: durationSeconds ? Number(durationSeconds) : undefined,
      status,
    })
    startTransition(() => {
      setSelectedId('')
    })
  }

  const handleUpload = (scene: string, fileList: FileList | null, setter: (value: string) => void) => {
    const file = fileList?.[0]
    if (!file) {
      return
    }
    const uploaded = onUpload(scene, file)
    setter(uploaded.url)
    setFormError('')
  }

  return (
    <section className="split-panel">
      <SurfaceCard title="学习资料列表" subtitle="表格查看资料，点击右侧查看详情与编辑">
        <AdminDataTable
          caption="学习资料"
          rowKey={(row) => row.id}
          rows={deferredMaterials}
          selectedKey={selectedId}
          onSelect={(row) => setSelectedId(row.id)}
          columns={[
            {
              key: 'title',
              title: '资料标题',
              render: (row) => (
                <div className="table-main-cell">
                  <strong>{row.title}</strong>
                  <span>{categories.find((item) => item.id === row.categoryId)?.name ?? '未分类'}</span>
                </div>
              ),
            },
            {
              key: 'type',
              title: '类型',
              className: 'cell-narrow',
              render: (row) => (row.type === MATERIAL_TYPE.VIDEO ? '视频' : '图文'),
            },
            {
              key: 'status',
              title: '状态',
              className: 'cell-narrow',
              render: (row) => (row.status === MATERIAL_STATUS.PUBLISHED ? '上架' : '下架'),
            },
          ]}
        />
      </SurfaceCard>

      <SurfaceCard
        title={selected ? '资料详情与编辑' : '新增学习资料'}
        subtitle="支持封面图、本地上传、在线视频地址和图文正文"
      >
        {selected ? (
          <DetailGrid
            items={[
              { label: '当前分类', value: categoryName },
              { label: '资料类型', value: selected.type === MATERIAL_TYPE.VIDEO ? '视频' : '图文' },
              { label: '资料状态', value: selected.status === MATERIAL_STATUS.PUBLISHED ? '上架' : '下架' },
              { label: '时长', value: selected.durationSeconds ? `${selected.durationSeconds} 秒` : '未设置' },
            ]}
          />
        ) : null}
        {formError ? <p className="form-error">{formError}</p> : null}

        <label>
          资料标题
          <input value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label>
          分类
          <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          资料类型
          <select value={type} onChange={(event) => setType(event.target.value as MaterialType)}>
            <option value={MATERIAL_TYPE.TEXT}>图文资料</option>
            <option value={MATERIAL_TYPE.VIDEO}>视频资料</option>
          </select>
        </label>
        <div className="upload-grid">
          <label>
            封面图地址
            <input value={coverUrl} onChange={(event) => setCoverUrl(event.target.value)} />
          </label>
          <label className="upload-field">
            <span>上传封面图</span>
            <input
              id="learning-cover-upload"
              type="file"
              accept="image/*"
              onChange={(event) => {
                handleUpload('learning-cover', event.target.files, setCoverUrl)
                event.currentTarget.value = ''
              }}
            />
            <button
              type="button"
              className="secondary-btn upload-btn"
              onClick={() =>
                (document.getElementById('learning-cover-upload') as HTMLInputElement | null)?.click()
              }
            >
              <UploadOutlined />
              上传图片
            </button>
          </label>
        </div>
        <label>
          {type === MATERIAL_TYPE.VIDEO ? '视频地址' : '图文正文'}
          {type === MATERIAL_TYPE.VIDEO ? (
            <input value={content} onChange={(event) => setContent(event.target.value)} />
          ) : (
            <textarea rows={6} value={content} onChange={(event) => setContent(event.target.value)} />
          )}
        </label>
        {type === MATERIAL_TYPE.VIDEO ? (
          <label className="upload-field">
            <span>上传本地视频</span>
            <input
              id="learning-video-upload"
              type="file"
              accept="video/*"
              onChange={(event) => {
                handleUpload('learning-video', event.target.files, setContent)
                event.currentTarget.value = ''
              }}
            />
            <button
              type="button"
              className="secondary-btn upload-btn"
              onClick={() =>
                (document.getElementById('learning-video-upload') as HTMLInputElement | null)?.click()
              }
            >
              <UploadOutlined />
              上传视频
            </button>
          </label>
        ) : (
          <label className="upload-field">
            <span>上传图文图片</span>
            <input
              id="learning-image-upload"
              type="file"
              accept="image/*"
              onChange={(event) => {
                handleUpload('learning-image', event.target.files, setContent)
                event.currentTarget.value = ''
              }}
            />
            <button
              type="button"
              className="secondary-btn upload-btn"
              onClick={() =>
                (document.getElementById('learning-image-upload') as HTMLInputElement | null)?.click()
              }
            >
              <UploadOutlined />
              上传图片作为正文
            </button>
          </label>
        )}
        <label>
          视频时长（秒）
          <input
            type="number"
            min={0}
            value={durationSeconds}
            onChange={(event) => setDurationSeconds(event.target.value)}
          />
        </label>
        <label>
          状态
          <select value={status} onChange={(event) => setStatus(event.target.value as MaterialStatus)}>
            <option value={MATERIAL_STATUS.PUBLISHED}>上架</option>
            <option value={MATERIAL_STATUS.UNPUBLISHED}>下架</option>
          </select>
        </label>

        {coverUrl ? (
          <div className="preview-card">
            <div className="preview-head">
              <PictureOutlined />
              <strong>封面预览</strong>
            </div>
            <PreviewImage src={coverUrl} alt={title || 'cover'} />
          </div>
        ) : null}

        {type === MATERIAL_TYPE.VIDEO && content ? (
          <div className="preview-card">
            <div className="preview-head">
              <PlayCircleOutlined />
              <strong>视频预览</strong>
            </div>
            <PreviewVideo src={content} title={title || 'video'} />
          </div>
        ) : null}

        {type === MATERIAL_TYPE.TEXT && content ? (
          <div className="preview-card">
            <div className="preview-head">
              <ProfileOutlined />
              <strong>正文预览</strong>
            </div>
            {isImageUrl(content) ? (
              <PreviewImage src={content} alt={title || 'learning'} />
            ) : (
              <p className="preview-text">{content}</p>
            )}
          </div>
        ) : null}

        <div className="actions-row">
          <button onClick={handleSave}>{selected ? '保存资料修改' : '新增资料'}</button>
          {selected ? (
            <button
              className="secondary-btn"
              onClick={() =>
                onToggleStatus(
                  selected.id,
                  selected.status === MATERIAL_STATUS.PUBLISHED
                    ? MATERIAL_STATUS.UNPUBLISHED
                    : MATERIAL_STATUS.PUBLISHED,
                )
              }
            >
              {selected.status === MATERIAL_STATUS.PUBLISHED ? '下架资料' : '上架资料'}
            </button>
          ) : null}
          {selected ? (
            <button className="danger-btn" onClick={() => onDelete(selected.id)}>
              删除资料
            </button>
          ) : null}
          <button className="ghost-btn" onClick={() => startTransition(() => setSelectedId(''))}>
            重置
          </button>
        </div>
      </SurfaceCard>
    </section>
  )
}

type QuestionBankManagerProps = {
  categories: LearningCategory[]
  questions: QuestionBankItem[]
  onSave: (input: SaveQuestionInput) => void
  onToggleStatus: (questionId: string, nextEnabled: boolean) => void
  onUpload: (scene: string, file: File) => { url: string }
}

const QUESTION_OPTION_LABELS = ['A', 'B', 'C', 'D'] as const

const isImageUrl = (value: string): boolean =>
  /\.(png|jpe?g|gif|webp|svg|avif|bmp)(?:[?@#]|$)/i.test(value) || value.startsWith('data:image/')

const normalizeOptions = (type: QuestionType, options: string[]) =>
  type === QUESTION_TYPE.JUDGE ? ['正确', '错误', '', ''] : [...options, '', '', '', ''].slice(0, 4)

export function QuestionBankManager({
  categories,
  questions,
  onSave,
  onToggleStatus,
  onUpload,
}: QuestionBankManagerProps) {
  const deferredQuestions = useDeferredValue(questions)
  const [selectedId, setSelectedId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [type, setType] = useState<QuestionType>(QUESTION_TYPE.SINGLE)
  const [stem, setStem] = useState('')
  const [options, setOptions] = useState(['', '', '', ''])
  const [correctAnswers, setCorrectAnswers] = useState<number[]>([])
  const [explanation, setExplanation] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [initialImageUrl, setInitialImageUrl] = useState('')
  const [difficulty, setDifficulty] = useState('3')
  const [enabled, setEnabled] = useState(true)
  const [formError, setFormError] = useState('')

  const selected = useMemo(
    () => deferredQuestions.find((item) => item.id === selectedId) ?? null,
    [deferredQuestions, selectedId],
  )

  useEffect(() => {
    if (selected) {
      setCategoryId(selected.categoryId)
      setType(selected.type)
      setStem(selected.stem)
      setOptions(normalizeOptions(selected.type, selected.options))
      setCorrectAnswers(selected.correctAnswers)
      setExplanation(selected.explanation)
      setImageUrl(selected.imageUrl ?? '')
      setInitialImageUrl(selected.imageUrl ?? '')
      setDifficulty(String(selected.difficulty))
      setEnabled(selected.enabled)
      return
    }
    setCategoryId(categories[0]?.id ?? '')
    setType(QUESTION_TYPE.SINGLE)
    setStem('')
    setOptions(['', '', '', ''])
    setCorrectAnswers([])
    setExplanation('')
    setImageUrl('')
    setInitialImageUrl('')
    setDifficulty('3')
    setEnabled(true)
  }, [categories, selected])

  useEffect(() => {
    if (!categoryId && categories[0]) {
      setCategoryId(categories[0].id)
    }
  }, [categories, categoryId])

  useEffect(() => {
    setOptions((prev) => normalizeOptions(type, prev))
    if (type !== QUESTION_TYPE.MULTI) {
      setCorrectAnswers((prev) => (prev[0] !== undefined ? [prev[0]] : []))
    }
  }, [type])

  const setOption = (index: number, value: string) => {
    setOptions((prev) => prev.map((item, optionIndex) => (optionIndex === index ? value : item)))
  }

  const toggleCorrect = (index: number) => {
    if (type === QUESTION_TYPE.MULTI) {
      setCorrectAnswers((prev) =>
        prev.includes(index)
          ? prev.filter((item) => item !== index)
          : [...prev, index].sort((left, right) => left - right),
      )
      return
    }
    setCorrectAnswers([index])
  }

  const handleSave = () => {
    setFormError('')
    if (isNewLocalFilePath(imageUrl, initialImageUrl)) {
      setFormError('检测到本地文件路径。请选择“上传题图”按钮上传文件，不能直接保存 C:\\ 或 file:// 路径。')
      return
    }
    const nextImageUrl = omitUnchangedLocalPath(imageUrl, initialImageUrl)
    onSave({
      id: selected?.id,
      categoryId,
      type,
      stem: stem.trim(),
      options: type === QUESTION_TYPE.JUDGE ? ['正确', '错误'] : options.map((item) => item.trim()),
      correctAnswers,
      explanation: explanation.trim(),
      imageUrl: nextImageUrl || undefined,
      difficulty: Number(difficulty) as 1 | 2 | 3 | 4 | 5,
      enabled,
    })
    startTransition(() => {
      setSelectedId('')
    })
  }

  return (
    <section className="split-panel">
      <SurfaceCard title="题库列表" subtitle="表格查看题干、分类、题型与状态">
        <AdminDataTable
          caption="题库"
          rowKey={(row) => row.id}
          rows={deferredQuestions}
          selectedKey={selectedId}
          onSelect={(row) => setSelectedId(row.id)}
          columns={[
            {
              key: 'stem',
              title: '题干',
              render: (row) => (
                <div className="table-main-cell">
                  <strong>{row.stem}</strong>
                  <span>{categories.find((item) => item.id === row.categoryId)?.name ?? '未分类'}</span>
                </div>
              ),
            },
            {
              key: 'type',
              title: '题型',
              className: 'cell-narrow',
              render: (row) => row.type,
            },
            {
              key: 'difficulty',
              title: '难度',
              className: 'cell-narrow',
              render: (row) => row.difficulty,
            },
            {
              key: 'status',
              title: '状态',
              className: 'cell-narrow',
              render: (row) => (row.enabled ? '启用' : '禁用'),
            },
          ]}
        />
      </SurfaceCard>

      <SurfaceCard title={selected ? '题目详情与编辑' : '新增题目'} subtitle="支持题图、判断题、单多选和正确答案勾选">
        {selected ? (
          <DetailGrid
            items={[
              {
                label: '分类',
                value: categories.find((item) => item.id === selected.categoryId)?.name ?? '-',
              },
              { label: '题型', value: selected.type },
              { label: '正确答案', value: selected.correctAnswers.map((item) => QUESTION_OPTION_LABELS[item] ?? '').join('、') || '-' },
              { label: '状态', value: selected.enabled ? '启用' : '禁用' },
            ]}
          />
        ) : null}
        {formError ? <p className="form-error">{formError}</p> : null}

        <label>
          题干
          <textarea rows={4} value={stem} onChange={(event) => setStem(event.target.value)} />
        </label>
        <label>
          分类
          <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          题型
          <select value={type} onChange={(event) => setType(event.target.value as QuestionType)}>
            <option value={QUESTION_TYPE.SINGLE}>单选题</option>
            <option value={QUESTION_TYPE.MULTI}>多选题</option>
            <option value={QUESTION_TYPE.JUDGE}>判断题</option>
          </select>
        </label>

        {type === QUESTION_TYPE.JUDGE ? (
          <div className="choice-list">
            {[0, 1].map((index) => (
              <label key={index} className="choice-item">
                <input
                  type="radio"
                  checked={correctAnswers.includes(index)}
                  onChange={() => toggleCorrect(index)}
                />
                <span>{index === 0 ? '正确' : '错误'}</span>
              </label>
            ))}
          </div>
        ) : (
          <>
            <div className="option-grid">
              {QUESTION_OPTION_LABELS.map((label, index) => (
                <label key={label}>
                  选项 {label}
                  <input value={options[index] ?? ''} onChange={(event) => setOption(index, event.target.value)} />
                </label>
              ))}
            </div>
            <div className="choice-list">
              {options
                .map((option, index) => ({ option: option.trim(), index }))
                .filter((item) => Boolean(item.option))
                .map(({ option, index }) => (
                  <label key={`${index}-${option}`} className="choice-item">
                    <input
                      type={type === QUESTION_TYPE.MULTI ? 'checkbox' : 'radio'}
                      checked={correctAnswers.includes(index)}
                      onChange={() => toggleCorrect(index)}
                    />
                    <span>
                      {QUESTION_OPTION_LABELS[index]}. {option}
                    </span>
                  </label>
                ))}
            </div>
          </>
        )}

        <div className="upload-grid">
          <label>
            题图地址
            <input value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} />
          </label>
          <label className="upload-field">
            <span>上传题图</span>
            <input
              id="question-image-upload"
              type="file"
              accept="image/*"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (!file) {
                  return
                }
                const uploaded = onUpload('question-image', file)
                setImageUrl(uploaded.url)
                setFormError('')
                event.currentTarget.value = ''
              }}
            />
            <button
              type="button"
              className="secondary-btn upload-btn"
              onClick={() =>
                (document.getElementById('question-image-upload') as HTMLInputElement | null)?.click()
              }
            >
              <UploadOutlined />
              上传图片
            </button>
          </label>
        </div>

        {imageUrl ? (
          <div className="preview-card">
            <div className="preview-head">
              <PictureOutlined />
              <strong>题图预览</strong>
            </div>
            <PreviewImage src={imageUrl} alt={stem || 'question'} />
          </div>
        ) : null}

        <label>
          解析
          <textarea rows={4} value={explanation} onChange={(event) => setExplanation(event.target.value)} />
        </label>
        <label>
          难度（1-5）
          <input
            type="number"
            min={1}
            max={5}
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value)}
          />
        </label>
        <label>
          状态
          <select value={enabled ? 'Y' : 'N'} onChange={(event) => setEnabled(event.target.value === 'Y')}>
            <option value="Y">启用</option>
            <option value="N">禁用</option>
          </select>
        </label>

        <div className="actions-row">
          <button onClick={handleSave}>{selected ? '保存题目修改' : '新增题目'}</button>
          {selected ? (
            <button className="secondary-btn" onClick={() => onToggleStatus(selected.id, !selected.enabled)}>
              {selected.enabled ? '禁用题目' : '启用题目'}
            </button>
          ) : null}
          <button className="ghost-btn" onClick={() => startTransition(() => setSelectedId(''))}>
            重置
          </button>
        </div>
      </SurfaceCard>
    </section>
  )
}
