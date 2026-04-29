import { WinningNumbers } from './lottery';

// 根據使用者提供之圖片更新 114 年 1-2 月 (2025-01) 的中獎號碼
export const MOCK_WINNING_DATA: WinningNumbers[] = [
  {
    period: '2025-01', // 114年1-2月
    grandNumber: '87510041',
    specialNumber: '32220522',
    firstNumbers: ['21677046', '44662410', '31262513'],
    additionalSixthNumbers: [], // 圖片中未顯示增開六獎
  },
  {
    period: '2024-11', // 113年11-12月
    grandNumber: '09876543',
    specialNumber: '11111111',
    firstNumbers: ['22222222', '33333333', '44444444'],
    additionalSixthNumbers: ['789'],
  }
];

export async function fetchWinningNumbers(): Promise<WinningNumbers[]> {
  try {
    // 這裡通常會呼叫財政部 API 或一個 Proxy Server
    // 由於 CORS 限制，目前的實作先使用內建 Mock 資料
    // 未來可以擴充為從 Firebase 或特定後端獲取最新資料
    return MOCK_WINNING_DATA;
  } catch (error) {
    console.error('Failed to fetch winning numbers:', error);
    return MOCK_WINNING_DATA;
  }
}
