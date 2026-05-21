import { useState } from 'react'
import styles from './Org.module.css'

const INIT_ORGS = [
  { code:'DEV', name:'개발팀', parent:'전체', userCount:4, status:'active', updatedAt:'2026-05-20' },
  { code:'INFRA', name:'인프라팀', parent:'전체', userCount:2, status:'active', updatedAt:'2026-05-18' },
  { code:'SALES', name:'영업팀', parent:'전체', userCount:2, status:'active', updatedAt:'2026-05-15' },
  { code:'FINANCE', name:'재무팀', parent:'전체', userCount:2, status:'active', updatedAt:'2026-05-10' },
  { code:'MKT', name:'마케팅팀', parent:'전체', userCount:2, status:'active', updatedAt:'2026-04-30' },
  { code:'MGMT', name:'경영지원팀', parent:'전체', userCount:1, status:'active', updatedAt:'2026-04-25' },
  { code:'DEV_BE', name:'백엔드개발팀', parent:'개발팀', userCount:2, status:'active', updatedAt:'2026-03-01' },
  { code:'DEV_FE', name:'프론트개발팀', parent:'개발팀', userCount:2, status:'inactive', updatedAt:'2026-02-15' },
]

const PAGE_SIZE = 10
const INIT_FORM = { code:'', name:'', parent:'', status:'전체', dateFrom:'', dateTo:'' }
const INIT_ADD = { code:'', name:'', parent:'전체', desc:'' }

export default function Org() {
  const [data, setData] = useState(INIT_ORGS)
  const [searchForm, setSearchForm] = useState(INIT_FORM)
  const [applied, setApplied] = useState(INIT_FORM)
  const [selectedCodes, setSelectedCodes] = useState(new Set())
  const [showAddModal, setShowAddModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [addForm, setAddForm] = useState(INIT_ADD)
  const [page, setPage] = useState(1)

  function handleSearch() {
    setApplied({ ...searchForm })
    setPage(1)
  }

  function handleReset() {
    setSearchForm(INIT_FORM)
    setApplied(INIT_FORM)
    setPage(1)
  }

  const filtered = data.filter(o => {
    if (applied.code && !o.code.toLowerCase().includes(applied.code.toLowerCase())) return false
    if (applied.name && !o.name.includes(applied.name)) return false
    if (applied.parent && !o.parent.includes(applied.parent)) return false
    if (applied.status !== '전체' && o.status !== (applied.status === '활성' ? 'active' : 'inactive')) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const allPageChecked = rows.length > 0 && rows.every(r => selectedCodes.has(r.code))

  function toggleAll() {
    const pageCodes = new Set(rows.map(r => r.code))
    if (allPageChecked) {
      setSelectedCodes(prev => { const next = new Set(prev); pageCodes.forEach(c => next.delete(c)); return next })
    } else {
      setSelectedCodes(prev => { const next = new Set(prev); pageCodes.forEach(c => next.add(c)); return next })
    }
  }

  function toggleRow(code) {
    setSelectedCodes(prev => {
      const next = new Set(prev)
      if (next.has(code)) next.delete(code); else next.add(code)
      return next
    })
  }

  function handleAddConfirm() {
    if (!addForm.code || !addForm.name) {
      alert('필수 항목을 모두 입력해주세요.')
      return
    }
    const newOrg = {
      code: addForm.code.toUpperCase(),
      name: addForm.name,
      parent: addForm.parent || '전체',
      userCount: 0,
      status: 'active',
      updatedAt: '2026-05-21'
    }
    setData(prev => [newOrg, ...prev])
    setAddForm(INIT_ADD)
    setShowAddModal(false)
  }

  function handleDeleteConfirm() {
    setData(prev => prev.filter(o => !selectedCodes.has(o.code)))
    setSelectedCodes(new Set())
    setShowDeleteConfirm(false)
  }

  const parentOptions = ['전체', ...new Set(data.map(o => o.name))]

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>

        {/* 헤더 */}
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>계정 관리 <b>›</b> 조직/부서 관리</div>
            <div className={styles.cardTitle}>조직/부서 관리</div>
          </div>
        </div>

        <div className={styles.cardBody}>

          {/* 검색 */}
          <div className={styles.searchWrap}>
            <span className={styles.sLabel}>조직코드</span>
            <input className={styles.sInput} placeholder="코드 입력" value={searchForm.code}
              onChange={e => setSearchForm(f => ({ ...f, code: e.target.value }))} style={{ width: 100 }} />

            <span className={styles.sLabel}>조직/부서명</span>
            <input className={styles.sInput} placeholder="이름 입력" value={searchForm.name}
              onChange={e => setSearchForm(f => ({ ...f, name: e.target.value }))} style={{ width: 110 }} />

            <span className={styles.sLabel}>상위 부서</span>
            <input className={styles.sInput} placeholder="상위 부서" value={searchForm.parent}
              onChange={e => setSearchForm(f => ({ ...f, parent: e.target.value }))} style={{ width: 100 }} />

            <span className={styles.sLabel}>상태</span>
            <select className={styles.sInput} value={searchForm.status}
              onChange={e => setSearchForm(f => ({ ...f, status: e.target.value }))} style={{ width: 80 }}>
              {['전체','활성','비활성'].map(s => <option key={s}>{s}</option>)}
            </select>

            <span className={styles.sLabel}>변경일자</span>
            <input className={styles.sInput} type="date" value={searchForm.dateFrom}
              onChange={e => setSearchForm(f => ({ ...f, dateFrom: e.target.value }))} style={{ width: 130 }} />
            <span className={styles.dateSep}>~</span>
            <input className={styles.sInput} type="date" value={searchForm.dateTo}
              onChange={e => setSearchForm(f => ({ ...f, dateTo: e.target.value }))} style={{ width: 130 }} />

            <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSearch}>
              <i className="fa-solid fa-magnifying-glass" /> 검색
            </button>
            <button className={`${styles.btn} ${styles.btnOutline}`} onClick={handleReset}>
              초기화
            </button>
          </div>

          {/* 결과 건수 + 액션 */}
          <div className={styles.resultRow}>
            <div className={styles.resultInfo}>총 <strong>{filtered.length}</strong>건</div>
            <div className={styles.actionGroup}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => setShowAddModal(true)}>
                <i className="fa-solid fa-plus" /> 조직 추가
              </button>
              <button className={`${styles.btn} ${styles.btnOutline}`}>
                <i className="fa-solid fa-file-arrow-down" /> 엑셀 업로드
              </button>
              <button
                className={`${styles.btn} ${styles.btnDanger}`}
                onClick={() => selectedCodes.size > 0 && setShowDeleteConfirm(true)}
                disabled={selectedCodes.size === 0}
              >
                선택 삭제
              </button>
            </div>
          </div>

          {/* 테이블 */}
          <div className={styles.tblWrap}>
            <table className={styles.tbl}>
              <thead>
                <tr>
                  <th style={{ width: 36 }}>
                    <input type="checkbox" checked={allPageChecked} onChange={toggleAll} />
                  </th>
                  <th>조직코드</th>
                  <th>조직/부서명</th>
                  <th>상위 부서</th>
                  <th>사용자 수</th>
                  <th>상태</th>
                  <th>변경일시</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={8} className={styles.empty}>검색 결과가 없습니다.</td></tr>
                ) : rows.map(o => (
                  <tr key={o.code}>
                    <td>
                      <input type="checkbox" checked={selectedCodes.has(o.code)} onChange={() => toggleRow(o.code)} />
                    </td>
                    <td className={styles.codeCell}>{o.code}</td>
                    <td>{o.name}</td>
                    <td>{o.parent}</td>
                    <td>{o.userCount}명</td>
                    <td>
                      {o.status === 'active'
                        ? <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>활성</span>
                        : <span className={`${styles.tag} ${styles.tagRed}`}><span className={styles.dot}/>비활성</span>
                      }
                    </td>
                    <td style={{ fontSize: 11, color: '#b0b0b0' }}>{o.updatedAt}</td>
                    <td>
                      <button className={styles.actBtn} onClick={() => alert(`${o.name} 수정 기능은 추후 구현 예정입니다.`)}>
                        수정
                      </button>
                    </td>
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

      {/* 조직 추가 모달 */}
      {showAddModal && (
        <div className={styles.modalOverlay} onClick={() => setShowAddModal(false)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>조직 추가</div>

            <div className={styles.formRow}>
              <label className={styles.formLabel}>조직코드<span className={styles.required}> *</span></label>
              <input className={styles.formInput} placeholder="영문 대문자" value={addForm.code}
                onChange={e => setAddForm(p => ({ ...p, code: e.target.value }))} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>조직/부서명<span className={styles.required}> *</span></label>
              <input className={styles.formInput} placeholder="부서명 입력" value={addForm.name}
                onChange={e => setAddForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>상위 부서</label>
              <select className={styles.formSelect} value={addForm.parent}
                onChange={e => setAddForm(p => ({ ...p, parent: e.target.value }))}>
                {parentOptions.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>설명</label>
              <input className={styles.formInput} placeholder="부서 설명 (선택)" value={addForm.desc}
                onChange={e => setAddForm(p => ({ ...p, desc: e.target.value }))} />
            </div>

            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setShowAddModal(false)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleAddConfirm}>확인</button>
            </div>
          </div>
        </div>
      )}

      {/* 삭제 확인 모달 */}
      {showDeleteConfirm && (
        <div className={styles.modalOverlay} onClick={() => setShowDeleteConfirm(false)}>
          <div className={styles.modalBox} style={{ minWidth: 360 }} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>조직 삭제</div>
            <p className={styles.confirmText}>선택한 <strong>{selectedCodes.size}</strong>개의 조직을 삭제하시겠습니까?</p>
            <p style={{ fontSize: 12, color: '#b0b0b0', marginTop: 6 }}>이 작업은 되돌릴 수 없습니다.</p>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setShowDeleteConfirm(false)}>취소</button>
              <button className={`${styles.btn} ${styles.btnDanger}`} onClick={handleDeleteConfirm}>확인</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
