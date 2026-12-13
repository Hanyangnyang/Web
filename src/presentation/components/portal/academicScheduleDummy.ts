// TODO: UI 확인용 더미 데이터 — 일정 목록 API(또는 app_config)가 정해지면 삭제
import type { AcademicScheduleData } from './AcademicScheduleCard.jsx';

export const DUMMY_ACADEMIC_SCHEDULE: AcademicScheduleData = {
  title: '2026학년도 2학기 기말 강의평가 기간',
  range: '전체 · 12.01 - 12.29',
  upcoming: [
    { date: '12.11', title: '2026학년도 2학기 성적입력 및 열람', status: '진행 중' },
    { date: '12.21', title: '2026학년도 2학기 종강', status: 'D-8' },
  ],
};
