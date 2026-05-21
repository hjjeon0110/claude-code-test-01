import { useState } from 'react'
import styles from './Cert.module.css'

const CAMPAIGNS_INIT = [
  { id:'CERT-2026-Q2', name:'Q2 2026 역할 인증', status:'active', scope:'전체 역할', total:147, completed:100, startDate:'2026-05-01', endDate:'2026-05-31', reviewer:'역할 소유자', createdBy:'admin' },
  { id:'CERT-2026-HR', name:'HR 시스템 접근 인증', status:'active', scope:'HR 역할 보유자', total:45, completed:45, startDate:'2026-05-10', endDate:'2026-05-25', reviewer:'신재호', createdBy:'admin' },
  { id:'CERT-2026-Q1', name:'Q1 2026 역할 인증', status:'completed', scope:'전체 역할', total:132, completed:132, startDate:'2026-02-01', endDate:'2026-02-28', reviewer:'역할 소유자', createdBy:'admin' },
  { id:'CERT-2025-Q4', name:'Q4 2025 역할 인증', status:'completed', scope:'전체 역할', total:128, completed:128, startDate:'2025-11-01', endDate:'2025-11-30', reviewer:'역할 소유자', createdBy:'admin' },
  { id:'CERT-2026-DB', name:'DB 권한 정기 인증', status:'draft', scope:'DB 역할 보유자', total:14, completed:0, startDate:'2026-06-01', endDate:'2026-06-15', reviewer:'김병태', createdBy:'admin' },
]

const INIT_FORM = { name:'', scope:'전체 역할', startDate:'', endDate:'', reviewer:'역할 소유자', desc:'' }

function StatusTag({ status }) {
  if (status === 'active') return <span className={`${styles.tag} ${styles.tagOrange}`}>진행중</span>
  if (status === 'completed') return <span className={`${styles.tag} ${styles.tagGreen}`}>완료</span>
  return <span className={`${styles.tag} ${styles.tagGray}`}>준비중</span>
}

function daysLeft(endDate) {
  const today = new Date('2026-05-21')
  const end = new Date(endDate)
  return Math.ceil((end - today) / (1000 * 60 * 60 * 24))
}

export default function AccessCert() {
  const [campaigns, setCampaigns] = useState(CAMPAIGNS_INIT)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(INIT_FORM)

  const activeCount = campaigns.filter(c => c.status === 'active').length
  const completedCount = campaigns.filter(c => c.status === 'completed').length
  const pendingItems = campaigns.filter(c => c.status === 'active').reduce((acc, c) => acc + (c.total - c.completed), 0)

  function handleAddConfirm() {
    if (!form.name || !form.startDate || !form.endDate) { alert('캠페인명과 인증 기간은 필수입니다.'); return }
    const newCampaign = {
      id: `CERT-${Date.now()}`,
      name: form.name,
      status: 'draft',
      scope: form.scope,
      total: 0,
      completed: 0,
      startDate: form.startDate,
      endDate: form.endDate,
      reviewer: form.reviewer,
      createdBy: 'admin',
    }
    setCampaigns(prev => [newCampaign, ...prev])
    setForm(INIT_FORM)
    setShowModal(false)
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>접근 관리 <b>›</b> 인증 캠페인 관리</div>
            <div className={styles.cardTitle}>인증 캠페인 관리</div>
          </div>
        </div>

        <div className={styles.cardBody}>
          {/* KPI */}
          <div className={styles.kpiRow}>
            <div className={`${styles.kpiCard} ${styles.kpiActive}`}>
              <div className={styles.kpiLabel}>진행 중 캠페인</div>
              <div className={styles.kpiValue}>{activeCount}</div>
              <div className={styles.kpiSub}>활성 캠페인</div>
            </div>
            <div className={`${styles.kpiCard} ${styles.kpiDone}`}>
              <div className={styles.kpiLabel}>이번 달 완료</div>
              <div className={styles.kpiValue}>{completedCount}</div>
              <div className={styles.kpiSub}>완료된 캠페인</div>
            </div>
            <div className={`${styles.kpiCard} ${styles.kpiPending}`}>
              <div className={styles.kpiLabel}>전체 미처리 항목</div>
              <div className={styles.kpiValue}>{pendingItems}</div>
              <div className={styles.kpiSub}>인증 필요 항목</div>
            </div>
          </div>

          {/* 캠페인 목록 */}
          <div className={styles.sectionHead}>
            <div className={styles.sectionTitle}>캠페인 목록</div>
            <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => setShowModal(true)}>
              <i className="fa-solid fa-plus" /> 캠페인 추가
            </button>
          </div>

          <div className={styles.campaignGrid}>
            {campaigns.map(c => {
              const pct = c.total === 0 ? 0 : Math.round((c.completed / c.total) * 100)
              const days = daysLeft(c.endDate)
              const isActive = c.status === 'active'
              const isCompleted = c.status === 'completed'
              return (
                <div key={c.id} className={styles.campaignCard}>
                  <div className={styles.campaignHeader}>
                    <div className={styles.campaignName}>{c.name}</div>
                    <StatusTag status={c.status} />
                  </div>
                  <div className={styles.campaignMeta}>
                    <div className={styles.campaignMetaItem}>대상: <b>{c.scope}</b></div>
                    <div className={styles.campaignMetaItem}>항목: <b>{c.total}개</b></div>
                    <div className={styles.campaignMetaItem}>기간: <b>{c.startDate} ~ {c.endDate}</b></div>
                    <div className={styles.campaignMetaItem}>검토자: <b>{c.reviewer}</b></div>
                  </div>
                  <div className={styles.campaignProgress}>
                    <div className={styles.campaignProgressLabel}>
                      <span>{pct}% ({c.completed}/{c.total})</span>
                      <span>{c.completed}개 완료</span>
                    </div>
                    <div className={styles.progressWrap}>
                      <div
                        className={`${styles.progressBar} ${isCompleted ? styles.progressBarGreen : ''}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <div className={styles.campaignFooter}>
                    {isCompleted ? (
                      <span className={styles.deadlineDone}><i className="fa-solid fa-circle-check" /> 완료</span>
                    ) : isActive && days <= 10 ? (
                      <span className={styles.deadlineSoon}><i className="fa-solid fa-clock" /> 마감까지 {days}일</span>
                    ) : isActive ? (
                      <span className={styles.deadlineOk}><i className="fa-regular fa-clock" /> 마감까지 {days}일</span>
                    ) : (
                      <span className={styles.deadlineOk}><i className="fa-solid fa-calendar" /> {c.startDate} 시작 예정</span>
                    )}
                    <button className={`${styles.btn} ${styles.btnOutline}`} style={{ height:26, fontSize:11 }}
                      onClick={() => alert(`${c.name} 상세 보기`)}>
                      상세 보기
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* 추가 모달 */}
      {showModal && (
        <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-plus" style={{ color:'#f7941d' }} /> 캠페인 추가</div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>캠페인명<span className={styles.req}> *</span></label>
              <input className={styles.formInput} placeholder="캠페인명 입력"
                value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>대상 범위<span className={styles.req}> *</span></label>
              <select className={styles.formSelect} value={form.scope} onChange={e => setForm(f => ({ ...f, scope: e.target.value }))}>
                <option>전체 역할</option>
                <option>고위험 역할</option>
                <option>특정 시스템</option>
              </select>
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>인증 기간<span className={styles.req}> *</span></label>
              <div className={styles.dateRange}>
                <input className={styles.formInput} type="date" style={{ flex:1 }}
                  value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
                <span className={styles.dateSep}>~</span>
                <input className={styles.formInput} type="date" style={{ flex:1 }}
                  value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
              </div>
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>검토자<span className={styles.req}> *</span></label>
              <select className={styles.formSelect} value={form.reviewer} onChange={e => setForm(f => ({ ...f, reviewer: e.target.value }))}>
                <option>역할 소유자</option>
                <option>지정 검토자</option>
              </select>
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>설명</label>
              <textarea className={styles.formTextarea} placeholder="캠페인 설명 입력 (선택)"
                value={form.desc} onChange={e => setForm(f => ({ ...f, desc: e.target.value }))} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setShowModal(false)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleAddConfirm}>확인</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
