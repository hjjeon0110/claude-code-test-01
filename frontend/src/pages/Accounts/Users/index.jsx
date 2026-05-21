import { useState } from 'react'
import styles from './Users.module.css'

const USERS = [
  { id:'jmbyun', name:'변병윤', email:'jmbyun@example.com', dept:'개발팀', title:'선임', type:'임직원', status:'active', locked:false, lastLogin:'2026-05-20 14:30', updatedAt:'2026-05-20 14:30', createdAt:'2025-01-15' },
  { id:'ykim', name:'김영수', email:'ykim@example.com', dept:'인프라팀', title:'책임', type:'임직원', status:'active', locked:false, lastLogin:'2026-05-21 09:00', updatedAt:'2026-05-21 08:45', createdAt:'2024-03-20' },
  { id:'csim', name:'심창수', email:'csim@example.com', dept:'영업팀', title:'과장', type:'임직원', status:'inactive', locked:true, lastLogin:'2025-12-01 11:00', updatedAt:'2026-05-21 08:30', createdAt:'2023-07-10' },
  { id:'npark', name:'박나은', email:'npark@example.com', dept:'마케팅팀', title:'대리', type:'임직원', status:'active', locked:false, lastLogin:'2026-05-21 08:15', updatedAt:'2026-05-21 08:20', createdAt:'2026-05-21' },
  { id:'jmlee', name:'이재민', email:'jmlee@example.com', dept:'개발팀', title:'주임', type:'임직원', status:'active', locked:false, lastLogin:'2026-05-20 17:00', updatedAt:'2026-05-20 17:55', createdAt:'2024-08-01' },
  { id:'hjjeon', name:'전효준', email:'hjjeon@example.com', dept:'개발팀', title:'선임', type:'임직원', status:'active', locked:false, lastLogin:'2026-05-20 16:00', updatedAt:'2026-05-20 16:30', createdAt:'2024-06-15' },
  { id:'swkwon', name:'권수완', email:'swkwon@example.com', dept:'재무팀', title:'부장', type:'임직원', status:'active', locked:false, lastLogin:'2026-05-20 13:00', updatedAt:'2026-05-20 14:22', createdAt:'2022-11-01' },
  { id:'mkjang', name:'장민기', email:'mkjang@example.com', dept:'인프라팀', title:'책임', type:'임직원', status:'inactive', locked:false, lastLogin:'2026-02-15 10:00', updatedAt:'2026-05-20 11:05', createdAt:'2023-03-05' },
  { id:'oykwon', name:'권오영', email:'oykwon@example.com', dept:'영업팀', title:'대리', type:'임직원', status:'active', locked:false, lastLogin:'2026-05-20 10:00', updatedAt:'2026-05-20 10:18', createdAt:'2025-05-20' },
  { id:'jhshin', name:'신재호', email:'jhshin@example.com', dept:'경영지원팀', title:'이사', type:'임직원', status:'active', locked:false, lastLogin:'2026-05-19 14:00', updatedAt:'2026-05-19 15:40', createdAt:'2021-02-01' },
  { id:'eslee', name:'이은숙', email:'eslee@example.com', dept:'마케팅팀', title:'과장', type:'임직원', status:'active', locked:false, lastLogin:'2026-05-19 13:00', updatedAt:'2026-05-19 14:12', createdAt:'2023-09-10' },
  { id:'btkim', name:'김병태', email:'btkim@example.com', dept:'개발팀', title:'수석', type:'임직원', status:'active', locked:false, lastLogin:'2026-05-18 16:00', updatedAt:'2026-05-18 16:45', createdAt:'2020-05-01' },
  { id:'yjchoi', name:'최유진', email:'yjchoi@example.com', dept:'재무팀', title:'주임', type:'임직원', status:'active', locked:false, lastLogin:'2026-05-18 11:00', updatedAt:'2026-05-18 11:30', createdAt:'2026-05-18' },
  { id:'ext_vendor01', name:'홍길동', email:'vendor01@vendor.com', dept:'IT벤더', title:'엔지니어', type:'외부인력', status:'active', locked:false, lastLogin:'2026-05-17 09:00', updatedAt:'2026-05-17 09:30', createdAt:'2026-03-01' },
  { id:'sys_batch', name:'배치시스템', email:'', dept:'', title:'', type:'시스템', status:'active', locked:false, lastLogin:'2026-05-21 03:00', updatedAt:'2026-05-21 03:00', createdAt:'2023-01-01' },
]

const PAGE_SIZE = 10

const INIT_FORM = { userId:'', userName:'', dept:'', status:'전체', type:'전체', dateFrom:'', dateTo:'' }
const INIT_ADD = { id:'', name:'', email:'', dept:'', title:'', type:'임직원', password:'' }

function StatusTag({ status, locked }) {
  if (locked) return <span className={`${styles.tag} ${styles.tagOrange}`}><span className={styles.dot}/>잠금</span>
  if (status === 'active') return <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>활성</span>
  return <span className={`${styles.tag} ${styles.tagRed}`}><span className={styles.dot}/>비활성</span>
}

function TypeTag({ type }) {
  if (type === '임직원') return <span className={`${styles.tag} ${styles.tagBlue}`}>{type}</span>
  if (type === '외부인력') return <span className={`${styles.tag} ${styles.tagOrange}`}>{type}</span>
  return <span className={`${styles.tag} ${styles.tagGray}`}>{type}</span>
}

export default function Users() {
  const [data, setData] = useState(USERS)
  const [searchForm, setSearchForm] = useState(INIT_FORM)
  const [appliedFilter, setAppliedFilter] = useState(INIT_FORM)
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [selectedUser, setSelectedUser] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [addForm, setAddForm] = useState(INIT_ADD)
  const [page, setPage] = useState(1)

  function handleSearch() {
    setAppliedFilter({ ...searchForm })
    setPage(1)
  }

  function handleReset() {
    setSearchForm(INIT_FORM)
    setAppliedFilter(INIT_FORM)
    setPage(1)
  }

  const filtered = data.filter(u => {
    if (appliedFilter.userId && !u.id.includes(appliedFilter.userId)) return false
    if (appliedFilter.userName && !u.name.includes(appliedFilter.userName)) return false
    if (appliedFilter.dept && !u.dept.includes(appliedFilter.dept)) return false
    if (appliedFilter.status !== '전체') {
      if (appliedFilter.status === '활성' && (u.status !== 'active' || u.locked)) return false
      if (appliedFilter.status === '비활성' && u.status !== 'inactive') return false
      if (appliedFilter.status === '잠금' && !u.locked) return false
    }
    if (appliedFilter.type !== '전체' && u.type !== appliedFilter.type) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function toggleAll() {
    const pageIds = new Set(rows.map(r => r.id))
    const allChecked = rows.every(r => selectedIds.has(r.id))
    if (allChecked) {
      setSelectedIds(prev => { const next = new Set(prev); pageIds.forEach(id => next.delete(id)); return next })
    } else {
      setSelectedIds(prev => { const next = new Set(prev); pageIds.forEach(id => next.add(id)); return next })
    }
  }

  function toggleRow(id) {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }

  function handleAddConfirm() {
    if (!addForm.id || !addForm.name || !addForm.email || !addForm.password) {
      alert('필수 항목을 모두 입력해주세요.')
      return
    }
    const newUser = {
      id: addForm.id, name: addForm.name, email: addForm.email,
      dept: addForm.dept, title: addForm.title, type: addForm.type,
      status: 'active', locked: false, lastLogin: '-',
      updatedAt: '2026-05-21', createdAt: '2026-05-21'
    }
    setData(prev => [newUser, ...prev])
    setAddForm(INIT_ADD)
    setShowAddModal(false)
  }

  function handleDeleteConfirm() {
    setData(prev => prev.filter(u => !selectedIds.has(u.id)))
    if (selectedUser && selectedIds.has(selectedUser.id)) setSelectedUser(null)
    setSelectedIds(new Set())
    setShowDeleteConfirm(false)
  }

  const allPageChecked = rows.length > 0 && rows.every(r => selectedIds.has(r.id))

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>

        {/* 헤더 */}
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>계정 관리 <b>›</b> 전체 사용자 관리</div>
            <div className={styles.cardTitle}>전체 사용자 관리</div>
          </div>
        </div>

        <div className={styles.cardBody}>

          {/* 검색 */}
          <div className={styles.searchWrap}>
            <span className={styles.sLabel}>사용자 ID</span>
            <input className={styles.sInput} placeholder="ID 입력" value={searchForm.userId}
              onChange={e => setSearchForm(f => ({ ...f, userId: e.target.value }))} style={{ width: 110 }} />

            <span className={styles.sLabel}>사용자명</span>
            <input className={styles.sInput} placeholder="이름 입력" value={searchForm.userName}
              onChange={e => setSearchForm(f => ({ ...f, userName: e.target.value }))} style={{ width: 100 }} />

            <span className={styles.sLabel}>부서명</span>
            <input className={styles.sInput} placeholder="부서 입력" value={searchForm.dept}
              onChange={e => setSearchForm(f => ({ ...f, dept: e.target.value }))} style={{ width: 100 }} />

            <span className={styles.sLabel}>상태</span>
            <select className={styles.sInput} value={searchForm.status}
              onChange={e => setSearchForm(f => ({ ...f, status: e.target.value }))} style={{ width: 80 }}>
              {['전체','활성','비활성','잠금'].map(s => <option key={s}>{s}</option>)}
            </select>

            <span className={styles.sLabel}>사용자 타입</span>
            <select className={styles.sInput} value={searchForm.type}
              onChange={e => setSearchForm(f => ({ ...f, type: e.target.value }))} style={{ width: 90 }}>
              {['전체','임직원','외부인력','시스템'].map(s => <option key={s}>{s}</option>)}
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
                <i className="fa-solid fa-plus" /> 사용자 추가
              </button>
              <button className={`${styles.btn} ${styles.btnOutline}`}>
                <i className="fa-solid fa-file-arrow-down" /> 엑셀 업로드
              </button>
              <button className={`${styles.btn} ${styles.btnOutline}`}>
                <i className="fa-solid fa-file-arrow-up" /> 엑셀 다운로드
              </button>
              <button
                className={`${styles.btn} ${styles.btnDanger}`}
                onClick={() => selectedIds.size > 0 && setShowDeleteConfirm(true)}
                disabled={selectedIds.size === 0}
              >
                선택 삭제
              </button>
            </div>
          </div>

          {/* 메인 영역 */}
          <div className={styles.mainArea}>
            <div className={styles.tableArea}>
              <div className={styles.tblWrap}>
                <table className={styles.tbl}>
                  <thead>
                    <tr>
                      <th style={{ width: 36 }}>
                        <input type="checkbox" checked={allPageChecked} onChange={toggleAll} />
                      </th>
                      <th>사용자 ID</th>
                      <th>사용자명</th>
                      <th>부서명</th>
                      <th>직책</th>
                      <th>사용자 타입</th>
                      <th>상태</th>
                      <th>마지막 접속</th>
                      <th>변경일시</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 ? (
                      <tr><td colSpan={10} className={styles.empty}>검색 결과가 없습니다.</td></tr>
                    ) : rows.map(u => (
                      <tr
                        key={u.id}
                        className={selectedUser?.id === u.id ? styles.selected : ''}
                        onClick={() => setSelectedUser(prev => prev?.id === u.id ? null : u)}
                      >
                        <td onClick={e => e.stopPropagation()}>
                          <input type="checkbox" checked={selectedIds.has(u.id)}
                            onChange={() => toggleRow(u.id)} />
                        </td>
                        <td className={styles.userId}>{u.id}</td>
                        <td>{u.name}</td>
                        <td>{u.dept || '-'}</td>
                        <td>{u.title || '-'}</td>
                        <td><TypeTag type={u.type} /></td>
                        <td><StatusTag status={u.status} locked={u.locked} /></td>
                        <td style={{ fontSize: 11, color: '#b0b0b0' }}>{u.lastLogin}</td>
                        <td style={{ fontSize: 11, color: '#b0b0b0' }}>{u.updatedAt}</td>
                        <td onClick={e => e.stopPropagation()}>
                          <button className={styles.actBtn} onClick={() => setSelectedUser(u)}>수정</button>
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

            {/* 상세 드로어 */}
            {selectedUser && (
              <div className={styles.drawer}>
                <div className={styles.drawerHead}>
                  <span className={styles.drawerTitle}>사용자 상세</span>
                  <button className={styles.drawerClose} onClick={() => setSelectedUser(null)}>
                    <i className="fa-solid fa-xmark" />
                  </button>
                </div>
                <div className={styles.drawerBody}>
                  <div className={styles.drawerAvatar}>
                    <div className={styles.avatarCircle}>
                      {selectedUser.name.charAt(0)}
                    </div>
                    <div className={styles.avatarName}>{selectedUser.name}</div>
                    <div className={styles.avatarId}>{selectedUser.id}</div>
                  </div>

                  <div className={styles.drawerSection}>
                    <div className={styles.drawerSectionTitle}>기본 정보</div>
                    <div className={styles.drawerRow}><span className={styles.drawerKey}>사용자 ID</span><span className={styles.drawerVal}>{selectedUser.id}</span></div>
                    <div className={styles.drawerRow}><span className={styles.drawerKey}>사용자명</span><span className={styles.drawerVal}>{selectedUser.name}</span></div>
                    <div className={styles.drawerRow}><span className={styles.drawerKey}>이메일</span><span className={styles.drawerVal}>{selectedUser.email || '-'}</span></div>
                    <div className={styles.drawerRow}><span className={styles.drawerKey}>부서</span><span className={styles.drawerVal}>{selectedUser.dept || '-'}</span></div>
                    <div className={styles.drawerRow}><span className={styles.drawerKey}>직책</span><span className={styles.drawerVal}>{selectedUser.title || '-'}</span></div>
                    <div className={styles.drawerRow}><span className={styles.drawerKey}>사용자 타입</span><span className={styles.drawerVal}><TypeTag type={selectedUser.type} /></span></div>
                  </div>

                  <div className={styles.drawerSection}>
                    <div className={styles.drawerSectionTitle}>계정 상태</div>
                    <div className={styles.drawerRow}><span className={styles.drawerKey}>상태</span><span className={styles.drawerVal}><StatusTag status={selectedUser.status} locked={selectedUser.locked} /></span></div>
                    <div className={styles.drawerRow}><span className={styles.drawerKey}>계정 잠금</span><span className={styles.drawerVal}>{selectedUser.locked ? '잠금' : '미잠금'}</span></div>
                    <div className={styles.drawerRow}><span className={styles.drawerKey}>마지막 접속</span><span className={styles.drawerVal}>{selectedUser.lastLogin}</span></div>
                  </div>

                  <div className={styles.drawerSection}>
                    <div className={styles.drawerSectionTitle}>이력</div>
                    <div className={styles.drawerRow}><span className={styles.drawerKey}>생성일</span><span className={styles.drawerVal}>{selectedUser.createdAt}</span></div>
                    <div className={styles.drawerRow}><span className={styles.drawerKey}>최종 수정일</span><span className={styles.drawerVal}>{selectedUser.updatedAt}</span></div>
                  </div>
                </div>
                <div className={styles.drawerFooter}>
                  <button className={`${styles.btn} ${styles.btnPrimary}`} style={{ flex: 1 }}
                    onClick={() => alert('수정 기능은 추후 구현 예정입니다.')}>
                    수정
                  </button>
                  {selectedUser.status === 'active' && !selectedUser.locked && (
                    <button className={`${styles.btn} ${styles.btnOutline}`} style={{ flex: 1 }}
                      onClick={() => alert('비활성화 기능은 추후 구현 예정입니다.')}>
                      비활성화
                    </button>
                  )}
                  {selectedUser.locked && (
                    <button className={`${styles.btn} ${styles.btnOutline}`} style={{ flex: 1 }}
                      onClick={() => alert('잠금 해제 기능은 추후 구현 예정입니다.')}>
                      잠금 해제
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 사용자 추가 모달 */}
      {showAddModal && (
        <div className={styles.modalOverlay} onClick={() => setShowAddModal(false)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>사용자 추가</div>
            {[
              { label:'사용자 ID', key:'id', required:true, type:'text', placeholder:'영문/숫자 조합' },
              { label:'사용자명', key:'name', required:true, type:'text', placeholder:'이름 입력' },
              { label:'이메일', key:'email', required:true, type:'email', placeholder:'example@domain.com' },
              { label:'부서명', key:'dept', required:false, type:'text', placeholder:'소속 부서' },
              { label:'직책', key:'title', required:false, type:'text', placeholder:'직책 입력' },
            ].map(f => (
              <div className={styles.formRow} key={f.key}>
                <label className={styles.formLabel}>
                  {f.label}{f.required && <span className={styles.required}> *</span>}
                </label>
                <input
                  className={styles.formInput}
                  type={f.type}
                  placeholder={f.placeholder}
                  value={addForm[f.key]}
                  onChange={e => setAddForm(p => ({ ...p, [f.key]: e.target.value }))}
                />
              </div>
            ))}
            <div className={styles.formRow}>
              <label className={styles.formLabel}>
                사용자 타입<span className={styles.required}> *</span>
              </label>
              <select className={styles.formSelect} value={addForm.type}
                onChange={e => setAddForm(p => ({ ...p, type: e.target.value }))}>
                {['임직원','외부인력','시스템'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>
                초기 비밀번호<span className={styles.required}> *</span>
              </label>
              <input
                className={styles.formInput}
                type="password"
                placeholder="초기 비밀번호 설정"
                value={addForm.password}
                onChange={e => setAddForm(p => ({ ...p, password: e.target.value }))}
              />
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
            <div className={styles.modalTitle}>사용자 삭제</div>
            <p className={styles.confirmText}>
              선택한 <strong>{selectedIds.size}</strong>명의 사용자를 삭제하시겠습니까?
            </p>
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
