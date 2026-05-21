import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import styles from './AppLayout.module.css'

const PAGE_META = {
  '/': { title: '대시보드', subtitle: '시스템 현황 및 주요 지표를 한눈에 확인하세요' },
  '/accounts': { title: '계정 관리', subtitle: '사용자 계정 및 조직을 관리합니다' },
  '/accounts/users': { title: '전체 사용자 관리', subtitle: '시스템 내 모든 사용자를 조회하고 관리합니다' },
  '/accounts/users/org': { title: '조직별 사용자 조회', subtitle: '조직 단위로 사용자를 조회합니다' },
  '/accounts/org': { title: '조직/부서 관리', subtitle: '조직 및 부서 구조를 관리합니다' },
  '/accounts/codes': { title: '시스템 코드 관리', subtitle: '시스템 공통 코드를 관리합니다' },
  '/accounts/policy/id': { title: '계정 ID 정책', subtitle: '계정 ID 생성 정책을 설정합니다' },
  '/accounts/policy/pw': { title: '비밀번호 정책', subtitle: '비밀번호 규칙 및 정책을 설정합니다' },
  '/roles': { title: '역할 관리', subtitle: '시스템 역할 및 권한을 관리합니다' },
  '/access': { title: '접근 관리', subtitle: '접근 요청 및 승인을 관리합니다' },
  '/lifecycle': { title: '계정 라이프사이클', subtitle: '계정 생명주기를 관리합니다' },
  '/hr-sync': { title: 'HR 동기화', subtitle: 'HR 시스템과의 연동을 관리합니다' },
  '/provisioning': { title: '프로비저닝', subtitle: '계정 프로비저닝을 관리합니다' },
  '/audit': { title: '감사 / 이력', subtitle: '시스템 감사 로그 및 변경 이력을 조회합니다' },
  '/audit/user-changes': { title: '사용자 변경 이력', subtitle: '사용자 계정의 생성·수정·삭제 이력을 조회합니다' },
  '/audit/admin': { title: '관리자 감사 로그', subtitle: '관리자의 시스템 행위 이력을 조회합니다' },
  '/audit/sync':  { title: '동기화 이력',   subtitle: '스케줄러 실행 이력 및 상세 결과를 조회합니다' },
  '/roles/list': { title: '역할 목록', subtitle: '시스템 역할 및 권한을 조회하고 관리합니다' },
  '/roles/hierarchy': { title: '역할 계층 구조', subtitle: '역할 간 상속 관계와 포함 권한을 시각화합니다' },
  '/roles/assign': { title: '역할-사용자 할당', subtitle: '역할에 사용자를 할당하고 만료일을 관리합니다' },
  '/roles/owner': { title: '역할 소유자 관리', subtitle: '역할별 주 소유자와 백업 소유자를 관리합니다' },
  '/access/request': { title: '요청 신청', subtitle: '역할 및 계정 접근 권한을 요청합니다' },
  '/access/approval': { title: '요청 승인함', subtitle: '대기 중인 접근 요청을 승인하거나 반려합니다' },
  '/access/status': { title: '요청 현황 조회', subtitle: '전체 접근 요청 이력을 조회합니다' },
  '/access/cert': { title: '인증 캠페인 관리', subtitle: '접근 인증 캠페인을 생성하고 관리합니다' },
  '/access/review': { title: '검토 작업함', subtitle: '할당된 인증 항목을 검토하고 처리합니다' },
  '/access/cert-history': { title: '인증 이력', subtitle: '완료된 인증 캠페인의 결과를 조회합니다' },
  '/access/workflow': { title: '승인 워크플로우 설정', subtitle: '접근 요청 승인 흐름을 정의하고 관리합니다' },
  '/lifecycle/orphan':    { title: '고아 계정 관리',        subtitle: 'HR 원장에 없는 계정을 탐지하고 처리합니다' },
  '/lifecycle/dormant':   { title: '휴면 계정 관리',        subtitle: '장기 미접속 계정을 탐지하고 처리합니다' },
  '/lifecycle/expiry':    { title: '계정 만료 관리',        subtitle: '만료 예정 및 만료된 계정을 관리합니다' },
  '/lifecycle/hr-events': { title: '인사 이벤트 처리 이력', subtitle: 'HR 이벤트에 따른 계정 자동 처리 결과를 조회합니다' },
  '/hr-sync/connection':   { title:'연결 설정',              subtitle:'HR 시스템 연결 정보를 조회하고 수정합니다' },
  '/hr-sync/source/dbms':  { title:'소스 속성 설정 — DBMS',  subtitle:'DBMS 방식 원장 테이블 및 속성을 설정합니다' },
  '/hr-sync/source/msad':  { title:'소스 속성 설정 — MS-AD', subtitle:'MS-AD 방식 Base DN 및 속성을 설정합니다' },
  '/hr-sync/source/scim':  { title:'소스 속성 설정 — SCIM',  subtitle:'SCIM 방식 스키마 및 속성을 설정합니다' },
  '/hr-sync/mapping/dbms': { title:'속성 매핑 — DBMS',       subtitle:'DBMS 방식 속성 매핑을 설정합니다' },
  '/hr-sync/mapping/scim': { title:'속성 매핑 — SCIM',       subtitle:'SCIM 방식 속성 매핑을 설정합니다' },
  '/hr-sync/scheduler':    { title:'스케줄러',               subtitle:'HR 동기화 스케줄러를 관리합니다' },
  '/hr-sync/batch':        { title:'배치 스케줄러',           subtitle:'배치 동기화 스케줄러를 관리합니다' },
  '/hr-sync/prev-users':   { title:'전일 데이터 — 사용자',    subtitle:'전일 인사 동기화 사용자 데이터를 조회합니다' },
  '/hr-sync/prev-org':     { title:'전일 데이터 — 조직/부서', subtitle:'전일 인사 동기화 조직/부서 데이터를 조회합니다' },
  '/provisioning/connection':   { title:'연결 설정',              subtitle:'프로비저닝 대상 시스템 연결 정보를 설정합니다' },
  '/provisioning/sync/dbms':    { title:'동기화 속성 설정 — DBMS', subtitle:'DBMS 방식 동기화 테이블 및 속성을 설정합니다' },
  '/provisioning/sync/scim':    { title:'동기화 속성 설정 — SCIM', subtitle:'SCIM 방식 동기화 스키마 및 속성을 설정합니다' },
  '/provisioning/mapping/dbms': { title:'속성 매핑 — DBMS',        subtitle:'DBMS 방식 IM→대상 시스템 속성 매핑을 설정합니다' },
  '/provisioning/mapping/scim': { title:'속성 매핑 — SCIM',        subtitle:'SCIM 방식 IM→대상 시스템 속성 매핑을 설정합니다' },
  '/provisioning/scheduler':    { title:'스케줄러',               subtitle:'프로비저닝 스케줄러를 관리합니다' },
  '/provisioning/batch':        { title:'배치 스케줄러',           subtitle:'배치 프로비저닝 스케줄러를 관리합니다' },
  '/monitoring': { title: '모니터링', subtitle: '시스템 운영 현황을 모니터링합니다' },
  '/monitoring/scheduler': { title: '스케줄러 모니터링', subtitle: '시스템 전체의 스케줄러 실행 상태를 모니터링합니다' },
  '/system': { title: '시스템 관리', subtitle: '시스템 전반 설정을 관리합니다' },
  '/system/admins':     { title:'관리자 계정 관리',    subtitle:'시스템 관리자 계정을 등록하고 관리합니다' },
  '/system/data':       { title:'시스템 데이터 조회',  subtitle:'연결된 시스템 Agent에 직접 쿼리를 전송합니다' },
  '/system/ip':         { title:'IP 접근 관리',        subtitle:'관리자 접근 허용 IP를 등록하고 관리합니다' },
  '/system/converter':  { title:'컨버터 관리',          subtitle:'속성 변환에 사용되는 컨버터를 관리합니다' },
  '/system/attributes': { title:'계정 속성 관리',      subtitle:'IM 시스템 계정 속성을 정의하고 관리합니다' },
  '/system/scheduler':  { title:'스케줄러 업무 관리',  subtitle:'스케줄러 업무를 등록하고 관리합니다' },
  '/system/scim-oauth': { title:'SCIM OAuth2 설정',    subtitle:'SCIM 연동 OAuth2 Client 설정을 관리합니다' },
  '/system/api-token':  { title:'API 토큰 관리',       subtitle:'관리자 API 토큰을 발급하고 관리합니다' },
  '/system/external':   { title:'외부 사이트 관리',    subtitle:'외부 연동 사이트 메뉴를 등록하고 관리합니다' },
}

function getPageMeta(path) {
  if (PAGE_META[path]) return PAGE_META[path]
  // prefix match
  const keys = Object.keys(PAGE_META).sort((a, b) => b.length - a.length)
  for (const key of keys) {
    if (key !== '/' && path.startsWith(key)) return PAGE_META[key]
  }
  return { title: 'Wiseaccess IM', subtitle: '' }
}

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(() => window.innerWidth <= 1024)
  const location = useLocation()
  const meta = getPageMeta(location.pathname)

  return (
    <div className={styles.layout}>
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(prev => !prev)}
      />
      <div className={styles.main}>
        <Topbar title={meta.title} subtitle={meta.subtitle} />
        <div className={styles.content}>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
