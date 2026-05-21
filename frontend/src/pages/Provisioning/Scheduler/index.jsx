import { useState } from 'react'
import styles from './Scheduler.module.css'

const PROV_SYSTEMS = [
  { id:'PROV-01', name:'ERP 시스템', type:'DBMS', desc:'ERP 계정 프로비저닝', status:'connected' },
  { id:'PROV-02', name:'HR 포털', type:'SCIM', desc:'HR 포털 계정 프로비저닝', status:'connected' },
  { id:'PROV-03', name:'MES 시스템', type:'DBMS', desc:'MES 계정 프로비저닝', status:'disconnected' },
]

const INIT_SCHEDULER = {
  'PROV-01': { isRunning:true, lastRun:'2026-05-21 04:30:22', nextRun:'2026-05-22 04:30:00', lastResult:'성공', lastCount:342, schedule:'매일', hour:'04', minute:'30', cron:'0 30 4 * * ?', noOverlap:true, timeout:30, target:'사용자' },
  'PROV-02': { isRunning:false, lastRun:'2026-05-20 05:00:11', nextRun:'2026-05-22 05:00:00', lastResult:'성공', lastCount:1247, schedule:'매일', hour:'05', minute:'00', cron:'0 0 5 * * ?', noOverlap:true, timeout:60, target:'전체' },
  'PROV-03': { isRunning:false, lastRun:'2026-05-18 06:00:00', nextRun:'-', lastResult:'실패', lastCount:0, schedule:'매일', hour:'06', minute:'00', cron:'0 0 6 * * ?', noOverlap:false, timeout:30, target:'사용자' },
}

export default function ProvScheduler() {
  const [selectedSys, setSelectedSys] = useState('PROV-01')
  const [schedulers, setSchedulers] = useState(INIT_SCHEDULER)

  const sys = PROV_SYSTEMS.find(s => s.id === selectedSys)
  const sc = schedulers[selectedSys]

  function setField(key, val) {
    setSchedulers(prev => ({ ...prev, [selectedSys]: { ...prev[selectedSys], [key]: val } }))
  }

  function handleStart() {
    setSchedulers(prev => ({ ...prev, [selectedSys]: { ...prev[selectedSys], isRunning:true } }))
    alert('스케줄러가 시작되었습니다.')
  }

  function handleStop() {
    setSchedulers(prev => ({ ...prev, [selectedSys]: { ...prev[selectedSys], isRunning:false } }))
    alert('스케줄러가 중지되었습니다.')
  }

  function handleSave() {
    alert('스케줄러 설정이 저장되었습니다.')
  }

  if (!sc) return <div className={styles.page}><div className={styles.contentCard} /></div>

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>프로비저닝 <b>›</b> 스케줄러</div>
            <div className={styles.cardTitle}>스케줄러</div>
          </div>
        </div>

        <div className={styles.sysPicker}>
          <span className={styles.sysPickerLabel}>대상 시스템 선택</span>
          {PROV_SYSTEMS.map(s => (
            <div key={s.id}
              className={`${styles.sysCard} ${selectedSys === s.id ? styles.sysCardSelected : ''}`}
              onClick={() => setSelectedSys(s.id)}
            >
              <span className={`${styles.statusDot} ${s.status === 'connected' ? styles.dotGreen : styles.dotGray}`} />
              {s.name}
              <span className={styles.sysTypeBadge}>{s.type}</span>
            </div>
          ))}
        </div>

        <div className={styles.cardBody}>
          {/* status card */}
          <div className={styles.statusCard}>
            <div className={styles.statusCardTop}>
              <div>
                <div className={styles.statusName}>{sys?.name} — 프로비저닝 스케줄러</div>
                <div className={styles.statusBadgeRow}>
                  {sc.isRunning
                    ? <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>실행 중</span>
                    : <span className={`${styles.tag} ${styles.tagGray}`}><span className={styles.dot}/>중지됨</span>
                  }
                  {sc.lastResult === '실패' && <span className={`${styles.tag} ${styles.tagRed}`}>마지막 실패</span>}
                </div>
              </div>
              <div>
                {sc.isRunning
                  ? <button className={`${styles.btn} ${styles.btnRed}`} onClick={handleStop}><i className="fa-solid fa-stop" /> 중지</button>
                  : <button className={`${styles.btn} ${styles.btnGreen}`} onClick={handleStart}><i className="fa-solid fa-play" /> 시작</button>
                }
              </div>
            </div>
            <div className={styles.statusMeta}>
              <div className={styles.statusMetaItem}>
                <span className={styles.statusMetaLabel}>마지막 실행</span>
                <span className={styles.statusMetaValue}>{sc.lastRun}</span>
              </div>
              <div className={styles.statusMetaItem}>
                <span className={styles.statusMetaLabel}>다음 실행</span>
                <span className={styles.statusMetaValue}>{sc.nextRun}</span>
              </div>
              <div className={styles.statusMetaItem}>
                <span className={styles.statusMetaLabel}>마지막 결과</span>
                <span className={styles.statusMetaValue}>
                  {sc.lastResult === '성공'
                    ? <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>성공 ({sc.lastCount.toLocaleString()}건 처리)</span>
                    : <span className={`${styles.tag} ${styles.tagRed}`}><span className={styles.dot}/>실패</span>
                  }
                </span>
              </div>
              <div className={styles.statusMetaItem}>
                <span className={styles.statusMetaLabel}>프로비저닝 수행 대상</span>
                <span className={styles.statusMetaValue}>
                  <select className={styles.targetSelect} value={sc.target} onChange={e => setField('target', e.target.value)}>
                    <option>사용자</option>
                    <option>전체</option>
                    <option>조직·부서</option>
                  </select>
                </span>
              </div>
            </div>
          </div>

          {/* settings form */}
          <div className={styles.formSection}>
            <div className={styles.formSectionTitle}>
              <i className="fa-solid fa-clock" /> 스케줄러 설정
            </div>
            <div className={styles.formGrid}>
              <div className={styles.formRow}>
                <span className={styles.formLabel}>실행 주기</span>
                <select className={styles.formSelect} value={sc.schedule} onChange={e => setField('schedule', e.target.value)}>
                  {['매시간','매일','매주','Cron 직접 입력'].map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div className={styles.formRow}>
                <span className={styles.formLabel}>실행 시간</span>
                <div className={styles.timeGroup}>
                  <input className={styles.timeInput} type="text" maxLength={2} value={sc.hour} onChange={e => setField('hour', e.target.value)} placeholder="HH" />
                  <span className={styles.timeSep}>:</span>
                  <input className={styles.timeInput} type="text" maxLength={2} value={sc.minute} onChange={e => setField('minute', e.target.value)} placeholder="MM" />
                </div>
              </div>
              {sc.schedule === 'Cron 직접 입력' && (
                <div className={styles.formRow} style={{ gridColumn:'1/-1' }}>
                  <span className={styles.formLabel}>Cron 표현식</span>
                  <input className={styles.formInput} value={sc.cron} onChange={e => setField('cron', e.target.value)} placeholder="0 0 4 * * ?" />
                </div>
              )}
              <div className={styles.formRow}>
                <span className={styles.formLabel}>동시 실행 방지</span>
                <label className={styles.toggle}>
                  <input type="checkbox" checked={sc.noOverlap} onChange={e => setField('noOverlap', e.target.checked)} />
                  <span className={styles.toggleSlider} />
                </label>
              </div>
              <div className={styles.formRow}>
                <span className={styles.formLabel}>실행 타임아웃 (분)</span>
                <input className={styles.formInput} type="number" value={sc.timeout} onChange={e => setField('timeout', Number(e.target.value))} style={{ maxWidth:100 }} />
              </div>
            </div>
            <div className={styles.actionRow}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSave}>
                <i className="fa-solid fa-floppy-disk" /> 수정
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
