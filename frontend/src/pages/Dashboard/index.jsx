import { useNavigate } from 'react-router-dom'
import styles from './Dashboard.module.css'

/* ─── 데이터 상수 ─── */

const KPI_CARDS = [
  {
    icon: 'fa-users',
    label: '전체 사용자',
    value: '1,247',
    delta: '전월 대비 +24',
    deltaType: 'up',
  },
  {
    icon: 'fa-circle-check',
    label: '활성 계정',
    value: '1,183',
    delta: '전체의 94.9%',
    deltaType: 'neutral',
  },
  {
    icon: 'fa-pen-to-square',
    label: '금일 변경',
    value: '15',
    delta: '추가 +12 / 삭제 -3',
    deltaType: 'mixed',
  },
  {
    icon: 'fa-clock',
    label: '대기 중인 접근 요청',
    value: '8',
    delta: '처리 필요',
    deltaType: 'warn',
  },
]

const LIFECYCLE_CARDS = [
  {
    color: 'red',
    icon: 'fa-user-xmark',
    label: '고아 계정',
    value: '23건',
    actionLabel: '처리 필요',
    path: '/lifecycle/orphan',
  },
  {
    color: 'orange',
    icon: 'fa-user-clock',
    label: '휴면 계정',
    value: '156건',
    actionLabel: '검토 필요',
    path: '/lifecycle/dormant',
  },
  {
    color: 'yellow',
    icon: 'fa-calendar-xmark',
    label: '30일 내 만료 예정',
    value: '34건',
    actionLabel: '확인 필요',
    path: '/lifecycle/expiry',
  },
]


const WEEKLY_CHANGES = [
  { date: '5/15', new: 3, edit: 8, deactivate: 1 },
  { date: '5/16', new: 5, edit: 6, deactivate: 2 },
  { date: '5/17', new: 2, edit: 9, deactivate: 1 },
  { date: '5/18', new: 7, edit: 4, deactivate: 3 },
  { date: '5/19', new: 4, edit: 7, deactivate: 2 },
  { date: '5/20', new: 6, edit: 5, deactivate: 1 },
  { date: '5/21', new: 12, edit: 3, deactivate: 3 },
]

const BAR_MAX_HEIGHT = 180

const ACCESS_STATS = {
  approved: 147,
  pending: 8,
  rejected: 23,
  total: 178,
}

const PENDING_REQUESTS = [
  { requester: '이재민', content: 'ERP 시스템 읽기 권한', date: '2026-05-21' },
  { requester: '박나은', content: 'HR 포털 접근', date: '2026-05-20' },
  { requester: '김영수', content: '재무 보고서 조회', date: '2026-05-20' },
]

const SCHEDULERS = [
  { label: 'HR 동기화 스케줄러', lastRun: '2026-05-21 03:00', status: '정상', statusType: 'green' },
  { label: '프로비저닝 스케줄러', lastRun: '2026-05-21 04:30', status: '정상', statusType: 'green' },
  { label: '배치 스케줄러', lastRun: '2026-05-21 02:00', status: '정상', statusType: 'green' },
]

/* ─── 유틸 ─── */

function Tag({ children, variant }) {
  const variantClass = {
    green: styles.tagGreen,
    red: styles.tagRed,
    orange: styles.tagOrange,
    blue: styles.tagBlue,
    new: styles.tagNew,
    edit: styles.tagEdit,
    deactivate: styles.tagDeactivate,
  }[variant] || styles.tagGreen

  return <span className={`${styles.tag} ${variantClass}`}>{children}</span>
}

/* ─── 섹션 컴포넌트 ─── */

function KpiSection() {
  return (
    <div className={styles.kpiGrid}>
      {KPI_CARDS.map((card) => (
        <div key={card.label} className={styles.kpiCard}>
          <div className={styles.kpiIconWrap}>
            <i className={`fa-solid ${card.icon}`} />
          </div>
          <div className={styles.kpiLabel}>{card.label}</div>
          <div className={styles.kpiValue}>{card.value}</div>
          <div className={`${styles.kpiDelta} ${styles[`delta_${card.deltaType}`]}`}>
            {card.deltaType === 'up' && <i className="fa-solid fa-arrow-trend-up" />}
            {card.deltaType === 'warn' && <i className="fa-solid fa-triangle-exclamation" />}
            {card.delta}
          </div>
        </div>
      ))}
    </div>
  )
}

function LifecycleSection() {
  const navigate = useNavigate()

  const colorClass = {
    red: styles.lifecycleRed,
    orange: styles.lifecycleOrange,
    yellow: styles.lifecycleYellow,
  }

  return (
    <div className={styles.alertGrid}>
      {LIFECYCLE_CARDS.map((card) => (
        <div key={card.label} className={`${styles.lifecycleCard} ${colorClass[card.color]}`}>
          <div className={styles.lifecycleIconWrap}>
            <i className={`fa-solid ${card.icon}`} />
          </div>
          <div className={styles.lifecycleInfo}>
            <div className={styles.lifecycleLabel}>{card.label}</div>
            <div className={styles.lifecycleValue}>{card.value}</div>
          </div>
          <button
            className={styles.lifecycleAction}
            onClick={() => navigate(card.path)}
          >
            {card.actionLabel}
            <i className="fa-solid fa-arrow-right" />
          </button>
        </div>
      ))}
    </div>
  )
}

function WeeklyChangeChartCard() {
  const navigate = useNavigate()
  const maxVal = Math.max(...WEEKLY_CHANGES.map(d => d.new + d.edit + d.deactivate))

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <span className={styles.cardTitle}>최근 7일 변경 현황</span>
        <button className={styles.moreLink} onClick={() => navigate('/audit/user-changes')}>
          상세 조회 <i className="fa-solid fa-chevron-right" />
        </button>
      </div>
      <div className={styles.chartWrap}>
        {WEEKLY_CHANGES.map((day) => {
          const total = day.new + day.edit + day.deactivate
          const stackH = Math.round((total / maxVal) * BAR_MAX_HEIGHT)
          return (
            <div key={day.date} className={styles.barGroup}>
              <div className={styles.barTotal}>{total}</div>
              <div className={styles.barStack} style={{ height: `${stackH}px` }}>
                <div className={styles.barNew}    style={{ flex: day.new }} />
                <div className={styles.barEdit}   style={{ flex: day.edit }} />
                <div className={styles.barDeact}  style={{ flex: day.deactivate }} />
              </div>
              <div className={styles.barDate}>{day.date}</div>
            </div>
          )
        })}
      </div>
      <div className={styles.chartLegend}>
        <div className={styles.legendItem}><span className={`${styles.legendDot} ${styles.dotBlue}`} />신규등록</div>
        <div className={styles.legendItem}><span className={`${styles.legendDot} ${styles.dotOrange}`} />수정</div>
        <div className={styles.legendItem}><span className={`${styles.legendDot} ${styles.dotRed}`} />비활성화</div>
      </div>
    </div>
  )
}

function AccessRequestCard() {
  const navigate = useNavigate()
  const { approved, pending, rejected, total } = ACCESS_STATS
  const approvedPct = Math.round((approved / total) * 100)
  const pendingPct = Math.round((pending / total) * 100)
  const rejectedPct = Math.round((rejected / total) * 100)

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <span className={styles.cardTitle}>이번 달 접근 요청 현황</span>
        <span className={styles.totalBadge}>총 {total}건</span>
      </div>

      {/* 수평 막대 차트 */}
      <div className={styles.barChartWrap}>
        <div className={styles.barTrack}>
          <div
            className={`${styles.barSegment} ${styles.barGreen}`}
            style={{ width: `${approvedPct}%` }}
            title={`승인: ${approved}건`}
          />
          <div
            className={`${styles.barSegment} ${styles.barOrange}`}
            style={{ width: `${pendingPct}%` }}
            title={`대기: ${pending}건`}
          />
          <div
            className={`${styles.barSegment} ${styles.barRed}`}
            style={{ width: `${rejectedPct}%` }}
            title={`반려: ${rejected}건`}
          />
        </div>
        <div className={styles.barLegend}>
          <div className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.dotGreen}`} />
            <span>승인</span>
            <strong>{approved}건</strong>
          </div>
          <div className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.dotOrange}`} />
            <span>대기</span>
            <strong>{pending}건</strong>
          </div>
          <div className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.dotRed}`} />
            <span>반려</span>
            <strong>{rejected}건</strong>
          </div>
        </div>
      </div>

      {/* 대기 요청 목록 */}
      <div className={styles.pendingHeader}>
        <i className="fa-solid fa-clock" />
        대기 요청
      </div>
      <div className={styles.pendingList}>
        {PENDING_REQUESTS.map((req, i) => (
          <div key={i} className={styles.pendingItem}>
            <div className={styles.pendingUser}>
              <span className={styles.pendingAvatar}>{req.requester[0]}</span>
              <span className={styles.pendingName}>{req.requester}</span>
            </div>
            <div className={styles.pendingContent}>{req.content}</div>
            <div className={styles.pendingDate}>{req.date}</div>
          </div>
        ))}
      </div>

      <button
        className={styles.viewAllBtn}
        onClick={() => navigate('/access/approval')}
      >
        모든 대기 요청 보기
        <i className="fa-solid fa-arrow-right" />
      </button>
    </div>
  )
}

function SchedulerSection() {
  return (
    <div>
      <div className={styles.sectionTitle}>스케줄러 상태</div>
      <div className={styles.schedulerStatusCard}>
        {SCHEDULERS.map((s) => (
          <div key={s.label} className={styles.schedulerStatusItem}>
            <span className={styles.schedulerName}>{s.label}</span>
            <span className={styles.schedulerTime}>마지막 실행 {s.lastRun}</span>
            <Tag variant={s.statusType}>{s.status}</Tag>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─── 메인 페이지 ─── */

export default function Dashboard() {
  return (
    <div className={styles.page}>
      {/* 섹션 1: KPI */}
      <section className={styles.section}>
        <KpiSection />
      </section>

      {/* 섹션 2: 계정 라이프사이클 */}
      <section className={styles.section}>
        <LifecycleSection />
      </section>

      {/* 섹션 3: 주간 변경 현황 + 접근 요청 */}
      <section className={styles.section}>
        <div className={styles.twoColGrid}>
          <WeeklyChangeChartCard />
          <AccessRequestCard />
        </div>
      </section>

      {/* 섹션 4: 스케줄러 */}
      <section className={styles.section}>
        <SchedulerSection />
      </section>
    </div>
  )
}
