import { useState, useEffect } from 'react'
import styles from './Scheduler.module.css'

const PAGE_SIZE = 10

const SCHEDULERS = [
  { id:'SCH-HR01-REG',     sysName:'SAP HR',      sysType:'HR동기화',    schType:'정규',     name:'SAP HR 정규 스케줄러',        status:'실행중', lastRun:'2026-05-21 03:00:12', endTime:'2026-05-21 03:02:46', duration:'2분 34초',  count:1247, isRecoverable:false },
  { id:'SCH-HR01-FULL',    sysName:'SAP HR',      sysType:'HR동기화',    schType:'배치',     name:'SAP HR 전체 배치',             status:'중지',   lastRun:'2026-05-21 02:00:05', endTime:'2026-05-21 02:05:18', duration:'5분 13초',  count:1247, isRecoverable:false },
  { id:'SCH-HR01-DELTA',   sysName:'SAP HR',      sysType:'HR동기화',    schType:'배치',     name:'SAP HR 증분 배치',             status:'실행중', lastRun:'2026-05-21 06:00:08', endTime:'2026-05-21 06:01:22', duration:'1분 14초',  count:12,   isRecoverable:false },
  { id:'SCH-HR01-PREV',    sysName:'SAP HR',      sysType:'HR동기화',    schType:'전일데이터', name:'전일 데이터 — 사용자',          status:'중지',   lastRun:'2026-05-21 01:00:03', endTime:'2026-05-21 01:00:45', duration:'42초',      count:1247, isRecoverable:true  },
  { id:'SCH-HR01-PREVORG', sysName:'SAP HR',      sysType:'HR동기화',    schType:'전일데이터', name:'전일 데이터 — 조직/부서',        status:'중지',   lastRun:'2026-05-21 01:01:00', endTime:'2026-05-21 01:01:28', duration:'28초',      count:8,    isRecoverable:true  },
  { id:'SCH-HR02-REG',     sysName:'AD 동기화',   sysType:'HR동기화',    schType:'정규',     name:'AD 정규 스케줄러',             status:'중지',   lastRun:'2026-05-20 04:00:05', endTime:'2026-05-20 04:01:17', duration:'1분 12초',  count:856,  isRecoverable:false },
  { id:'SCH-HR03-REG',     sysName:'SCIM HR',     sysType:'HR동기화',    schType:'정규',     name:'SCIM HR 정규 스케줄러',        status:'오류',   lastRun:'2026-05-18 05:00:00', endTime:'2026-05-18 05:00:36', duration:'36초',      count:0,    isRecoverable:false },
  { id:'SCH-PROV01-REG',   sysName:'ERP 시스템',  sysType:'프로비저닝',  schType:'정규',     name:'ERP 정규 스케줄러',            status:'실행중', lastRun:'2026-05-21 04:30:22', endTime:'2026-05-21 04:31:34', duration:'1분 12초',  count:342,  isRecoverable:false },
  { id:'SCH-PROV01-FULL',  sysName:'ERP 시스템',  sysType:'프로비저닝',  schType:'배치',     name:'ERP 전체 배치',                status:'중지',   lastRun:'2026-05-21 02:00:01', endTime:'2026-05-21 02:12:30', duration:'12분 29초', count:1247, isRecoverable:false },
  { id:'SCH-PROV01-RT',    sysName:'ERP 시스템',  sysType:'프로비저닝',  schType:'실시간',   name:'ERP 실시간 프로비저닝',         status:'실행중', lastRun:'2026-05-21 09:12:05', endTime:'2026-05-21 09:12:08', duration:'3초',       count:1,    isRecoverable:false },
  { id:'SCH-PROV02-REG',   sysName:'HR 포털',     sysType:'프로비저닝',  schType:'정규',     name:'HR 포털 정규 스케줄러',         status:'실행중', lastRun:'2026-05-21 05:00:10', endTime:'2026-05-21 05:03:28', duration:'3분 18초',  count:1247, isRecoverable:false },
  { id:'SCH-PROV03-REG',   sysName:'MES 시스템',  sysType:'프로비저닝',  schType:'정규',     name:'MES 정규 스케줄러',            status:'중지',   lastRun:'2026-05-18 06:00:00', endTime:'-',                   duration:'-',         count:0,    isRecoverable:false },
]

function isStale(lastRun) {
  if (!lastRun || lastRun === '-') return false
  const diff = new Date('2026-05-21') - new Date(lastRun.split(' ')[0])
  return diff > 3 * 24 * 60 * 60 * 1000
}

function schTypeTag(schType) {
  if (schType === '정규')     return <span className={`${styles.tag} ${styles.tagBlue}`}>{schType}</span>
  if (schType === '배치')     return <span className={`${styles.tag} ${styles.tagPurple}`}>{schType}</span>
  if (schType === '전일데이터') return <span className={`${styles.tag} ${styles.tagOrange}`}>{schType}</span>
  if (schType === '실시간')   return <span className={`${styles.tag} ${styles.tagGreen}`}>{schType}</span>
  return <span className={`${styles.tag} ${styles.tagGray}`}>{schType}</span>
}

function statusTag(status) {
  if (status === '실행중') return (
    <span className={styles.tagRunning}>
      <span className={styles.pulseDot} />
      실행중
    </span>
  )
  if (status === '오류') return <span className={`${styles.tag} ${styles.tagRed}`}><span className={styles.dot} />오류</span>
  return <span className={`${styles.tag} ${styles.tagGray}`}><span className={styles.dot} />중지</span>
}

export default function MonitoringScheduler() {
  const [data, setData] = useState(SCHEDULERS)
  const [searchForm, setSearchForm] = useState({ sysName:'', schName:'', status:'전체' })
  const [applied, setApplied] = useState({ sysName:'', schName:'', status:'전체' })
  const [page, setPage] = useState(1)
  const [refreshOn, setRefreshOn] = useState(false)
  const [refreshInterval, setRefreshInterval] = useState(30)
  const [countdown, setCountdown] = useState(30)
  const [editModal, setEditModal] = useState(null)
  const [startModal, setStartModal] = useState(null)
  const [recoveryModal, setRecoveryModal] = useState(null)

  // Auto-refresh countdown
  useEffect(() => {
    if (!refreshOn) return
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          return refreshInterval
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [refreshOn, refreshInterval])

  function toggleRefresh() {
    if (refreshOn) {
      setRefreshOn(false)
    } else {
      setRefreshOn(true)
      setCountdown(refreshInterval)
    }
  }

  // KPI
  const total   = data.length
  const running = data.filter(s => s.status === '실행중').length
  const stopped = data.filter(s => s.status === '중지').length
  const error   = data.filter(s => s.status === '오류').length

  // Filter
  const filtered = data.filter(s => {
    if (applied.sysName && !s.sysName.includes(applied.sysName)) return false
    if (applied.schName && !s.name.includes(applied.schName))    return false
    if (applied.status !== '전체' && s.status !== applied.status) return false
    return true
  })

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function handleSearch() {
    setApplied({ ...searchForm })
    setPage(1)
  }

  function handleReset() {
    const empty = { sysName:'', schName:'', status:'전체' }
    setSearchForm(empty)
    setApplied(empty)
    setPage(1)
  }

  function handleStartStop(s) {
    if (s.status === '실행중') {
      setData(prev => prev.map(x => x.id === s.id ? { ...x, status:'중지' } : x))
    } else {
      if (isStale(s.lastRun)) {
        setStartModal({ scheduler: s })
      } else {
        setData(prev => prev.map(x => x.id === s.id
          ? { ...x, status:'실행중', lastRun:'2026-05-21 09:15:00', endTime:'-' }
          : x))
      }
    }
  }

  function confirmStart() {
    const s = startModal.scheduler
    setData(prev => prev.map(x => x.id === s.id
      ? { ...x, status:'실행중', lastRun:'2026-05-21 09:15:00', endTime:'-' }
      : x))
    setStartModal(null)
  }

  // Edit modal local state
  const [editForm, setEditForm] = useState({})

  function openEdit(s) {
    setEditForm({
      name: s.name,
      schType: s.schType,
      sysIds: s.id,
      className: 'com.example.scheduler.' + s.id.replace(/-/g,''),
      lastRun: s.lastRun,
    })
    setEditModal({ scheduler: s })
  }

  function confirmEdit() {
    alert('스케줄러 업무가 수정되었습니다.')
    setEditModal(null)
  }

  function confirmRecovery() {
    alert('전일 데이터 복구가 시작되었습니다.')
    setRecoveryModal(null)
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>모니터링 <b>›</b> 스케줄러 모니터링</div>
            <div className={styles.cardTitle}>스케줄러 모니터링</div>
          </div>
        </div>

        <div className={styles.cardBody}>
          {/* Search bar */}
          <div className={styles.searchWrap}>
            <div className={styles.searchLeft}>
              <span className={styles.sLabel}>업무시스템명</span>
              <input
                className={styles.sInput}
                style={{ width:120 }}
                value={searchForm.sysName}
                onChange={e => setSearchForm(p => ({ ...p, sysName: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                placeholder="시스템명"
              />
              <span className={styles.sLabel}>스케줄러명</span>
              <input
                className={styles.sInput}
                style={{ width:130 }}
                value={searchForm.schName}
                onChange={e => setSearchForm(p => ({ ...p, schName: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                placeholder="스케줄러명"
              />
              <span className={styles.sLabel}>상태</span>
              <select
                className={styles.sInput}
                style={{ width:90 }}
                value={searchForm.status}
                onChange={e => setSearchForm(p => ({ ...p, status: e.target.value }))}
              >
                <option>전체</option>
                <option>실행중</option>
                <option>중지</option>
                <option>오류</option>
              </select>
              <div className={styles.btnGroup}>
                <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSearch}>
                  <i className="fa-solid fa-magnifying-glass" /> 검색
                </button>
                <button className={`${styles.btn} ${styles.btnOutline}`} onClick={handleReset}>
                  <i className="fa-solid fa-rotate-left" /> 초기화
                </button>
              </div>
            </div>

            {/* Auto-refresh */}
            <div className={styles.refreshWrap}>
              <span className={styles.sLabel}>자동 새로고침</span>
              <select
                className={styles.sInput}
                style={{ width:80 }}
                value={refreshInterval}
                onChange={e => { setRefreshInterval(Number(e.target.value)); setCountdown(Number(e.target.value)) }}
                disabled={refreshOn}
              >
                <option value={10}>10초</option>
                <option value={30}>30초</option>
                <option value={60}>1분</option>
                <option value={120}>2분</option>
              </select>
              <button
                className={`${styles.btn} ${refreshOn ? styles.btnRed : styles.btnGreen}`}
                onClick={toggleRefresh}
              >
                {refreshOn
                  ? <><i className="fa-solid fa-stop" /> 중지</>
                  : <><i className="fa-solid fa-play" /> 시작</>
                }
              </button>
              {refreshOn && (
                <span className={styles.refreshStatus}>
                  <i className="fa-solid fa-circle-notch fa-spin" /> {countdown}초 후 갱신
                </span>
              )}
            </div>
          </div>

          {/* KPI */}
          <div className={styles.kpiRow}>
            <div className={styles.kpiCard}>
              <div className={`${styles.kpiIcon} ${styles.kpiIconBlue}`}>
                <i className="fa-solid fa-calendar-check" />
              </div>
              <div>
                <div className={styles.kpiLabel}>전체 스케줄러</div>
                <div className={styles.kpiValue}>{total}</div>
              </div>
            </div>
            <div className={styles.kpiCard}>
              <div className={`${styles.kpiIcon} ${styles.kpiIconGreen}`}>
                <i className="fa-solid fa-circle-play" />
              </div>
              <div>
                <div className={styles.kpiLabel}>실행 중</div>
                <div className={styles.kpiValue}>{running}</div>
              </div>
            </div>
            <div className={styles.kpiCard}>
              <div className={`${styles.kpiIcon} ${styles.kpiIconGray}`}>
                <i className="fa-solid fa-circle-pause" />
              </div>
              <div>
                <div className={styles.kpiLabel}>중지</div>
                <div className={styles.kpiValue}>{stopped}</div>
              </div>
            </div>
            <div className={styles.kpiCard}>
              <div className={`${styles.kpiIcon} ${styles.kpiIconRed}`}>
                <i className="fa-solid fa-circle-exclamation" />
              </div>
              <div>
                <div className={styles.kpiLabel}>오류</div>
                <div className={styles.kpiValue}>{error}</div>
              </div>
            </div>
          </div>

          {/* Result count */}
          <div className={styles.resultInfo}>
            총 <strong>{filtered.length}</strong>건
          </div>

          {/* Table */}
          <div className={styles.tblWrap}>
            <table className={styles.tbl}>
              <thead>
                <tr>
                  <th>업무시스템명</th>
                  <th>스케줄러 유형</th>
                  <th>스케줄러명</th>
                  <th>상태</th>
                  <th>마지막 실행</th>
                  <th>완료 시간</th>
                  <th>소요 시간</th>
                  <th>처리 건수</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ textAlign:'center', color:'#b0b0b0', padding:'24px 0' }}>
                      검색 결과가 없습니다.
                    </td>
                  </tr>
                ) : pageItems.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div className={styles.sysCell}>
                        <i
                          className={`fa-solid ${s.sysType === 'HR동기화' ? 'fa-rotate' : 'fa-gears'}`}
                          style={{ color: s.sysType === 'HR동기화' ? '#2563eb' : '#7c3aed', fontSize:12 }}
                        />
                        {s.sysName}
                      </div>
                    </td>
                    <td>{schTypeTag(s.schType)}</td>
                    <td>{s.name}</td>
                    <td>{statusTag(s.status)}</td>
                    <td>{s.lastRun}</td>
                    <td>{s.endTime}</td>
                    <td>{s.duration}</td>
                    <td>{s.count.toLocaleString()}</td>
                    <td>
                      <div className={styles.actionCell}>
                        {s.status === '실행중' && (
                          <button
                            className={`${styles.btn} ${styles.btnSm} ${styles.btnRed}`}
                            onClick={() => handleStartStop(s)}
                          >
                            중지
                          </button>
                        )}
                        {s.status === '중지' && (
                          <button
                            className={`${styles.btn} ${styles.btnSm} ${styles.btnGreen}`}
                            onClick={() => handleStartStop(s)}
                          >
                            시작
                          </button>
                        )}
                        {s.status === '오류' && (
                          <button
                            className={`${styles.btn} ${styles.btnSm} ${styles.btnGreen}`}
                            onClick={() => handleStartStop(s)}
                          >
                            재시작
                          </button>
                        )}
                        <button
                          className={`${styles.btn} ${styles.btnSm} ${styles.btnOutline}`}
                          onClick={() => openEdit(s)}
                        >
                          수정
                        </button>
                        {s.isRecoverable && (
                          <button
                            className={`${styles.btn} ${styles.btnSm} ${styles.btnOutline}`}
                            onClick={() => setRecoveryModal({ scheduler: s })}
                          >
                            복구
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className={styles.paging}>
            <span className={styles.resultInfo} style={{ margin:0 }}>
              {page} / {totalPages} 페이지
            </span>
            <div className={styles.pagingGroup}>
              <button
                className={styles.pg}
                disabled={page === 1}
                onClick={() => setPage(1)}
                aria-label="첫 페이지"
              >
                <i className="fa-solid fa-angles-left" style={{ fontSize:9 }} />
              </button>
              <button
                className={styles.pg}
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                aria-label="이전 페이지"
              >
                <i className="fa-solid fa-angle-left" style={{ fontSize:10 }} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                <button
                  key={n}
                  className={`${styles.pg} ${n === page ? styles.pgOn : ''}`}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
              <button
                className={styles.pg}
                disabled={page === totalPages}
                onClick={() => setPage(p => p + 1)}
                aria-label="다음 페이지"
              >
                <i className="fa-solid fa-angle-right" style={{ fontSize:10 }} />
              </button>
              <button
                className={styles.pg}
                disabled={page === totalPages}
                onClick={() => setPage(totalPages)}
                aria-label="마지막 페이지"
              >
                <i className="fa-solid fa-angles-right" style={{ fontSize:9 }} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal 1: Edit */}
      {editModal && (
        <div className={styles.modalOverlay} onClick={() => setEditModal(null)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>
              <i className="fa-solid fa-pen-to-square" style={{ color:'#f7941d' }} />
              스케줄러 업무 수정
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>스케줄러 업무명</span>
              <input
                className={styles.formInput}
                value={editForm.name}
                onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>스케줄러 타입</span>
              <select
                className={styles.formSelect}
                value={editForm.schType}
                onChange={e => setEditForm(p => ({ ...p, schType: e.target.value }))}
              >
                <option value="NORMAL">NORMAL</option>
                <option value="BATCH">BATCH</option>
                <option value="REALTIME">REALTIME</option>
                <option value="PREV_DATA">PREV_DATA</option>
              </select>
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>업무 시스템 IDs</span>
              <input
                className={styles.formInput}
                value={editForm.sysIds}
                readOnly
                style={{ background:'#f8f8f8', color:'#999', cursor:'default' }}
              />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>Class Name</span>
              <input
                className={styles.formInput}
                value={editForm.className}
                onChange={e => setEditForm(p => ({ ...p, className: e.target.value }))}
                placeholder="com.example.scheduler.ClassName"
              />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>최근 조회 시간</span>
              <input
                className={styles.formInput}
                value={editForm.lastRun}
                readOnly
                style={{ background:'#f8f8f8', color:'#999', cursor:'default' }}
              />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={confirmEdit}>확인</button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setEditModal(null)}>취소</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Start warning (3-day stale) */}
      {startModal && (
        <div className={styles.modalOverlay} onClick={() => setStartModal(null)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>
              <i className="fa-solid fa-triangle-exclamation" style={{ color:'#e07800' }} />
              스케줄러 시작 확인
            </div>
            <div className={styles.warnBox}>
              <i className="fa-solid fa-circle-exclamation" />
              <div>
                스케줄러 마지막 완료 시간이 <strong>3일 이상</strong> 경과하였습니다.<br />
                마지막 완료: {startModal.scheduler.lastRun}
              </div>
            </div>
            <div className={styles.modalBody}>
              계속 시작하시겠습니까?
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={confirmStart}>확인</button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setStartModal(null)}>취소</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: Recovery */}
      {recoveryModal && (
        <div className={styles.modalOverlay} onClick={() => setRecoveryModal(null)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>
              <i className="fa-solid fa-clock-rotate-left" style={{ color:'#f7941d' }} />
              전일 데이터 복구 확인
            </div>
            <div className={styles.modalBody}>
              전일 데이터 복구를 시작하시겠습니까?<br />
              <br />
              <span style={{ color:'#787878', fontSize:12 }}>복구 대상</span>{' '}
              <strong>{recoveryModal.scheduler.name}</strong><br />
              <span style={{ color:'#787878', fontSize:12 }}>최근 데이터 날짜</span>{' '}
              <strong>2026-05-20</strong>
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={confirmRecovery}>확인</button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setRecoveryModal(null)}>취소</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
