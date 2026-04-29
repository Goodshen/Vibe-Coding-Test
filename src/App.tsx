/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Keyboard, 
  History, 
  Trophy,
  Info, 
  ChevronRight, 
  Smartphone,
  CheckCircle2,
  AlertCircle,
  LucideIcon
} from 'lucide-react';
import Scanner from './components/Scanner';
import ManualInput from './components/ManualInput';
import ResultModal from './components/ResultModal';
import { fetchWinningNumbers } from './lib/api';
import { WinningNumbers, checkPrize, PrizeInfo, PrizeType, checkLastThree } from './lib/lottery';
import { parseTaiwanInvoiceQR, ParsedInvoice } from './lib/parser';
import { cn, formatCurrency } from './lib/utils';

// --- Types ---

interface ScanRecord {
  id: string;
  number: string;
  period: string;
  date: string;
  prizeType: PrizeType;
  prizeAmount: number;
  timestamp: number;
}

type Tab = 'scan' | 'manual' | 'history' | 'info';

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('scan');
  const [winningData, setWinningData] = useState<WinningNumbers[]>([]);
  const [history, setHistory] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isResultOpen, setIsResultOpen] = useState(false);
  const [currentResult, setCurrentResult] = useState<PrizeInfo | null>(null);
  const [lastScannedInvoice, setLastScannedInvoice] = useState<{ number: string, date: string } | null>(null);

  // 初始化資料
  useEffect(() => {
    async function init() {
      const data = await fetchWinningNumbers();
      setWinningData(data);
      
      const savedHistory = localStorage.getItem('invoice_history');
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
      setLoading(false);
    }
    init();
  }, []);

  // 儲存紀錄
  const saveToHistory = useCallback((record: Omit<ScanRecord, 'id' | 'timestamp'>) => {
    const newRecord: ScanRecord = {
      ...record,
      id: Math.random().toString(36).substring(7),
      timestamp: Date.now()
    };
    
    setHistory(prev => {
      const updated = [newRecord, ...prev];
      localStorage.setItem('invoice_history', JSON.stringify(updated.slice(0, 100))); // 最多存100筆
      return updated;
    });
  }, []);

  // QR Code 掃描處理
  const handleQRScan = useCallback((data: string) => {
    const parsed = parseTaiwanInvoiceQR(data);
    if (!parsed || winningData.length === 0) return;

    // 檢查是否重複掃描 (防抖 3秒樣式)
    // 這裡我們先簡單處理，直接對獎
    
    const targetPeriod = getPeriodKey(parsed.date);
    const winInfo = winningData.find(w => w.period === targetPeriod);
    
    if (winInfo) {
      const result = checkPrize(parsed.number, winInfo);
      setLastScannedInvoice({ 
        number: parsed.number, 
        date: `${parsed.date.getFullYear() - 1911}年${parsed.date.getMonth() + 1}月` 
      });
      setCurrentResult(result);
      
      // 自動儲存紀錄
      saveToHistory({
        number: parsed.number,
        period: targetPeriod,
        date: parsed.date.toISOString(),
        prizeType: result.type,
        prizeAmount: result.amount
      });

      setIsResultOpen(true);
    }
  }, [winningData, saveToHistory]);

  // 末三碼檢查處理
  const handleManualCheck = useCallback((digits: string) => {
    if (winningData.length === 0) return;
    
    // 假設對獎最近的一期 (通常是數組的第一個)
    const latestWinning = winningData[0];
    const displayNum = `XXXXX${digits}`;
    const result = checkPrize(displayNum, latestWinning);
    
    // 基於只有末三碼，我們顯示初步結果
    setCurrentResult(result);
    setLastScannedInvoice({ 
      number: displayNum, 
      date: formatPeriod(latestWinning.period) + ' (手動)' 
    });
    
    // 儲存手動對獎紀錄
    saveToHistory({
      number: displayNum,
      period: latestWinning.period,
      date: new Date().toISOString(),
      prizeType: result.type,
      prizeAmount: result.amount
    });

    setIsResultOpen(true);
  }, [winningData, saveToHistory]);

  // 選單切換組件
  const renderTab = () => {
    switch (activeTab) {
      case 'scan':
        return (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center space-y-6 pt-4"
          >
            <div className="text-center">
              <h2 className="text-2xl font-black text-gray-900">對準發票 QR Code</h2>
              <p className="text-gray-500 mt-1">智慧辨識，即刻對獎</p>
            </div>
            <Scanner onScan={handleQRScan} />
            <div className="flex items-center space-x-2 text-blue-600 bg-blue-50 px-4 py-2 rounded-full text-sm font-medium">
              <Smartphone className="w-4 h-4" />
              <span>支援全電子發票格式</span>
            </div>
          </motion.div>
        );
      case 'manual':
        return (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center space-y-6 pt-4"
          >
            <div className="text-center">
              <h2 className="text-2xl font-black text-gray-900">輸入末三碼</h2>
              <p className="text-gray-500 mt-1">快速核對，中獎不漏看</p>
            </div>
            <ManualInput onCheck={handleManualCheck} />
          </motion.div>
        );
      case 'history':
        return <HistoryList history={history} />;
      case 'info':
        return <WinningInfoList data={winningData} />;
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#f5f5f7] font-sans selection:bg-blue-100 pb-24">
      {/* 頂部導航 */}
      <header className="sticky top-0 z-30 bg-white/70 backdrop-blur-xl border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold tracking-tight text-gray-900">
          統一發票 <span className="text-blue-600">對獎助手</span>
        </h1>
        {loading && (
          <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        )}
      </header>

      {/* 內容區塊 */}
      <main className="max-w-xl mx-auto px-6 py-4">
        {renderTab()}
      </main>

      {/* 底部 Tab Bar */}
      <nav className="fixed bottom-0 inset-x-0 bg-white/80 backdrop-blur-2xl border-t border-gray-200 z-40 pb-safe">
        <div className="max-w-xl mx-auto px-6 h-20 flex items-center justify-around">
          <NavItem active={activeTab === 'scan'} label="掃描" Icon={Camera} onClick={() => setActiveTab('scan')} />
          <NavItem active={activeTab === 'manual'} label="手動" Icon={Keyboard} onClick={() => setActiveTab('manual')} />
          <NavItem active={activeTab === 'history'} label="紀錄" Icon={History} onClick={() => setActiveTab('history')} />
          <NavItem active={activeTab === 'info'} label="號碼" Icon={Info} onClick={() => setActiveTab('info')} />
        </div>
      </nav>

      {/* 對獎結果 Modal */}
      <ResultModal 
        isOpen={isResultOpen} 
        onClose={() => setIsResultOpen(false)}
        result={currentResult}
        invoiceNumber={lastScannedInvoice?.number}
        date={lastScannedInvoice?.date}
      />
    </div>
  );
}

// --- Sub-components ---

function NavItem({ active, label, Icon, onClick }: { active: boolean, label: string, Icon: LucideIcon, onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center justify-center space-y-1 relative w-16 group">
      <div className={cn(
        "p-2 rounded-2xl transition-all duration-300",
        active ? "bg-blue-600 text-white shadow-lg shadow-blue-200 scale-110" : "text-gray-400 group-hover:text-gray-600"
      )}>
        <Icon className="w-6 h-6" strokeWidth={active ? 2.5 : 2} />
      </div>
      <span className={cn(
        "text-[10px] font-bold tracking-wider",
        active ? "text-blue-600" : "text-gray-400"
      )}>{label}</span>
      {active && (
        <motion.div 
          layoutId="activeTab" 
          className="absolute -bottom-1 w-1 h-1 bg-blue-600 rounded-full" 
        />
      )}
    </button>
  );
}

function HistoryList({ history }: { history: ScanRecord[] }) {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <div className="w-20 h-20 bg-gray-100 rounded-[2.5rem] flex items-center justify-center">
          <History className="w-10 h-10 text-gray-300" />
        </div>
        <div>
          <p className="text-gray-900 font-bold">目前尚無紀錄</p>
          <p className="text-gray-500 text-sm mt-1">掃描後的發票會顯示在這裡</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-gray-900 mb-4 px-2">最近的掃描</h3>
      {history.map((record) => (
        <div key={record.id} className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex items-center justify-between group active:scale-[0.98] transition-all">
          <div className="flex items-center space-x-4">
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center",
              record.prizeType !== PrizeType.NONE ? "bg-yellow-100 text-yellow-600" : "bg-gray-100 text-gray-400"
            )}>
              {record.prizeType !== PrizeType.NONE ? <Trophy className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
            </div>
            <div>
              <p className="font-mono font-bold text-gray-900 tracking-wider transition-colors group-hover:text-blue-600">{record.number}</p>
              <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">{new Date(record.timestamp).toLocaleString('zh-TW', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
            </div>
          </div>
          <div className="text-right">
            <p className={cn(
              "font-black text-lg",
              record.prizeType !== PrizeType.NONE ? "text-yellow-600" : "text-gray-300"
            )}>
              {record.prizeType !== PrizeType.NONE ? formatCurrency(record.prizeAmount) : '未中獎'}
            </p>
            <p className="text-[10px] text-gray-400 font-medium">{record.prizeType}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function WinningInfoList({ data }: { data: WinningNumbers[] }) {
  return (
    <div className="space-y-8">
      {data.map((item) => (
        <div key={item.period} className="bg-white rounded-[40px] p-8 shadow-sm border border-gray-100 overflow-hidden relative">
          {/* 背景裝飾 */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full -mr-16 -mt-16 blur-2xl" />
          
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="bg-blue-600 text-white text-[10px] font-black uppercase px-2 py-1 rounded-lg">最新期別</span>
              <h3 className="text-3xl font-black text-gray-900 mt-2">{formatPeriod(item.period)}</h3>
            </div>
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" strokeWidth={2.5} />
            </div>
          </div>

          <div className="space-y-6">
            <InfoRow label="特別獎" value={item.grandNumber} color="text-red-500" amount="1,000萬" />
            <InfoRow label="特獎" value={item.specialNumber} color="text-red-500" amount="200萬" />
            <div className="space-y-4 pt-4 border-t border-gray-50 text-gray-500">
               <p className="text-[10px] uppercase font-bold tracking-widest">頭獎 ($20萬)</p>
               <div className="space-y-2">
                 {item.firstNumbers.map(n => (
                   <div key={n} className="text-2xl font-mono font-extrabold text-gray-800 tracking-[0.2em]">{n}</div>
                 ))}
               </div>
            </div>
            {item.additionalSixthNumbers.length > 0 && (
              <div className="space-y-2 pt-4 border-t border-gray-50">
                <p className="text-[10px] uppercase font-bold tracking-widest text-gray-500">增開六獎 ($200)</p>
                <div className="flex gap-2">
                   {item.additionalSixthNumbers.map(n => (
                     <span key={n} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-xl font-mono font-bold">{n}</span>
                   ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function InfoRow({ label, value, color, amount }: { label: string, value: string, color: string, amount: string }) {
  return (
    <div className="flex justify-between items-end">
      <div>
        <p className="text-[10px] uppercase font-bold tracking-widest text-gray-400 mb-1">{label}</p>
        <p className={cn("text-3xl font-mono font-black tracking-[0.1em]", color)}>{value}</p>
      </div>
      <div className="text-right">
        <p className="text-xs font-bold text-gray-300">獎金</p>
        <p className="text-xl font-black text-gray-900">${amount}</p>
      </div>
    </div>
  );
}

// --- Helpers ---

function getPeriodKey(date: Date): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const oddMonth = month % 2 === 0 ? month - 1 : month;
  return `${year}-${oddMonth.toString().padStart(2, '0')}`;
}

function formatPeriod(period: string): string {
  const [year, month] = period.split('-');
  const y = parseInt(year) - 1911;
  const m = parseInt(month);
  return `${y}年 ${m}-${m+1}月`;
}
