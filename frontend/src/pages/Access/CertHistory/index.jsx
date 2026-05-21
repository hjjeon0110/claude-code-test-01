import { useState } from 'react'
import styles from './CertHistory.module.css'

const CERT_HISTORY_CAMPAIGNS = [
  { id:'CERT-2026-Q1', name:'Q1 2026 역할 인증', endDate:'2026-02-28', total:132, certified:120, revoked:8, exception:4 },
  { id:'CERT-2025-Q4', name:'Q4 2025 역할 인증', endDate:'2025-11-30', total:128, certified:118, revoked:7, exception:3 },
  { id:'CERT-2025-Q3', name:'Q3 2025 역할 인증', endDate:'2025-08-31', total:115, certified:108, revoked:5, exception:2 },
]

const CERT_HISTORY_ITEMS = {
  'CERT-2026-Q1': [
    { userId:'btkim', userName:'김병태', role:'ERP 관리자', result:'인증', processor:'김병태', processedAt:'2026-02-20' },
    { userId:'swkwon', userName:'권수완', role:'재무 관리자', result:'인증', processor:'권수완', processedAt:'2026-02-18' },
    { userId:'mkjang', userName:'장민기', role:'DB 관리자', result:'반려', processor:'김병태', processedAt:'2026-02-25' },
    { userId:'hjjeon', userName:'전효준', role:'ERP 관리자', result:'예외', processor:'관리자', processedAt:'2026-02-27' },
  ],
  'CERT-2025-Q4': [
    { userId:'btkim', userName:'김병태', role:'ERP 관리자', result:'인증', processor:'김병태', processedAt:'2025-11-20' },
    { userId:'swkwon', userName:'권수완', role:'재무 관리자', result:'인증', processor:'권수완', processedAt:'2025-11-18' },
    { userId:'csshim', userName:'심창수', role:'DB 관리자', result:'반려', processor:'김병태', processedAt:'2025-11-25' },
  ],
  'CERT-2025-Q3': [
    { userId:'btkim', userName:'김병태', role:'ERP 관리자', result:'인증', processor:'김병태', processedAt:'2025-08-20' },
    { userId:'hjjeon', userName:'전효준', role:'ERP 관리자', result:'인증', processor:'김병태', processedAt:'2025-08-22' },
    { userId:'npark', userName:'박나은', role:'HR 조회자', result:'인증', processor:'신재호', processedAt:'2025-08-19' },
  ],
}

function ResultTag({ result }) {
  if (result === '인증') return <span className={`${styles.tag} ${styles.tagGreen}`}><i className="fa-solid fa-circle-check" /> 인증</span>
  if (result === '반려') return <span className={`${styles.tag} ${styles.tagRed}`}><i className="fa-solid fa-circle-xmark" /> 반려</span>
  return <span className={`${styles.tag} ${styles.tagPurple}`}><i className="fa-solid fa-exclamation-circle" /> 예외</span>
}

export default function AccessCertHistory() {
  const [selectedId, setSelectedId] = useState('CERT-2026-Q1')

  const selectedCampaign = CERT_HISTORY_CAMPAIGNS.find(c => c.id === selectedId)
  const historyItems = selectedId ? (CERT_HISTORY_ITEMS[selectedId] || []) : []

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>접근 관리 <b>›</b> 인증 이력</div>
            <div className={styles.cardTitle}>인증 이력</div>
          </div>
        </div>

        <div className={styles.splitArea}>
          {/* 좌측: 캠페인 목록 */}
          <div className={styles.historyPanel}>
            <div className={styles.historyPanelHead}>완료된 캠페인</div>
            {CERT_HISTORY_CAMPAIGNS.map(c => (
              <div
                key={c.id}
                className={`${styles.historyItem} ${selectedId === c.id ? styles.selected : ''}`}
                onClick={() => setSelectedId(c.id)}
              >
                <div className={styles.historyItemName}>{c.name}</div>
                <div className={styles.historyItemMeta}>
                  <span>종료: {c.endDate}</span>
                  <span>총 {c.total}건</span>
                </div>
              </div>
            ))}
          </div>

          {/* 우측: 상세 */}
          <div className={styles.detailPanel}>
            {!selectedCampaign ? (
              <div className={styles.detailEmpty}>
                <i className="fa-solid fa-file-circle-check" />
                <span>캠페인을 선택하면 결과를 확인할 수 있습니다</span>
              </div>
            ) : (
              <>
                <div className={styles.detailHead}>
                  <div className={styles.detailTitle}>{selectedCampaign.name}</div>
                  <div className={styles.detailSub}>종료일: {selectedCampaign.endDate} · 총 {selectedCampaign.total}건</div>
                </div>

                {/* 통계 카드 */}
                <div className={styles.statsRow}>
                  <div className={styles.statCard}>
                    <div className={styles.statLabel}>인증</div>
                    <div className={`${styles.statValue} ${styles.statCert}`}>{selectedCampaign.certified}</div>
                  </div>
                  <div className={styles.statCard}>
                    <div className={styles.statLabel}>반려</div>
                    <div className={`${styles.statValue} ${styles.statRevoke}`}>{selectedCampaign.revoked}</div>
                  </div>
                  <div className={styles.statCard}>
                    <div className={styles.statLabel}>예외</div>
                    <div className={`${styles.statValue} ${styles.statExcept}`}>{selectedCampaign.exception}</div>
                  </div>
                </div>

                {/* 결과 테이블 */}
                <div className={styles.tableArea}>
                  <div className={styles.tblWrap}>
                    <table className={styles.tbl}>
                      <thead>
                        <tr>
                          <th>사용자</th>
                          <th>역할명</th>
                          <th>결과</th>
                          <th>처리자</th>
                          <th>처리일</th>
                        </tr>
                      </thead>
                      <tbody>
                        {historyItems.length === 0 ? (
                          <tr><td colSpan={5} className={styles.empty}>상세 데이터가 없습니다.</td></tr>
                        ) : historyItems.map((item, idx) => (
                          <tr key={idx}>
                            <td>
                              <div style={{ fontWeight:500 }}>{item.userName}</div>
                              <div style={{ fontSize:10, color:'#b0b0b0' }}>{item.userId}</div>
                            </td>
                            <td>{item.role}</td>
                            <td><ResultTag result={item.result} /></td>
                            <td style={{ fontSize:12, color:'#606080' }}>{item.processor}</td>
                            <td style={{ fontSize:11, color:'#b0b0b0' }}>{item.processedAt}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
