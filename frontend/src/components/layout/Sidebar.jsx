import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import styles from './Sidebar.module.css'

const MENU_SECTIONS = [
  {
    sectionLabel: '메인',
    items: [
      {
        id: 'dashboard',
        label: '대시보드',
        icon: 'fa-gauge-high',
        path: '/',
      },
    ],
  },
  {
    sectionLabel: '계정 · 권한',
    items: [
      {
        id: 'accounts',
        label: '계정 관리',
        icon: 'fa-users',
        path: '/accounts',
        children: [
          { label: '전체 사용자 관리', path: '/accounts/users' },
          { label: '조직별 사용자 조회', path: '/accounts/users/org' },
          { label: '조직/부서 관리', path: '/accounts/org' },
          { label: '시스템 코드 관리', path: '/accounts/codes' },
          { label: '계정 ID 정책', path: '/accounts/policy/id' },
          { label: '비밀번호 정책', path: '/accounts/policy/pw' },
        ],
      },
      {
        id: 'roles',
        label: '역할 관리',
        icon: 'fa-shield-halved',
        path: '/roles',
        children: [
          { label: '역할 목록', path: '/roles/list' },
          { label: '역할 계층 구조', path: '/roles/hierarchy' },
          { label: '역할-사용자 할당', path: '/roles/assign' },
          { label: '역할 소유자 관리', path: '/roles/owner' },
        ],
      },
      {
        id: 'access',
        label: '접근 관리',
        icon: 'fa-lock',
        path: '/access',
        children: [
          { label: '요청 신청', path: '/access/request' },
          { label: '요청 승인함', path: '/access/approval' },
          { label: '요청 현황 조회', path: '/access/status' },
          { label: '인증 캠페인 관리', path: '/access/cert' },
          { label: '검토 작업함', path: '/access/review' },
          { label: '인증 이력', path: '/access/cert-history' },
          { label: '승인 워크플로우 설정', path: '/access/workflow' },
        ],
      },
      {
        id: 'lifecycle',
        label: '계정 라이프사이클',
        icon: 'fa-arrows-rotate',
        path: '/lifecycle',
        children: [
          { label: '고아 계정 관리', path: '/lifecycle/orphan' },
          { label: '휴면 계정 관리', path: '/lifecycle/dormant' },
          { label: '계정 만료 관리', path: '/lifecycle/expiry' },
          { label: '인사 이벤트 처리 이력', path: '/lifecycle/hr-events' },
        ],
      },
    ],
  },
  {
    sectionLabel: '동기화 · 프로비저닝',
    items: [
      {
        id: 'hr-sync',
        label: 'HR 동기화',
        icon: 'fa-rotate',
        path: '/hr-sync',
        children: [
          { label: '연결 설정', path: '/hr-sync/connection' },
          { label: 'DBMS 방식 (소스)', path: '/hr-sync/source/dbms', groupLabel: '소스 속성 설정' },
          { label: 'MS-AD 방식 (소스)', path: '/hr-sync/source/msad' },
          { label: 'SCIM 방식 (소스)', path: '/hr-sync/source/scim' },
          { label: 'DBMS 방식 (매핑)', path: '/hr-sync/mapping/dbms', groupLabel: '속성 매핑' },
          { label: 'SCIM 방식 (매핑)', path: '/hr-sync/mapping/scim' },
          { label: '스케줄러', path: '/hr-sync/scheduler' },
          { label: '배치 스케줄러', path: '/hr-sync/batch' },
          { label: '전일 데이터-사용자', path: '/hr-sync/prev-users' },
          { label: '전일 데이터-조직', path: '/hr-sync/prev-org' },
        ],
      },
      {
        id: 'provisioning',
        label: '프로비저닝',
        icon: 'fa-gears',
        path: '/provisioning',
        children: [
          { label: '연결 설정', path: '/provisioning/connection' },
          { label: 'DBMS 방식 (동기화)', path: '/provisioning/sync/dbms', groupLabel: '동기화 속성 설정' },
          { label: 'SCIM 방식 (동기화)', path: '/provisioning/sync/scim' },
          { label: 'DBMS 방식 (매핑)', path: '/provisioning/mapping/dbms', groupLabel: '속성 매핑' },
          { label: 'SCIM 방식 (매핑)', path: '/provisioning/mapping/scim' },
          { label: '스케줄러', path: '/provisioning/scheduler' },
          { label: '배치 스케줄러', path: '/provisioning/batch' },
        ],
      },
    ],
  },
  {
    sectionLabel: '운영 · 관리',
    items: [
      {
        id: 'audit',
        label: '감사 / 이력',
        icon: 'fa-clipboard-list',
        path: '/audit',
        children: [
          { label: '관리자 감사 로그', path: '/audit/admin' },
          { label: '사용자 변경 이력', path: '/audit/user-changes' },
          { label: '동기화 이력', path: '/audit/sync' },
        ],
      },
      {
        id: 'monitoring',
        label: '모니터링',
        icon: 'fa-chart-line',
        path: '/monitoring',
        children: [
          { label: '스케줄러 모니터링', path: '/monitoring/scheduler' },
        ],
      },
      {
        id: 'system',
        label: '시스템 관리',
        icon: 'fa-sliders',
        path: '/system',
        children: [
          { label: '관리자 계정 관리', path: '/system/admins', groupLabel: '계정 · 보안' },
          { label: 'IP 접근 관리', path: '/system/ip' },
          { label: 'SCIM OAuth2 설정', path: '/system/scim-oauth' },
          { label: 'API 토큰 관리', path: '/system/api-token' },
          { label: '계정 속성 관리', path: '/system/attributes', groupLabel: '속성 · 컨버터' },
          { label: '컨버터 관리', path: '/system/converter' },
          { label: '스케줄러 업무 관리', path: '/system/scheduler', groupLabel: '스케줄러 · 기타' },
          { label: '시스템 데이터 조회', path: '/system/data' },
          { label: '외부 사이트 관리', path: '/system/external' },
        ],
      },
    ],
  },
]

export default function Sidebar({ collapsed, onToggle }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [openMenus, setOpenMenus] = useState(new Set())
  const [searchQuery, setSearchQuery] = useState('')

  const currentPath = location.pathname

  function toggleMenu(id) {
    setOpenMenus(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  function isActive(path) {
    if (path === '/') return currentPath === '/'
    return currentPath === path || currentPath.startsWith(path + '/')
  }

  function isParentActive(item) {
    if (!item.children) return false
    return item.children.some(child => currentPath === child.path)
  }

  function handleNavClick(path) {
    navigate(path)
  }

  const filteredSections = searchQuery.trim()
    ? MENU_SECTIONS.map(section => ({
        ...section,
        items: section.items
          .map(item => {
            const matchTop = item.label.includes(searchQuery)
            const matchedChildren = item.children
              ? item.children.filter(c => c.label.includes(searchQuery))
              : []
            if (matchTop || matchedChildren.length > 0) {
              return { ...item, children: matchedChildren.length > 0 ? matchedChildren : item.children }
            }
            return null
          })
          .filter(Boolean),
      })).filter(s => s.items.length > 0)
    : MENU_SECTIONS

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      {/* 로고 영역 */}
      <div className={styles.logoArea}>
        {!collapsed && <div className={styles.logoIcon}><span>W</span></div>}
        {!collapsed && (
          <div className={styles.logoText}>
            <div className={styles.logoTitle}>Wiseaccess IM</div>
            <div className={styles.logoSubtitle}>Identity Management</div>
          </div>
        )}
        <button
          className={styles.collapseBtn}
          onClick={onToggle}
          title={collapsed ? '메뉴 펼치기' : '메뉴 접기'}
        >
          <i className={`fa-solid ${collapsed ? 'fa-chevron-right' : 'fa-chevron-left'}`} />
        </button>
      </div>

      {/* 메뉴 검색 */}
      {!collapsed && (
        <div className={styles.searchWrap}>
          <i className="fa-solid fa-magnifying-glass" />
          <input
            type="text"
            placeholder="메뉴 검색..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />
        </div>
      )}

      {/* 메뉴 목록 */}
      <nav className={styles.nav}>
        {filteredSections.map(section => (
          <div key={section.sectionLabel} className={styles.section}>
            {!collapsed && (
              <div className={styles.sectionLabel}>{section.sectionLabel}</div>
            )}
            {section.items.map(item => {
              const isOpen = openMenus.has(item.id)
              const parentActive = isParentActive(item)
              const selfActive = isActive(item.path) && !item.children

              return (
                <div key={item.id}>
                  <div
                    className={`${styles.navItem} ${isOpen ? styles.open : ''} ${(selfActive || parentActive) ? styles.active : ''}`}
                    onClick={() => {
                      if (item.children) {
                        toggleMenu(item.id)
                      } else {
                        handleNavClick(item.path)
                      }
                    }}
                    title={collapsed ? item.label : undefined}
                  >
                    <span className={`${styles.navIcon} ${isOpen ? styles.iconOpen : ''} ${(selfActive || parentActive) ? styles.iconActive : ''}`}>
                      <i className={`fa-solid ${item.icon}`} />
                    </span>
                    {!collapsed && (
                      <>
                        <span className={styles.navLabel}>{item.label}</span>
                        {item.children && (
                          <i className={`fa-solid fa-chevron-down ${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`} />
                        )}
                      </>
                    )}
                  </div>

                  {/* 서브메뉴 */}
                  {!collapsed && item.children && isOpen && (
                    <div className={styles.subMenu}>
                      {item.children.map((child, idx) => (
                        <div key={child.path}>
                          {child.groupLabel && (
                            <div className={styles.subGroupLabel}>{child.groupLabel}</div>
                          )}
                          <div
                            className={`${styles.subItem} ${currentPath === child.path ? styles.subActive : ''}`}
                            onClick={() => handleNavClick(child.path)}
                          >
                            {child.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </nav>

      {/* 하단 버튼 */}
      <div className={styles.bottomArea}>
        <div
          className={styles.bottomBtn}
          onClick={() => handleNavClick('/system')}
          title={collapsed ? '설정' : undefined}
        >
          <span className={styles.navIcon}>
            <i className="fa-solid fa-gear" />
          </span>
          {!collapsed && <span className={styles.navLabel}>설정</span>}
        </div>
        <div
          className={styles.bottomBtn}
          title={collapsed ? '로그아웃' : undefined}
        >
          <span className={styles.navIcon}>
            <i className="fa-solid fa-right-from-bracket" />
          </span>
          {!collapsed && <span className={styles.navLabel}>로그아웃</span>}
        </div>
      </div>
    </aside>
  )
}
