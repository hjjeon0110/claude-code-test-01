import { useState } from 'react'
import styles from './SyncHistory.module.css'

const TREE_SYSTEMS = [
  { group: 'HR 동기화', items: [
    { id: 'HR-01', name: 'SAP HR',    status: 'connected' },
    { id: 'HR-02', name: 'AD 동기화', status: 'connected' },
    { id: 'HR-03', name: 'SCIM HR',   status: 'disconnected' },
  ]},
  { group: '프로비저닝', items: [
    { id: 'PROV-01', name: 'ERP 시스템', status: 'connected' },
    { id: 'PROV-02', name: 'HR 포털',    status: 'connected' },
    { id: 'PROV-03', name: 'MES 시스템', status: 'disconnected' },
  ]},
]

const SYNC_HISTORY = {
  'HR-01': [
    { no:1, startAt:'2026-05-21 03:00:12', endAt:'2026-05-21 03:02:46', duration:'2분 34초', total:1247, success:1247, fail:0, result:'성공', errors:[] },
    { no:2, startAt:'2026-05-20 03:00:08', endAt:'2026-05-20 03:02:31', duration:'2분 23초', total:1245, success:1245, fail:0, result:'성공', errors:[] },
    { no:3, startAt:'2026-05-19 03:00:15', endAt:'2026-05-19 03:03:10', duration:'2분 55초', total:1244, success:1242, fail:2, result:'부분성공',
      errors:["[03:01:45] ERROR: 사용자 ID 'test_user' 처리 실패 - 필수 속성 누락 (userId)", "[03:01:52] ERROR: 사용자 ID 'old_account' 처리 실패 - DB 제약 조건 위반"] },
    { no:4, startAt:'2026-05-18 03:00:05', endAt:'2026-05-18 03:02:28', duration:'2분 23초', total:1243, success:1243, fail:0, result:'성공', errors:[] },
    { no:5, startAt:'2026-05-17 03:00:11', endAt:'2026-05-17 03:01:59', duration:'1분 48초', total:0,    success:0,    fail:0, result:'성공', errors:[] },
    { no:6, startAt:'2026-05-16 03:00:09', endAt:'2026-05-16 03:00:45', duration:'36초',     total:1240, success:0,    fail:1240, result:'실패',
      errors:["[03:00:15] ERROR: DB 연결 실패 - Connection timeout (192.168.1.100:1521)", "[03:00:15] ERROR: 스케줄러 실행 중단"] },
    { no:7, startAt:'2026-05-15 03:00:07', endAt:'2026-05-15 03:02:22', duration:'2분 15초', total:1238, success:1238, fail:0, result:'성공', errors:[] },
  ],
  'HR-02': [
    { no:1, startAt:'2026-05-21 04:00:05', endAt:'2026-05-21 04:01:17', duration:'1분 12초', total:856, success:856, fail:0, result:'성공', errors:[] },
    { no:2, startAt:'2026-05-20 04:00:11', endAt:'2026-05-20 04:01:09', duration:'58초',     total:854, success:854, fail:0, result:'성공', errors:[] },
  ],
  'PROV-01': [
    { no:1, startAt:'2026-05-21 04:30:22', endAt:'2026-05-21 04:31:34', duration:'1분 12초', total:342, success:342, fail:0, result:'성공', errors:[] },
    { no:2, startAt:'2026-05-20 04:30:18', endAt:'2026-05-20 04:31:25', duration:'1분 07초', total:340, success:340, fail:0, result:'성공', errors:[] },
    { no:3, startAt:'2026-05-19 04:30:31', endAt:'2026-05-19 04:32:10', duration:'1분 39초', total:339, success:338, fail:1, result:'부분성공',
      errors:["[04:31:55] ERROR: ERP 계정 생성 실패 (ID: new_emp99) - 중복 계정 존재"] },
  ],
  'PROV-02': [
    { no:1, startAt:'2026-05-21 05:00:10', endAt:'2026-05-21 05:03:28', duration:'3분 18초', total:1247, success:1247, fail:0, result:'성공', errors:[] },
  ],
}

const RESULT_TAG_MAP = {
  '성공':   styles.tagGreen,
  '실패':   styles.tagRed,
  '실행중': styles.tagOrange,
  '부분성공': styles.tagYellow,
}

const PAGE_SIZE = 10

function ResultTag({ result }) {
  const cls = RESULT_TAG_MAP[result] || styles.tagGreen
  return (
    <span className={`${styles.tag} ${cls}`}>
      <span className={styles.dot} />
      {result}
    </span>
  )
}

function getSystemName(id) {
  for (const g of TREE_SYSTEMS) {
    for (const item of g.items) {
      if (item.id === id) return item.name
    }
  }
  return id
}

export default function SyncHistory() {
  const [selectedSystem, setSelectedSystem] = useState(null)
  const [treeSearch,     setTreeSearch]     = useState('')
  const [filterZero,     setFilterZero]     = useState(false)
  const [filterError,    setFilterError]    = useState(false)
  const [dateFrom,       setDateFrom]       = useState('2026-05-15')
  const [dateTo,         setDateTo]         = useState('2026-05-21')
  const [applied,        setApplied]        = useState({ filterZero: false, filterError: false })
  const [selectedRow,    setSelectedRow]    = useState(null)
  const [page,           setPage]           = useState(1)

  function handleSystemSelect(id) {
    setSelectedSystem(id)
    setSelectedRow(null)
    setPage(1)
  }

  function handleSearch() {
    setApplied({ filterZero, filterError })
    setPage(1)
    setSelectedRow(null)
  }

  function handleReset() {
    setFilterZero(false); setFilterError(false)
    setDateFrom('2026-05-15'); setDateTo('2026-05-21')
    setApplied({ filterZero: false, filterError: false })
    setPage(1)
    setSelectedRow(null)
  }

  function handleRowClick(no) {
    setSelectedRow(prev => (prev === no ? null : no))
  }

  // 트리 필터링
  const filteredTree = TREE_SYSTEMS.map(g => ({
    ...g,
    items: g.items.filter(item =>
      !treeSearch || item.name.includes(treeSearch)
    ),
  })).filter(g => g.items.length > 0)

  // 이력 필터링
  const allHistory = selectedSystem ? (SYNC_HISTORY[selectedSystem] || []) : []
  const filtered = allHistory.filter(row => {
    if (applied.filterZero  && row.total === 0)   return false
    if (applied.filterError && row.fail === 0)    return false
    return true
  })

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const detailRow = selectedRow != null ? allHistory.find(r => r.no === selectedRow) : null

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>

        {/* 헤더 */}
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>감사 / 이력 <b>›</b> 동기화 이력</div>
            <div className={styles.cardTitle}>동기화 이력</div>
          </div>
        </div>

        {/* 3분할 바디 */}
        <div className={styles.body}>

          {/* 좌측 트리 */}
          <div className={styles.treeWrap}>
            <div className={styles.treeSearch}>
              <input
                placeholder="시스템명 검색"
                value={treeSearch}
                onChange={e => setTreeSearch(e.target.value)}
              />
            </div>
            <div className={styles.treeList}>
              {filteredTree.map(group => (
                <div key={group.group} className={styles.treeGroup}>
                  <div className={styles.treeGroupLabel}>
                    <i className="fa-solid fa-chevron-down" style={{ fontSize: 9 }} />
                    {group.group}
                  </div>
                  {group.items.map(item => (
                    <div
                      key={item.id}
                      className={`${styles.treeItem} ${selectedSystem === item.id ? styles.active : ''}`}
                      onClick={() => handleSystemSelect(item.id)}
                    >
                      <span className={`${styles.treeItemDot} ${item.status === 'connected' ? styles.treeItemDotGreen : styles.treeItemDotGray}`} />
                      {item.name}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* 우측 패널 */}
          <div className={styles.rightPanel}>
            {!selectedSystem ? (
              <div className={styles.emptyState}>
                <i className="fa-solid fa-arrow-left" />
                <p>좌측에서 시스템을 선택하세요</p>
              </div>
            ) : (
              <>
                {/* 이력 목록 */}
                <div className={styles.histList}>

                  {/* 검색 */}
                  <div className={styles.searchWrap}>
                    <label className={styles.checkLabel}>
                      <input type="checkbox" checked={filterZero} onChange={e => setFilterZero(e.target.checked)} />
                      처리 건수 0건 제외
                    </label>
                    <label className={styles.checkLabel}>
                      <input type="checkbox" checked={filterError} onChange={e => setFilterError(e.target.checked)} />
                      오류 건만 조회
                    </label>

                    <span className={styles.sLabel}>실행기간</span>
                    <input
                      className={styles.sInput}
                      type="date"
                      value={dateFrom}
                      onChange={e => setDateFrom(e.target.value)}
                      style={{ width: 130 }}
                    />
                    <span className={styles.dateSep}>~</span>
                    <input
                      className={styles.sInput}
                      type="date"
                      value={dateTo}
                      onChange={e => setDateTo(e.target.value)}
                      style={{ width: 130 }}
                    />

                    <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSearch}>
                      <i className="fa-solid fa-magnifying-glass" /> 검색
                    </button>
                    <button className={`${styles.btn} ${styles.btnOutline}`} onClick={handleReset}>
                      초기화
                    </button>
                  </div>

                  {/* 건수 */}
                  <div className={styles.resultInfo}>
                    총 <strong>{filtered.length}</strong>건
                  </div>

                  {/* 테이블 */}
                  <div className={styles.tblWrap}>
                    <table className={styles.tbl}>
                      <thead>
                        <tr>
                          <th style={{ width: 40 }}>번호</th>
                          <th>실행 시작일시</th>
                          <th>실행 종료일시</th>
                          <th>소요 시간</th>
                          <th style={{ textAlign: 'right' }}>처리 건수</th>
                          <th style={{ textAlign: 'right' }}>성공 건수</th>
                          <th style={{ textAlign: 'right' }}>실패 건수</th>
                          <th>결과</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.length === 0 ? (
                          <tr><td colSpan={8} className={styles.empty}>검색 결과가 없습니다.</td></tr>
                        ) : rows.map(row => (
                          <tr
                            key={row.no}
                            className={selectedRow === row.no ? styles.selected : ''}
                            style={{ cursor: 'pointer' }}
                            onClick={() => handleRowClick(row.no)}
                          >
                            <td className={styles.numCell}>{row.no}</td>
                            <td className={styles.datetimeCell}>{row.startAt}</td>
                            <td className={styles.datetimeCell}>{row.endAt}</td>
                            <td className={styles.durationCell}>{row.duration}</td>
                            <td className={`${styles.numValCell}`}>{row.total.toLocaleString()}</td>
                            <td className={`${styles.numValCell}`}>{row.success.toLocaleString()}</td>
                            <td className={`${styles.numValCell} ${row.fail > 0 ? styles.failVal : ''}`}>{row.fail.toLocaleString()}</td>
                            <td><ResultTag result={row.result} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* 페이지네이션 */}
                  {totalPages > 1 && (
                    <div className={styles.paging}>
                      <div className={styles.pagingInfo}>
                        {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} / {filtered.length}건
                      </div>
                      <div className={styles.pagingGroup}>
                        <button className={styles.pg} onClick={() => setPage(1)} disabled={page === 1}>«</button>
                        <button className={styles.pg} onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                          <button
                            key={p}
                            className={`${styles.pg} ${p === page ? styles.pgOn : ''}`}
                            onClick={() => setPage(p)}
                          >{p}</button>
                        ))}
                        <button className={styles.pg} onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>›</button>
                        <button className={styles.pg} onClick={() => setPage(totalPages)} disabled={page === totalPages}>»</button>
                      </div>
                      <div className={styles.pagingInfo}>페이지당 {PAGE_SIZE}건</div>
                    </div>
                  )}

                </div>

                {/* 이력 상세 */}
                {detailRow && (
                  <div className={styles.histDetail}>
                    <div className={styles.histDetailTitle}>
                      <i className="fa-solid fa-circle-info" style={{ color: '#f7941d' }} />
                      이력 상세
                    </div>
                    <div className={styles.detailGrid}>
                      <div className={styles.detailItem}>
                        <span className={styles.detailKey}>실행 시스템</span>
                        <span className={styles.detailVal}>{getSystemName(selectedSystem)}</span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailKey}>실행 유형</span>
                        <span className={styles.detailVal}>정규 스케줄</span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailKey}>시작일시</span>
                        <span className={styles.detailVal}>{detailRow.startAt}</span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailKey}>종료일시</span>
                        <span className={styles.detailVal}>{detailRow.endAt}</span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailKey}>총 처리 건수</span>
                        <span className={styles.detailVal}>{detailRow.total.toLocaleString()}건</span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailKey}>성공 건수</span>
                        <span className={styles.detailVal}>{detailRow.success.toLocaleString()}건</span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailKey}>실패 건수</span>
                        <span className={styles.detailVal}>{detailRow.fail.toLocaleString()}건</span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailKey}>소요 시간</span>
                        <span className={styles.detailVal}>{detailRow.duration}</span>
                      </div>
                    </div>

                    {detailRow.errors && detailRow.errors.length > 0 && (
                      <>
                        <div className={styles.errorLogLabel}>
                          <i className="fa-solid fa-triangle-exclamation" /> 오류 로그
                        </div>
                        <div className={styles.errorLog}>
                          {detailRow.errors.map((err, i) => (
                            <div key={i}>{err}</div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
