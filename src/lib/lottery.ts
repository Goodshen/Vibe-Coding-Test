/**
 * 台灣統一發票對獎邏輯
 */

export enum PrizeType {
  GRAND = '特別獎',
  SPECIAL = '特獎',
  FIRST = '頭獎',
  SECOND = '二獎',
  THIRD = '三獎',
  FOURTH = '四獎',
  FIFTH = '五獎',
  SIXTH = '六獎',
  ADDITIONAL_SIXTH = '增開六獎',
  NONE = '未中獎',
}

export interface PrizeInfo {
  type: PrizeType;
  amount: number;
  description: string;
}

export interface WinningNumbers {
  period: string; // 例如 "11303" 代表 113年3-4月
  grandNumber: string; // 特別獎 1000萬
  specialNumber: string; // 特獎 200萬
  firstNumbers: string[]; // 頭獎 20萬 (三組)
  additionalSixthNumbers: string[]; // 增開六獎 200元
}

export function checkPrize(invoiceNumber: string, winning: WinningNumbers): PrizeInfo {
  // 基本長度驗證 (發票號碼應為 8 位數字，英文字母在外部處理)
  const num = invoiceNumber.slice(-8);
  if (num.length < 8) return { type: PrizeType.NONE, amount: 0, description: '號碼格式錯誤' };

  // 1. 特別獎 (1000萬) - 全部吻合
  if (num === winning.grandNumber) {
    return { type: PrizeType.GRAND, amount: 10000000, description: '中特別獎 1,000 萬元！' };
  }

  // 2. 特獎 (200萬) - 全部吻合
  if (num === winning.specialNumber) {
    return { type: PrizeType.SPECIAL, amount: 2000000, description: '中特獎 200 萬元！' };
  }

  // 3. 頭獎及其二至六獎 - 對應三組頭獎號碼
  let bestPrize: PrizeInfo = { type: PrizeType.NONE, amount: 0, description: '下次會更有機會喔！' };

  for (const firstNum of winning.firstNumbers) {
    if (num === firstNum) {
      return { type: PrizeType.FIRST, amount: 200000, description: '中頭獎 20 萬元！' };
    }
    if (num.endsWith(firstNum.slice(-7))) {
      const p = { type: PrizeType.SECOND, amount: 40000, description: '中二獎 4 萬元！' };
      if (p.amount > bestPrize.amount) bestPrize = p;
    }
    if (num.endsWith(firstNum.slice(-6))) {
      const p = { type: PrizeType.THIRD, amount: 10000, description: '中三獎 1 萬元！' };
      if (p.amount > bestPrize.amount) bestPrize = p;
    }
    if (num.endsWith(firstNum.slice(-5))) {
      const p = { type: PrizeType.FOURTH, amount: 4000, description: '中四獎 4,000 元！' };
      if (p.amount > bestPrize.amount) bestPrize = p;
    }
    if (num.endsWith(firstNum.slice(-4))) {
      const p = { type: PrizeType.FIFTH, amount: 1000, description: '中五獎 1,000 元！' };
      if (p.amount > bestPrize.amount) bestPrize = p;
    }
    if (num.endsWith(firstNum.slice(-3))) {
      const p = { type: PrizeType.SIXTH, amount: 200, description: '中六獎 200 元！' };
      if (p.amount > bestPrize.amount) bestPrize = p;
    }
  }

  // 4. 增開六獎 (200元)
  for (const addNum of winning.additionalSixthNumbers) {
    if (num.endsWith(addNum)) {
      const p = { type: PrizeType.ADDITIONAL_SIXTH, amount: 200, description: '中增開六獎 200 元！' };
      if (p.amount > bestPrize.amount) bestPrize = p;
    }
  }

  return bestPrize;
}

/**
 * 簡易版末三碼檢查 (僅回饋是否有機會中獎)
 */
export function checkLastThree(digits: string, winning: WinningNumbers): boolean {
  if (digits.length !== 3) return false;
  
  const allTargets = [
    winning.grandNumber.slice(-3),
    winning.specialNumber.slice(-3),
    ...winning.firstNumbers.map(n => n.slice(-3)),
    ...winning.additionalSixthNumbers
  ];

  return allTargets.includes(digits);
}
