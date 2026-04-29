import { parse } from 'date-fns';

export interface ParsedInvoice {
  number: string;      // 10碼 (AB12345678)
  date: Date;          // 發票日期
  randomCode: string;  // 隨機碼 (4碼)
  raw: string;         // 原始字串
}

export function parseTaiwanInvoiceQR(data: string): ParsedInvoice | null {
  // 台灣發票 QR Code 格式通常由多個部分組成，以冒號或特定的長度區隔
  // 標準格式：前 10 碼為發票號碼，接著 7 碼為日期(YYYMMDD民國年)，之後為 4 碼隨機碼
  // 範例：AB1234567810505251234...
  
  if (!data || data.length < 21) return null;

  try {
    const number = data.substring(0, 10);
    const minguoYearStr = data.substring(10, 13);
    const monthDayStr = data.substring(13, 17);
    const year = parseInt(minguoYearStr) + 1911;
    const dateStr = `${year}${monthDayStr}`;
    const date = parse(dateStr, 'yyyyMMdd', new Date());
    const randomCode = data.substring(17, 21);

    // 驗證號碼格式 (2碼英文 + 8碼數字)
    if (!/^[A-Z]{2}[0-9]{8}$/.test(number)) return null;

    return {
      number,
      date,
      randomCode,
      raw: data
    };
  } catch (e) {
    console.error('QR Parse Error:', e);
    return null;
  }
}
