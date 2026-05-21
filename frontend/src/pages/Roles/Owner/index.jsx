import { useState } from 'react'
import styles from './Owner.module.css'

const INIT_OWNERS = [
  { roleId:'ROLE_FINANCE_MGR', roleName:'재무 관리자', roleType:'business', riskLevel:'high', primaryOwner:'권수완', primaryOwnerId:'swkwon', backupOwner:'신재호', backupOwnerId:'jhshin', ownedRoles:3, pendingCert:1, assignedAt:'2025-01-10' },
  { roleId:'ROLE_HR_VIEWER', roleName:'HR 조회자', roleType:'business', riskLevel:'low', primaryOwner:'신재호', primaryOwnerId:'jhshin', backupOwner:'이은숙', backupOwnerId:'eslee', ownedRoles:2, pendingCert:0, assignedAt:'2025-02-20' },
  { roleId:'ROLE_ERP_ADMIN', roleName:'ERP 관리자', roleType:'it', riskLevel:'critical', primaryOwner:'김병태', primaryOwnerId:'btkim', backupOwner:'전효준', backupOwnerId:'hjjeon', ownedRoles:4, pendingCert:2, assignedAt:'2024-11-01' },
  { roleId:'ROLE_ERP_USER', roleName:'ERP 일반 사용자', roleType:'app', riskLevel:'low', primaryOwner:'변병윤', primaryOwnerId:'jmbyun', backupOwner:'이재민', backupOwnerId:'jmlee', ownedRoles:2, pendingCert:0, assignedAt:'2025-03-15' },
  { roleId:'ROLE_DB_READER', roleName:'DB 읽기 전용', roleType:'it', riskLevel:'medium', primaryOwner:'김영수', primaryOwnerId:'ykim', backupOwner:'전효준', backupOwnerId:'hjjeon', ownedRoles:2, pendingCert:1, assignedAt:'2025-04-01' },
  { roleId:'ROLE_DB_ADMIN', roleName:'DB 관리자', roleType:'it', riskLevel:'critical', primaryOwner:'김병태', primaryOwnerId:'btkim', backupOwner:'김영수', backupOwnerId:'ykim', ownedRoles:4, pendingCert:0, assignedAt:'2024-08-15' },
  { roleId:'ROLE_MES_VIEWER', roleName:'MES 조회자', roleType:'app', riskLevel:'low', primaryOwner:'이은숙', primaryOwnerId:'eslee', backupOwner:'박나은', backupOwnerId:'npark', ownedRoles:1, pendingCert:0, assignedAt:'2025-06-01' },
  { roleId:'ROLE_PURCHASING', roleName:'구매 담당자', roleType:'business', riskLevel:'medium', primaryOwner:'권오영', primaryOwnerId:'oykwon', backupOwner:'신재호', backupOwnerId:'jhshin', ownedRoles:1, pendingCert:1, assignedAt:'2025-05-20' },
]

const PAGE_SIZE = 10
const INIT_FILTER = { roleName:'', ownerName:'', roleType:'전체' }
const INIT_CHANGE_FORM = { ownerType:'primary', newOwnerQuery:'', reason:'' }

function TypeTag({ type }) {
  if (type === 'business') return <span className={`${styles.tag} ${styles.tagBlue}`}>비즈니스</span>
  if (type === 'it') return <span className={`${styles.tag} ${styles.tagPurple}`}>IT</span>
  return <span className={`${styles.tag} ${styles.tagGreen}`}>앱</span>
}

function RiskTag({ level }) {
  const map = { low:styles.tagRiskLow, medium:styles.tagRiskMedium, high:styles.tagRiskHigh, critical:styles.tagRiskCritical }
  const label = { low:'Low', medium:'Medium', high:'High', critical:'Critical' }
  return <span className={`${styles.tag} ${map[level] || styles.tagGray}`}>{label[level] || level}</span>
}

function OwnerCell({ name }) {
  return (
    <div className={styles.ownerCell}>
      <div className={styles.ownerAvatar}>{name[0]}</div>
      <div className={styles.ownerName}>{name}</div>
    </div>
  )
}

export default function RoleOwner() {
  const [data, setData] = useState(INIT_OWNERS)
  const [searchForm, setSearchForm] = useState(INIT_FILTER)
  const [applied, setApplied] = useState(INIT_FILTER)
  const [page, setPage] = useState(1)
  const [changeTarget, setChangeTarget] = useState(null)
  const [changeForm, setChangeForm] = useState(INIT_CHANGE_FORM)

  function handleSearch() { setApplied({ ...searchForm }); setPage(1) }
  function handleReset() { setSearchForm(INIT_FILTER); setApplied(INIT_FILTER); setPage(1) }

  const filtered = data.filter(row => {
    if (applied.roleName && !row.roleName.includes(applied.roleName)) return false
    if (applied.ownerName && !row.primaryOwner.includes(applied.ownerName) && !row.backupOwner.includes(applied.ownerName)) return false
    if (applied.roleType !== '전체') {
      const map = { '비즈니스':'business', 'IT':'it', '앱':'app' }
      if (row.roleType !== map[applied.roleType]) return false
    }
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function openChange(row) {
    setChangeTarget(row)
    setChangeForm(INIT_CHANGE_FORM)
  }

  function handleChangeConfirm() {
    if (!changeForm.newOwnerQuery.trim()) { alert('새 소유자를 입력해주세요.'); return }
    if (!changeForm.reason.trim()) { alert('변경 사유를 입력해주세요.'); return }

    setData(prev => prev.map(row => {
      if (row.roleId !== changeTarget.roleId) return row
      if (changeForm.ownerType === 'primary') {
        return { ...row, primaryOwner: changeForm.newOwnerQuery }
      } else {
        return { ...row, backupOwner: changeForm.newOwnerQuery }
      }
    }))
    setChangeTarget(null)
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>역할 관리 <b>›</b> 역할 소유자 관리</div>
            <div className={styles.cardTitle}>역할 소유자 관리</div>
          </div>
        </div>

        <div className={styles.cardBody}>

          {/* 검색 */}
          <div className={styles.searchWrap}>
            <span className={styles.sLabel}>역할명</span>
            <input className={styles.sInput} placeholder="역할명 입력" value={searchForm.roleName}
              onChange={e => setSearchForm(f => ({ ...f, roleName: e.target.value }))} style={{ width: 140 }} />

            <span className={styles.sLabel}>소유자 이름</span>
            <input className={styles.sInput} placeholder="소유자명 입력" value={searchForm.ownerName}
              onChange={e => setSearchForm(f => ({ ...f, ownerName: e.target.value }))} style={{ width: 120 }} />

            <span className={styles.sLabel}>역할 유형</span>
            <select className={styles.sInput} value={searchForm.roleType}
              onChange={e => setSearchForm(f => ({ ...f, roleType: e.target.value }))} style={{ width: 90 }}>
              {['전체','비즈니스','IT','앱'].map(s => <option key={s}>{s}</option>)}
            </select>

            <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSearch}>
              <i className="fa-solid fa-magnifying-glass" /> 검색
            </button>
            <button className={`${styles.btn} ${styles.btnOutline}`} onClick={handleReset}>초기화</button>
          </div>

          <div className={styles.resultInfo}>총 <strong>{filtered.length}</strong>건</div>

          <div className={styles.tblWrap}>
            <table className={styles.tbl}>
              <thead>
                <tr>
                  <th>역할명</th>
                  <th>역할 유형</th>
                  <th>위험 등급</th>
                  <th>주 소유자</th>
                  <th>백업 소유자</th>
                  <th>담당 역할 수</th>
                  <th>인증 대기</th>
                  <th>지정일</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={9} className={styles.empty}>검색 결과가 없습니다.</td></tr>
                ) : rows.map(row => (
                  <tr key={row.roleId}>
                    <td style={{ fontWeight: 500 }}>{row.roleName}</td>
                    <td><TypeTag type={row.roleType} /></td>
                    <td><RiskTag level={row.riskLevel} /></td>
                    <td><OwnerCell name={row.primaryOwner} /></td>
                    <td><OwnerCell name={row.backupOwner} /></td>
                    <td style={{ textAlign: 'center' }}>{row.ownedRoles}</td>
                    <td style={{ textAlign: 'center' }}>
                      {row.pendingCert > 0
                        ? <span className={styles.certBadge}>{row.pendingCert}</span>
                        : <span style={{ fontSize: 11, color: '#b0b0b0' }}>-</span>}
                    </td>
                    <td style={{ fontSize: 11, color: '#b0b0b0' }}>{row.assignedAt}</td>
                    <td>
                      <button className={styles.actBtn} onClick={() => openChange(row)}>변경</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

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

      {/* 소유자 변경 모달 */}
      {changeTarget && (
        <div className={styles.modalOverlay} onClick={() => setChangeTarget(null)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>소유자 변경</div>

            <div className={styles.formRow}>
              <label className={styles.formLabel} style={{ paddingTop: 6 }}>변경 대상 역할</label>
              <div className={styles.formReadonly}>{changeTarget.roleName}</div>
            </div>

            <div className={styles.formRow}>
              <label className={styles.formLabel} style={{ paddingTop: 6 }}>변경 유형</label>
              <div className={styles.radioGroup}>
                <label className={styles.radioLabel}>
                  <input type="radio" name="ownerType" value="primary"
                    checked={changeForm.ownerType === 'primary'}
                    onChange={() => setChangeForm(f => ({ ...f, ownerType: 'primary' }))} />
                  주 소유자 변경
                </label>
                <label className={styles.radioLabel}>
                  <input type="radio" name="ownerType" value="backup"
                    checked={changeForm.ownerType === 'backup'}
                    onChange={() => setChangeForm(f => ({ ...f, ownerType: 'backup' }))} />
                  백업 소유자 변경
                </label>
              </div>
            </div>

            <div className={styles.formRow}>
              <label className={styles.formLabel} style={{ paddingTop: 6 }}>
                새 소유자<span className={styles.required}> *</span>
              </label>
              <input className={styles.formInput} placeholder="이름 또는 ID 입력"
                value={changeForm.newOwnerQuery}
                onChange={e => setChangeForm(f => ({ ...f, newOwnerQuery: e.target.value }))} />
            </div>

            <div className={styles.formRow}>
              <label className={styles.formLabel}>
                변경 사유<span className={styles.required}> *</span>
              </label>
              <textarea className={styles.formTextarea} placeholder="변경 사유를 입력하세요 (필수)"
                value={changeForm.reason}
                onChange={e => setChangeForm(f => ({ ...f, reason: e.target.value }))} />
            </div>

            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setChangeTarget(null)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleChangeConfirm}>확인</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
