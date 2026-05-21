import { useState } from 'react'
import styles from './UserChanges.module.css'

const ALL_CHANGES = [
  { type: '신규등록', typeKey: 'new',        userId: 'jmbyun',    userName: '변병윤', dept: '개발팀',     item: '계정 생성',                  datetime: '2026-05-21 09:12:33' },
  { type: '수정',     typeKey: 'edit',       userId: 'ykim',      userName: '김영수', dept: '인프라팀',   item: '부서 변경 (개발팀→인프라팀)', datetime: '2026-05-21 08:45:12' },
  { type: '비활성화', typeKey: 'deactivate', userId: 'csim',      userName: '심창수', dept: '영업팀',     item: '계정 잠금',                  datetime: '2026-05-21 08:30:55' },
  { type: '신규등록', typeKey: 'new',        userId: 'npark',     userName: '박나은', dept: '마케팅팀',   item: '계정 생성',                  datetime: '2026-05-21 08:20:41' },
  { type: '수정',     typeKey: 'edit',       userId: 'jmlee',     userName: '이재민', dept: '개발팀',     item: '비밀번호 변경',               datetime: '2026-05-20 17:55:02' },
  { type: '수정',     typeKey: 'edit',       userId: 'hjjeon',    userName: '전효준', dept: '개발팀',     item: '이메일 변경',                 datetime: '2026-05-20 16:30:11' },
  { type: '신규등록', typeKey: 'new',        userId: 'swkwon',    userName: '권수완', dept: '재무팀',     item: '계정 생성',                  datetime: '2026-05-20 14:22:08' },
  { type: '비활성화', typeKey: 'deactivate', userId: 'mkjang',    userName: '장민기', dept: '인프라팀',   item: '장기 미접속 비활성화',        datetime: '2026-05-20 11:05:44' },
  { type: '수정',     typeKey: 'edit',       userId: 'oykwon',    userName: '권오영', dept: '영업팀',     item: '전화번호 변경',               datetime: '2026-05-20 10:18:29' },
  { type: '신규등록', typeKey: 'new',        userId: 'jhshin',    userName: '신재호', dept: '경영지원팀', item: '계정 생성',                  datetime: '2026-05-19 15:40:17' },
  { type: '수정',     typeKey: 'edit',       userId: 'eslee',     userName: '이은숙', dept: '마케팅팀',   item: '직책 변경',                  datetime: '2026-05-19 14:12:33' },
  { type: '삭제',     typeKey: 'deactivate', userId: 'retired01', userName: '퇴직자', dept: '—',         item: '계정 삭제 (퇴직 처리)',       datetime: '2026-05-19 09:00:00' },
  { type: '수정',     typeKey: 'edit',       userId: 'btkim',     userName: '김병태', dept: '개발팀',     item: '권한 그룹 변경',              datetime: '2026-05-18 16:45:22' },
  { type: '신규등록', typeKey: 'new',        userId: 'yjchoi',    userName: '최유진', dept: '재무팀',     item: '계정 생성',                  datetime: '2026-05-18 11:30:09' },
  { type: '비활성화', typeKey: 'deactivate', userId: 'csim2',     userName: '심창식', dept: '영업팀',     item: '계정 잠금',                  datetime: '2026-05-17 14:22:55' },
]

const TYPE_OPTIONS = ['전체', '신규등록', '수정', '비활성화', '삭제']
const PAGE_SIZE = 10

function Tag({ children, typeKey }) {
  const cls = {
    new:        styles.tagNew,
    edit:       styles.tagEdit,
    deactivate: styles.tagDeactivate,
  }[typeKey] || styles.tagEdit
  return <span className={`${styles.tag} ${cls}`}>{children}</span>
}

export default function UserChanges() {
  const [userId,    setUserId]    = useState('')
  const [userName,  setUserName]  = useState('')
  const [typeFilter, setTypeFilter] = useState('전체')
  const [dateFrom,  setDateFrom]  = useState('2026-05-15')
  const [dateTo,    setDateTo]    = useState('2026-05-21')
  const [page,      setPage]      = useState(1)
  const [applied,   setApplied]   = useState({ userId: '', userName: '', type: '전체' })

  function handleSearch() {
    setApplied({ userId, userName, type: typeFilter })
    setPage(1)
  }

  function handleReset() {
    setUserId(''); setUserName(''); setTypeFilter('전체')
    setDateFrom('2026-05-15'); setDateTo('2026-05-21')
    setApplied({ userId: '', userName: '', type: '전체' })
    setPage(1)
  }

  const filtered = ALL_CHANGES.filter((row) => {
    if (applied.userId   && !row.userId.includes(applied.userId))     return false
    if (applied.userName && !row.userName.includes(applied.userName)) return false
    if (applied.type !== '전체' && row.type !== applied.type)         return false
    return true
  })

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>

        {/* 헤더 */}
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>감사 / 이력 <b>›</b> 사용자 변경 이력</div>
            <div className={styles.cardTitle}>사용자 변경 이력</div>
          </div>
        </div>

        <div className={styles.cardBody}>

          {/* 검색 */}
          <div className={styles.searchWrap}>
            <span className={styles.sLabel}>사용자 ID</span>
            <input className={styles.sInput} placeholder="ID 입력" value={userId}
              onChange={e => setUserId(e.target.value)} style={{ width: 120 }} />

            <span className={styles.sLabel}>사용자명</span>
            <input className={styles.sInput} placeholder="이름 입력" value={userName}
              onChange={e => setUserName(e.target.value)} style={{ width: 100 }} />

            <span className={styles.sLabel}>변경 유형</span>
            <select className={styles.sInput} value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)} style={{ width: 90 }}>
              {TYPE_OPTIONS.map(t => <option key={t}>{t}</option>)}
            </select>

            <span className={styles.sLabel}>변경일자</span>
            <input className={styles.sInput} type="date" value={dateFrom}
              onChange={e => setDateFrom(e.target.value)} style={{ width: 130 }} />
            <span className={styles.dateSep}>~</span>
            <input className={styles.sInput} type="date" value={dateTo}
              onChange={e => setDateTo(e.target.value)} style={{ width: 130 }} />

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
                  <th>변경 유형</th>
                  <th>사용자 ID</th>
                  <th>사용자명</th>
                  <th>부서명</th>
                  <th>변경 항목</th>
                  <th>변경일시</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={6} className={styles.empty}>검색 결과가 없습니다.</td></tr>
                ) : rows.map((row, i) => (
                  <tr key={i}>
                    <td><Tag typeKey={row.typeKey}>{row.type}</Tag></td>
                    <td className={styles.userId}>{row.userId}</td>
                    <td>{row.userName}</td>
                    <td className={styles.dept}>{row.dept}</td>
                    <td className={styles.item}>{row.item}</td>
                    <td className={styles.datetime}>{row.datetime}</td>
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
                  <button key={p} className={`${styles.pg} ${p === page ? styles.pgOn : ''}`}
                    onClick={() => setPage(p)}>{p}</button>
                ))}
                <button className={styles.pg} onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>›</button>
                <button className={styles.pg} onClick={() => setPage(totalPages)} disabled={page === totalPages}>»</button>
              </div>
              <div className={styles.pagingSize}>페이지당 {PAGE_SIZE}건</div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
