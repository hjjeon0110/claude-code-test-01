import { useState } from 'react'
import styles from './Codes.module.css'

const INIT_CODES = [
  { system:'ERP', groupId:'USER_TYPE', codeId:'EMPLOYEE', codeValue:'임직원', desc:'내부 임직원', status:'active', updatedAt:'2026-05-01' },
  { system:'ERP', groupId:'USER_TYPE', codeId:'EXTERNAL', codeValue:'외부인력', desc:'협력업체 인력', status:'active', updatedAt:'2026-05-01' },
  { system:'ERP', groupId:'USER_TYPE', codeId:'SYSTEM', codeValue:'시스템', desc:'시스템 계정', status:'active', updatedAt:'2026-05-01' },
  { system:'ERP', groupId:'DEPT_TYPE', codeId:'DEV', codeValue:'개발', desc:'개발 부서', status:'active', updatedAt:'2026-04-15' },
  { system:'ERP', groupId:'DEPT_TYPE', codeId:'SALES', codeValue:'영업', desc:'영업 부서', status:'active', updatedAt:'2026-04-15' },
  { system:'HR', groupId:'EMP_STATUS', codeId:'ACTIVE', codeValue:'재직', desc:'재직 상태', status:'active', updatedAt:'2026-03-20' },
  { system:'HR', groupId:'EMP_STATUS', codeId:'LEAVE', codeValue:'휴직', desc:'휴직 상태', status:'active', updatedAt:'2026-03-20' },
  { system:'HR', groupId:'EMP_STATUS', codeId:'RESIGN', codeValue:'퇴직', desc:'퇴직 상태', status:'active', updatedAt:'2026-03-20' },
  { system:'MES', groupId:'ROLE_TYPE', codeId:'ADMIN', codeValue:'관리자', desc:'시스템 관리자', status:'active', updatedAt:'2026-02-10' },
  { system:'MES', groupId:'ROLE_TYPE', codeId:'USER', codeValue:'일반사용자', desc:'일반 사용자', status:'inactive', updatedAt:'2026-02-10' },
]

const PAGE_SIZE = 10
const INIT_FORM = { system:'', groupId:'', codeId:'', status:'전체', dateFrom:'', dateTo:'' }
const INIT_ADD = { system:'ERP', groupId:'', codeId:'', codeValue:'', desc:'' }
const SYSTEMS = ['ERP', 'HR', 'MES', 'SCM', 'CRM']

export default function Codes() {
  const [data, setData] = useState(INIT_CODES)
  const [searchForm, setSearchForm] = useState(INIT_FORM)
  const [applied, setApplied] = useState(INIT_FORM)
  const [selectedKeys, setSelectedKeys] = useState(new Set())
  const [showAddModal, setShowAddModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [addForm, setAddForm] = useState(INIT_ADD)
  const [page, setPage] = useState(1)

  function rowKey(c) { return `${c.system}|${c.groupId}|${c.codeId}` }

  function handleSearch() {
    setApplied({ ...searchForm })
    setPage(1)
  }

  function handleReset() {
    setSearchForm(INIT_FORM)
    setApplied(INIT_FORM)
    setPage(1)
  }

  const filtered = data.filter(c => {
    if (applied.system && !c.system.toLowerCase().includes(applied.system.toLowerCase())) return false
    if (applied.groupId && !c.groupId.toLowerCase().includes(applied.groupId.toLowerCase())) return false
    if (applied.codeId && !c.codeId.toLowerCase().includes(applied.codeId.toLowerCase())) return false
    if (applied.status !== '전체' && c.status !== (applied.status === '활성' ? 'active' : 'inactive')) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const allPageChecked = rows.length > 0 && rows.every(r => selectedKeys.has(rowKey(r)))

  function toggleAll() {
    const pageKeys = new Set(rows.map(rowKey))
    if (allPageChecked) {
      setSelectedKeys(prev => { const next = new Set(prev); pageKeys.forEach(k => next.delete(k)); return next })
    } else {
      setSelectedKeys(prev => { const next = new Set(prev); pageKeys.forEach(k => next.add(k)); return next })
    }
  }

  function toggleRow(key) {
    setSelectedKeys(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key); else next.add(key)
      return next
    })
  }

  function handleAddConfirm() {
    if (!addForm.groupId || !addForm.codeId || !addForm.codeValue) {
      alert('필수 항목을 모두 입력해주세요.')
      return
    }
    const newCode = {
      system: addForm.system,
      groupId: addForm.groupId.toUpperCase(),
      codeId: addForm.codeId.toUpperCase(),
      codeValue: addForm.codeValue,
      desc: addForm.desc,
      status: 'active',
      updatedAt: '2026-05-21'
    }
    setData(prev => [newCode, ...prev])
    setAddForm(INIT_ADD)
    setShowAddModal(false)
  }

  function handleDeleteConfirm() {
    setData(prev => prev.filter(c => !selectedKeys.has(rowKey(c))))
    setSelectedKeys(new Set())
    setShowDeleteConfirm(false)
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>

        {/* 헤더 */}
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>계정 관리 <b>›</b> 시스템 코드 관리</div>
            <div className={styles.cardTitle}>시스템 코드 관리</div>
          </div>
        </div>

        <div className={styles.cardBody}>

          {/* 검색 */}
          <div className={styles.searchWrap}>
            <span className={styles.sLabel}>업무시스템명</span>
            <input className={styles.sInput} placeholder="시스템 입력" value={searchForm.system}
              onChange={e => setSearchForm(f => ({ ...f, system: e.target.value }))} style={{ width: 100 }} />

            <span className={styles.sLabel}>코드 그룹 ID</span>
            <input className={styles.sInput} placeholder="그룹 ID" value={searchForm.groupId}
              onChange={e => setSearchForm(f => ({ ...f, groupId: e.target.value }))} style={{ width: 110 }} />

            <span className={styles.sLabel}>코드 ID</span>
            <input className={styles.sInput} placeholder="코드 ID" value={searchForm.codeId}
              onChange={e => setSearchForm(f => ({ ...f, codeId: e.target.value }))} style={{ width: 100 }} />

            <span className={styles.sLabel}>상태</span>
            <select className={styles.sInput} value={searchForm.status}
              onChange={e => setSearchForm(f => ({ ...f, status: e.target.value }))} style={{ width: 80 }}>
              {['전체','활성','비활성'].map(s => <option key={s}>{s}</option>)}
            </select>

            <span className={styles.sLabel}>수정일자</span>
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
                <i className="fa-solid fa-plus" /> 코드 추가
              </button>
              <button className={`${styles.btn} ${styles.btnOutline}`}>
                <i className="fa-solid fa-file-arrow-down" /> 엑셀 업로드
              </button>
              <button
                className={`${styles.btn} ${styles.btnDanger}`}
                onClick={() => selectedKeys.size > 0 && setShowDeleteConfirm(true)}
                disabled={selectedKeys.size === 0}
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
                  <th>업무시스템명</th>
                  <th>코드 그룹 ID</th>
                  <th>코드 ID</th>
                  <th>코드 값</th>
                  <th>설명</th>
                  <th>상태</th>
                  <th>수정일시</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={9} className={styles.empty}>검색 결과가 없습니다.</td></tr>
                ) : rows.map(c => {
                  const key = rowKey(c)
                  return (
                    <tr key={key}>
                      <td>
                        <input type="checkbox" checked={selectedKeys.has(key)} onChange={() => toggleRow(key)} />
                      </td>
                      <td><span className={styles.systemBadge}>{c.system}</span></td>
                      <td className={styles.codeCell}>{c.groupId}</td>
                      <td className={styles.codeCell}>{c.codeId}</td>
                      <td>{c.codeValue}</td>
                      <td className={styles.descCell}>{c.desc}</td>
                      <td>
                        {c.status === 'active'
                          ? <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>활성</span>
                          : <span className={`${styles.tag} ${styles.tagRed}`}><span className={styles.dot}/>비활성</span>
                        }
                      </td>
                      <td style={{ fontSize: 11, color: '#b0b0b0' }}>{c.updatedAt}</td>
                      <td>
                        <button className={styles.actBtn} onClick={() => alert(`${c.codeId} 수정 기능은 추후 구현 예정입니다.`)}>
                          수정
                        </button>
                      </td>
                    </tr>
                  )
                })}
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

      {/* 코드 추가 모달 */}
      {showAddModal && (
        <div className={styles.modalOverlay} onClick={() => setShowAddModal(false)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>코드 추가</div>

            <div className={styles.formRow}>
              <label className={styles.formLabel}>업무시스템명<span className={styles.required}> *</span></label>
              <select className={styles.formSelect} value={addForm.system}
                onChange={e => setAddForm(p => ({ ...p, system: e.target.value }))}>
                {SYSTEMS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>코드 그룹 ID<span className={styles.required}> *</span></label>
              <input className={styles.formInput} placeholder="예: USER_TYPE" value={addForm.groupId}
                onChange={e => setAddForm(p => ({ ...p, groupId: e.target.value }))} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>코드 ID<span className={styles.required}> *</span></label>
              <input className={styles.formInput} placeholder="예: EMPLOYEE" value={addForm.codeId}
                onChange={e => setAddForm(p => ({ ...p, codeId: e.target.value }))} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>코드 값<span className={styles.required}> *</span></label>
              <input className={styles.formInput} placeholder="표시 값" value={addForm.codeValue}
                onChange={e => setAddForm(p => ({ ...p, codeValue: e.target.value }))} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>설명</label>
              <input className={styles.formInput} placeholder="코드 설명 (선택)" value={addForm.desc}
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
            <div className={styles.modalTitle}>코드 삭제</div>
            <p className={styles.confirmText}>선택한 <strong>{selectedKeys.size}</strong>개의 코드를 삭제하시겠습니까?</p>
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
