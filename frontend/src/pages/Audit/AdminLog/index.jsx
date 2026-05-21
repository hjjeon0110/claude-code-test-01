import { useState } from 'react'
import styles from './AdminLog.module.css'

const ADMIN_LOGS = [
  { no:1,  adminId:'admin',  adminName:'시스템관리자', actionType:'로그인',  menuName:'로그인',               content:'관리자 로그인 성공 (IP: 192.168.1.50)',                                    ip:'192.168.1.50', actionAt:'2026-05-21 09:00:12' },
  { no:2,  adminId:'admin',  adminName:'시스템관리자', actionType:'조회',    menuName:'전체 사용자 관리',     content:'사용자 목록 조회 (검색조건: 부서=개발팀, 결과: 4건)',                     ip:'192.168.1.50', actionAt:'2026-05-21 09:05:33' },
  { no:3,  adminId:'admin',  adminName:'시스템관리자', actionType:'수정',    menuName:'전체 사용자 관리',     content:'사용자 정보 수정 (ID: ykim, 변경항목: 부서코드 DEV→INFRA)',             ip:'192.168.1.50', actionAt:'2026-05-21 09:08:45' },
  { no:4,  adminId:'admin',  adminName:'시스템관리자', actionType:'등록',    menuName:'역할 목록',            content:'신규 역할 등록 (역할ID: ROLE_NEW_TEST, 역할명: 테스트 역할)',           ip:'192.168.1.50', actionAt:'2026-05-21 09:15:20' },
  { no:5,  adminId:'admin',  adminName:'시스템관리자', actionType:'삭제',    menuName:'역할 목록',            content:'역할 삭제 (역할ID: ROLE_NEW_TEST)',                                    ip:'192.168.1.50', actionAt:'2026-05-21 09:16:08' },
  { no:6,  adminId:'btkim',  adminName:'김병태',       actionType:'로그인',  menuName:'로그인',               content:'관리자 로그인 성공 (IP: 192.168.1.55)',                                ip:'192.168.1.55', actionAt:'2026-05-21 09:20:01' },
  { no:7,  adminId:'btkim',  adminName:'김병태',       actionType:'조회',    menuName:'역할-사용자 할당',     content:'역할 할당 사용자 조회 (역할: ROLE_ERP_ADMIN, 결과: 3건)',              ip:'192.168.1.55', actionAt:'2026-05-21 09:22:15' },
  { no:8,  adminId:'btkim',  adminName:'김병태',       actionType:'등록',    menuName:'역할-사용자 할당',     content:'역할 사용자 추가 (역할: ROLE_ERP_ADMIN, 사용자: hjjeon, 만료일: 2026-06-01)', ip:'192.168.1.55', actionAt:'2026-05-21 09:23:40' },
  { no:9,  adminId:'admin',  adminName:'시스템관리자', actionType:'설정변경',menuName:'비밀번호 정책',        content:'비밀번호 정책 변경 (변경항목: 최소길이 6→8, 변경주기 60일→90일)',       ip:'192.168.1.50', actionAt:'2026-05-21 10:05:22' },
  { no:10, adminId:'swkwon', adminName:'권수완',       actionType:'로그인',  menuName:'로그인',               content:'관리자 로그인 성공 (IP: 192.168.1.60)',                                ip:'192.168.1.60', actionAt:'2026-05-21 10:30:00' },
  { no:11, adminId:'swkwon', adminName:'권수완',       actionType:'조회',    menuName:'요청 승인함',          content:'접근 요청 승인함 조회 (대기건수: 4건)',                                ip:'192.168.1.60', actionAt:'2026-05-21 10:31:12' },
  { no:12, adminId:'swkwon', adminName:'권수완',       actionType:'수정',    menuName:'요청 승인함',          content:'접근 요청 승인 처리 (요청ID: REQ-2026-0520, 처리: 승인)',              ip:'192.168.1.60', actionAt:'2026-05-21 10:32:45' },
  { no:13, adminId:'admin',  adminName:'시스템관리자', actionType:'조회',    menuName:'관리자 감사 로그',     content:'감사 로그 조회 (검색조건: 관리자ID=btkim)',                             ip:'192.168.1.50', actionAt:'2026-05-21 11:00:05' },
  { no:14, adminId:'btkim',  adminName:'김병태',       actionType:'수정',    menuName:'HR 동기화 > 스케줄러', content:'스케줄러 중지 (시스템: SAP HR)',                                       ip:'192.168.1.55', actionAt:'2026-05-21 11:15:33' },
  { no:15, adminId:'btkim',  adminName:'김병태',       actionType:'로그아웃',menuName:'로그아웃',             content:'관리자 로그아웃',                                                     ip:'192.168.1.55', actionAt:'2026-05-21 11:20:00' },
]

const ACTION_TYPES = ['전체', '로그인', '로그아웃', '조회', '등록', '수정', '삭제', '설정변경']
const PAGE_SIZE = 10

const ACTION_TAG_MAP = {
  '로그인':  styles.tagGreen,
  '로그아웃': styles.tagGray,
  '조회':    styles.tagBlue,
  '등록':    styles.tagGreen,
  '수정':    styles.tagOrange,
  '삭제':    styles.tagRed,
  '설정변경': styles.tagPurple,
}

function ActionTag({ type }) {
  const cls = ACTION_TAG_MAP[type] || styles.tagGray
  return (
    <span className={`${styles.tag} ${cls}`}>
      <span className={styles.dot} />
      {type}
    </span>
  )
}

export default function AdminLog() {
  const [adminId,    setAdminId]    = useState('')
  const [actionType, setActionType] = useState('전체')
  const [menuName,   setMenuName]   = useState('')
  const [dateFrom,   setDateFrom]   = useState('2026-05-21')
  const [dateTo,     setDateTo]     = useState('2026-05-21')
  const [page,       setPage]       = useState(1)
  const [applied,    setApplied]    = useState({ adminId: '', actionType: '전체', menuName: '' })
  const [expandedRow, setExpandedRow] = useState(null)

  function handleSearch() {
    setApplied({ adminId, actionType, menuName })
    setPage(1)
    setExpandedRow(null)
  }

  function handleReset() {
    setAdminId(''); setActionType('전체'); setMenuName('')
    setDateFrom('2026-05-21'); setDateTo('2026-05-21')
    setApplied({ adminId: '', actionType: '전체', menuName: '' })
    setPage(1)
    setExpandedRow(null)
  }

  function handleRowClick(no) {
    setExpandedRow(prev => (prev === no ? null : no))
  }

  const filtered = ADMIN_LOGS.filter(row => {
    if (applied.adminId   && !row.adminId.includes(applied.adminId))     return false
    if (applied.menuName  && !row.menuName.includes(applied.menuName))   return false
    if (applied.actionType !== '전체' && row.actionType !== applied.actionType) return false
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
            <div className={styles.breadcrumb}>감사 / 이력 <b>›</b> 관리자 감사 로그</div>
            <div className={styles.cardTitle}>관리자 감사 로그</div>
          </div>
        </div>

        <div className={styles.cardBody}>

          {/* 검색 */}
          <div className={styles.searchWrap}>
            <span className={styles.sLabel}>관리자 ID</span>
            <input
              className={styles.sInput}
              placeholder="ID 입력"
              value={adminId}
              onChange={e => setAdminId(e.target.value)}
              style={{ width: 120 }}
            />

            <span className={styles.sLabel}>행위 유형</span>
            <select
              className={styles.sInput}
              value={actionType}
              onChange={e => setActionType(e.target.value)}
              style={{ width: 110 }}
            >
              {ACTION_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>

            <span className={styles.sLabel}>메뉴명</span>
            <input
              className={styles.sInput}
              placeholder="메뉴명 입력"
              value={menuName}
              onChange={e => setMenuName(e.target.value)}
              style={{ width: 130 }}
            />

            <span className={styles.sLabel}>행위일자</span>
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
                  <th style={{ width: 48 }}>번호</th>
                  <th>관리자 ID</th>
                  <th>관리자명</th>
                  <th>행위 유형</th>
                  <th>메뉴명</th>
                  <th>행위 내용</th>
                  <th>접속 IP</th>
                  <th>행위일시</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={8} className={styles.empty}>검색 결과가 없습니다.</td></tr>
                ) : rows.map(row => (
                  <>
                    <tr
                      key={row.no}
                      className={expandedRow === row.no ? styles.selected : ''}
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleRowClick(row.no)}
                    >
                      <td style={{ color: '#b0b0b0', fontSize: 11 }}>{row.no}</td>
                      <td style={{ fontSize: 11, color: '#606080' }}>{row.adminId}</td>
                      <td>{row.adminName}</td>
                      <td><ActionTag type={row.actionType} /></td>
                      <td style={{ color: '#606080' }}>{row.menuName}</td>
                      <td className={styles.contentCell}>{row.content}</td>
                      <td className={styles.ipCell}>{row.ip}</td>
                      <td className={styles.datetimeCell}>{row.actionAt}</td>
                    </tr>
                    {expandedRow === row.no && (
                      <tr key={`detail-${row.no}`} className={styles.detailRow}>
                        <td colSpan={8}>
                          <div className={styles.detailBox}>
                            <div className={styles.detailLabel}>행위 내용 상세</div>
                            {row.content}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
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
      </div>
    </div>
  )
}
