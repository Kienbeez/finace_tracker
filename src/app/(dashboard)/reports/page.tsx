'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  PieChart as PieChartIcon,
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  Download,
  Calendar,
  AlertTriangle,
  ShieldAlert,
  RotateCcw,
  Loader2,
  Plus,
  Sparkles,
  Target,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CategoryIcon } from '@/components/category-icon';
import { formatCurrencyVND, formatDateVN } from '@/lib/utils';

interface CategoryBreakdownItem {
  categoryId: string;
  name: string;
  icon: string;
  color: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  count: number;
  percentage: number;
}

interface MonthlyTrendItem {
  monthKey: string;
  label: string;
  shortLabel: string;
  income: number;
  expense: number;
  net: number;
  transactionCount: number;
}

interface ReportOverview {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  savingsRate: number;
  transactionCount: number;
  averageDailyExpense: number;
  periodDays: number;
}

interface BudgetStatus {
  budgetLimit: number;
  usedAmount: number;
  remainingBudget: number;
  exceededAmount: number;
  usagePercentage: number;
  level: 'SAFE' | 'WARNING' | 'DANGER';
  message: string;
  topExpenseCategory: CategoryBreakdownItem | null;
}

interface ReportTransaction {
  id: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  date: string;
  note: string | null;
  category: {
    id: string;
    name: string;
    type: 'INCOME' | 'EXPENSE';
    icon: string;
    color: string;
  };
}

type PeriodPreset =
  | 'ALL'
  | 'THIS_MONTH'
  | 'LAST_MONTH'
  | 'LAST_3_MONTHS'
  | 'LAST_6_MONTHS'
  | 'THIS_YEAR'
  | 'CUSTOM';

const BUDGET_PRESETS = [5000000, 10000000, 15000000, 20000000, 30000000];
const STORAGE_BUDGET_KEY = 'finance_tracker_monthly_budget_limit';

function toInputDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatCompactVND(amount: number): string {
  if (amount === 0) return '0 ₫';
  const abs = Math.abs(amount);
  if (abs >= 1_000_000_000) {
    return `${(amount / 1_000_000_000).toFixed(1).replace('.', ',')} tỷ`;
  }
  if (abs >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1).replace('.0', '').replace('.', ',')} tr`;
  }
  if (abs >= 1_000) {
    return `${Math.round(amount / 1_000)}k`;
  }
  return `${amount} ₫`;
}

export default function ReportsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Bộ lọc thời gian & cấu hình biểu đồ
  const [preset, setPreset] = useState<PeriodPreset>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [monthsCount, setMonthsCount] = useState<number>(6);
  const [breakdownTab, setBreakdownTab] = useState<'EXPENSE' | 'INCOME'>('EXPENSE');
  const [hoveredCategoryId, setHoveredCategoryId] = useState<string | null>(null);

  // Cấu hình hạn mức ngân sách tháng
  const [budgetLimit, setBudgetLimit] = useState<number>(10000000);
  const [customBudgetInput, setCustomBudgetInput] = useState<string>('10000000');

  // Dữ liệu báo cáo từ API
  const [overview, setOverview] = useState<ReportOverview>({
    totalIncome: 0,
    totalExpense: 0,
    netBalance: 0,
    savingsRate: 0,
    transactionCount: 0,
    averageDailyExpense: 0,
    periodDays: 30,
  });
  const [expenseByCategory, setExpenseByCategory] = useState<
    CategoryBreakdownItem[]
  >([]);
  const [incomeByCategory, setIncomeByCategory] = useState<
    CategoryBreakdownItem[]
  >([]);
  const [monthlyTrend, setMonthlyTrend] = useState<MonthlyTrendItem[]>([]);
  const [budgetStatus, setBudgetStatus] = useState<BudgetStatus>({
    budgetLimit: 10000000,
    usedAmount: 0,
    remainingBudget: 10000000,
    exceededAmount: 0,
    usagePercentage: 0,
    level: 'SAFE',
    message: 'Đang tải phân tích ngân sách...',
    topExpenseCategory: null,
  });
  const [reportTransactions, setReportTransactions] = useState<
    ReportTransaction[]
  >([]);

  // Khôi phục hạn mức ngân sách đã lưu từ localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BUDGET_KEY);
      if (saved) {
        const parsed = parseFloat(saved);
        if (Number.isFinite(parsed) && parsed > 0) {
          setBudgetLimit(parsed);
          setCustomBudgetInput(String(parsed));
        }
      }
    } catch {
      // Bỏ qua lỗi truy cập localStorage
    }
  }, []);

  // Tải dữ liệu báo cáo từ /api/reports
  const fetchReportData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      params.set('months', String(monthsCount));
      params.set('budgetLimit', String(budgetLimit));

      const res = await fetch(`/api/reports?${params.toString()}`);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(
          errData.error || 'Không thể tải dữ liệu báo cáo thống kê'
        );
      }

      const data = await res.json();
      if (data.overview) setOverview(data.overview);
      if (data.categoryBreakdown) {
        setExpenseByCategory(data.categoryBreakdown.expenseByCategory || []);
        setIncomeByCategory(data.categoryBreakdown.incomeByCategory || []);
      }
      if (data.monthlyTrend) setMonthlyTrend(data.monthlyTrend);
      if (data.budgetStatus) setBudgetStatus(data.budgetStatus);
      if (data.transactions) setReportTransactions(data.transactions);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Đã xảy ra lỗi khi tải báo cáo thống kê.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, monthsCount, budgetLimit]);

  useEffect(() => {
    fetchReportData();
  }, [fetchReportData]);

  // Xử lý chọn nhanh kỳ báo cáo
  const handleSelectPreset = (newPreset: PeriodPreset) => {
    setPreset(newPreset);
    const now = new Date();

    if (newPreset === 'ALL') {
      setStartDate('');
      setEndDate('');
      return;
    }

    if (newPreset === 'THIS_MONTH') {
      const first = new Date(now.getFullYear(), now.getMonth(), 1);
      const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      setStartDate(toInputDateString(first));
      setEndDate(toInputDateString(last));
      return;
    }

    if (newPreset === 'LAST_MONTH') {
      const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const last = new Date(now.getFullYear(), now.getMonth(), 0);
      setStartDate(toInputDateString(first));
      setEndDate(toInputDateString(last));
      return;
    }

    if (newPreset === 'LAST_3_MONTHS') {
      const first = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      setStartDate(toInputDateString(first));
      setEndDate(toInputDateString(last));
      return;
    }

    if (newPreset === 'LAST_6_MONTHS') {
      const first = new Date(now.getFullYear(), now.getMonth() - 5, 1);
      const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      setStartDate(toInputDateString(first));
      setEndDate(toInputDateString(last));
      return;
    }

    if (newPreset === 'THIS_YEAR') {
      const first = new Date(now.getFullYear(), 0, 1);
      const last = new Date(now.getFullYear(), 11, 31);
      setStartDate(toInputDateString(first));
      setEndDate(toInputDateString(last));
    }
  };

  // Cập nhật hạn mức ngân sách
  const handleUpdateBudgetLimit = (newLimit: number) => {
    if (!Number.isFinite(newLimit) || newLimit <= 0) return;
    setBudgetLimit(newLimit);
    setCustomBudgetInput(String(newLimit));
    try {
      localStorage.setItem(STORAGE_BUDGET_KEY, String(newLimit));
    } catch {
      // Bỏ qua lỗi localStorage
    }
  };

  // Xuất báo cáo ra file CSV (hỗ trợ UTF-8 BOM cho Microsoft Excel)
  const handleExportCSV = () => {
    const headers = [
      'STT',
      'Ngày giao dịch',
      'Phân loại',
      'Danh mục',
      'Số tiền (VND)',
      'Ghi chú',
    ];

    const rows = reportTransactions.map((tx, idx) => [
      idx + 1,
      formatDateVN(tx.date),
      tx.type === 'INCOME' ? 'Khoản Thu' : 'Khoản Chi',
      `"${tx.category.name.replace(/"/g, '""')}"`,
      tx.type === 'INCOME' ? tx.amount : -tx.amount,
      `"${(tx.note || '').replace(/"/g, '""')}"`,
    ]);

    const summaryRows = [
      [],
      ['--- TỔNG HỢP BÁO CÁO TÀI CHÍNH ---'],
      ['Tổng Thu nhập (VND)', overview.totalIncome],
      ['Tổng Chi tiêu (VND)', overview.totalExpense],
      ['Số dư / Tiết kiệm ròng (VND)', overview.netBalance],
      ['Tỷ lệ Tiết kiệm (%)', `${overview.savingsRate}%`],
      ['Tổng số giao dịch', overview.transactionCount],
    ];

    const csvContent =
      '\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(',')), ...summaryRows.map((r) => r.join(','))].join(
        '\n'
      );

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateSuffix = startDate && endDate ? `${startDate}_${endDate}` : 'toan-thoi-gian';
    link.href = url;
    link.setAttribute('download', `bao-cao-tai-chinh-${dateSuffix}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Danh sách cơ cấu danh mục theo Tab đang chọn (Chi tiêu hoặc Thu nhập)
  const activeBreakdownList =
    breakdownTab === 'EXPENSE' ? expenseByCategory : incomeByCategory;
  const activeBreakdownTotal =
    breakdownTab === 'EXPENSE' ? overview.totalExpense : overview.totalIncome;

  // Tính toán các cung tròn cho SVG Donut Chart
  const donutSegments = useMemo(() => {
    const radius = 72;
    const circumference = 2 * Math.PI * radius;
    let accumulatedPercent = 0;

    return activeBreakdownList.map((item) => {
      const pct = Math.max(0, Math.min(100, item.percentage));
      const strokeLength = (pct / 100) * circumference;
      const strokeOffset = -((accumulatedPercent / 100) * circumference);
      accumulatedPercent += pct;

      return {
        ...item,
        radius,
        circumference,
        strokeDasharray: `${strokeLength} ${circumference}`,
        strokeDashoffset: strokeOffset,
      };
    });
  }, [activeBreakdownList]);

  // Giá trị đỉnh cho biểu đồ cột Xu hướng dòng tiền theo tháng
  const maxMonthlyValue = useMemo(() => {
    let maxVal = 0;
    for (const m of monthlyTrend) {
      if (m.income > maxVal) maxVal = m.income;
      if (m.expense > maxVal) maxVal = m.expense;
    }
    return maxVal > 0 ? maxVal : 1000000;
  }, [monthlyTrend]);

  return (
    <div className="space-y-6">
      {/* Header Trang Báo cáo & Biểu đồ Thống kê */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sprint 3 • Phân tích Tài chính Chuyên sâu</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Báo cáo & Biểu đồ Thống kê
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Trực quan hóa cơ cấu thu chi theo danh mục, xu hướng dòng tiền theo tháng và cảnh báo ngân sách
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            onClick={handleExportCSV}
            disabled={loading || reportTransactions.length === 0}
            className="border-slate-300 text-slate-700 hover:bg-slate-100"
          >
            <Download className="w-4 h-4 mr-2 text-emerald-600" />
            Xuất Báo cáo CSV
          </Button>
          <Link href="/transactions">
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm">
              <Plus className="w-4 h-4 mr-1.5" />
              Ghi chép Giao dịch
            </Button>
          </Link>
        </div>
      </div>

      {/* Thanh Bộ lọc Kỳ Báo cáo (Period Filter Bar) */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'ALL', label: 'Toàn thời gian' },
                { id: 'THIS_MONTH', label: 'Tháng này' },
                { id: 'LAST_MONTH', label: 'Tháng trước' },
                { id: 'LAST_3_MONTHS', label: '3 tháng qua' },
                { id: 'LAST_6_MONTHS', label: '6 tháng qua' },
                { id: 'THIS_YEAR', label: 'Năm nay' },
              ].map((item) => (
                <Button
                  key={item.id}
                  type="button"
                  size="sm"
                  variant={preset === item.id ? 'default' : 'outline'}
                  onClick={() => handleSelectPreset(item.id as PeriodPreset)}
                  className={`h-8 text-xs ${
                    preset === item.id
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'text-slate-600'
                  }`}
                >
                  {item.label}
                </Button>
              ))}
            </div>

            {(startDate || endDate) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleSelectPreset('ALL')}
                className="h-8 text-xs text-slate-500 hover:text-red-600"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1" />
                Đặt lại thời gian
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
            <div className="space-y-1">
              <Label className="text-xs text-slate-500 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Từ ngày
              </Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPreset('CUSTOM');
                }}
                className="h-9 bg-white"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-slate-500 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Đến ngày
              </Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPreset('CUSTOM');
                }}
                className="h-9 bg-white"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-slate-500 flex items-center gap-1">
                <BarChart3 className="w-3 h-3" />
                Chu kỳ biểu đồ xu hướng
              </Label>
              <select
                value={monthsCount}
                onChange={(e) => setMonthsCount(Number(e.target.value))}
                className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value={3}>3 tháng gần nhất</option>
                <option value={6}>6 tháng gần nhất</option>
                <option value={12}>12 tháng (1 năm)</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 4 Thẻ Chỉ số Tài chính (KPI Summary Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Tổng Thu nhập
              </p>
              <p className="text-xl sm:text-2xl font-bold text-emerald-600">
                {loading ? '...' : `+${formatCurrencyVND(overview.totalIncome)}`}
              </p>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />
                <span>{incomeByCategory.length} danh mục thu</span>
              </p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shrink-0">
              <TrendingUp className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Tổng Chi tiêu
              </p>
              <p className="text-xl sm:text-2xl font-bold text-rose-600">
                {loading ? '...' : `-${formatCurrencyVND(overview.totalExpense)}`}
              </p>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <ArrowDownRight className="w-3.5 h-3.5 text-rose-600" />
                <span>
                  TB: {formatCurrencyVND(overview.averageDailyExpense)}/ngày
                </span>
              </p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100 shrink-0">
              <TrendingDown className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Tiết kiệm Ròng
                </p>
                <Badge
                  variant={overview.netBalance >= 0 ? 'success' : 'destructive'}
                  className="text-[10px] px-1.5 py-0"
                >
                  {overview.netBalance >= 0 ? 'Thặng dư' : 'Thâm hụt'}
                </Badge>
              </div>
              <p
                className={`text-xl sm:text-2xl font-bold ${
                  overview.netBalance >= 0 ? 'text-slate-900' : 'text-rose-600'
                }`}
              >
                {loading ? '...' : formatCurrencyVND(overview.netBalance)}
              </p>
              <p className="text-xs text-slate-500">
                Từ {overview.transactionCount} giao dịch trong kỳ
              </p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shrink-0">
              <Wallet className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Tỷ lệ Tiết kiệm
                </p>
                <Badge
                  variant={
                    overview.savingsRate >= 20
                      ? 'success'
                      : overview.savingsRate >= 0
                      ? 'secondary'
                      : 'destructive'
                  }
                  className="text-[10px] px-1.5 py-0"
                >
                  {overview.savingsRate >= 20
                    ? 'Tốt'
                    : overview.savingsRate >= 0
                    ? 'Ổn định'
                    : 'Cảnh báo'}
                </Badge>
              </div>
              <p
                className={`text-xl sm:text-2xl font-bold ${
                  overview.savingsRate >= 0 ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {loading ? '...' : `${overview.savingsRate}%`}
              </p>
              <p className="text-xs text-slate-500">
                Mục tiêu khuyến nghị: &ge; 20%
              </p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 shrink-0">
              <PiggyBank className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Khối Kiểm soát & Cảnh báo Ngân sách (Budget Alert Panel) */}
      <Card
        className={`border shadow-sm transition-colors ${
          budgetStatus.level === 'DANGER'
            ? 'border-rose-300 bg-rose-50/30'
            : budgetStatus.level === 'WARNING'
            ? 'border-amber-300 bg-amber-50/30'
            : 'border-slate-200 bg-white'
        }`}
      >
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                  budgetStatus.level === 'DANGER'
                    ? 'bg-rose-100 text-rose-600'
                    : budgetStatus.level === 'WARNING'
                    ? 'bg-amber-100 text-amber-600'
                    : 'bg-emerald-100 text-emerald-600'
                }`}
              >
                {budgetStatus.level === 'DANGER' ? (
                  <ShieldAlert className="w-5 h-5" />
                ) : budgetStatus.level === 'WARNING' ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : (
                  <Target className="w-5 h-5" />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-base font-bold text-slate-900">
                    Phân tích & Cảnh báo Ngân sách Chi tiêu
                  </CardTitle>
                  <Badge
                    variant={
                      budgetStatus.level === 'DANGER'
                        ? 'destructive'
                        : budgetStatus.level === 'WARNING'
                        ? 'secondary'
                        : 'success'
                    }
                    className="text-xs"
                  >
                    {budgetStatus.level === 'DANGER'
                      ? 'Vượt ngưỡng an toàn'
                      : budgetStatus.level === 'WARNING'
                      ? 'Sắp chạm hạn mức (≥ 80%)'
                      : 'Trong hạn mức an toàn'}
                  </Badge>
                </div>
                <CardDescription className="text-xs text-slate-600 mt-0.5">
                  {budgetStatus.message}
                </CardDescription>
              </div>
            </div>

            {/* Chọn nhanh hạn mức ngân sách */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-slate-500 mr-1">
                Hạn mức mục tiêu:
              </span>
              {BUDGET_PRESETS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handleUpdateBudgetLimit(amt)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${
                    budgetLimit === amt
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {formatCompactVND(amt)}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Thanh Tiến độ Ngân sách (Budget Progress Bar) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-600">
                Đã chi tiêu:{' '}
                <strong className="text-slate-900">
                  {formatCurrencyVND(budgetStatus.usedAmount)}
                </strong>{' '}
                / Hạn mức:{' '}
                <strong className="text-slate-900">
                  {formatCurrencyVND(budgetStatus.budgetLimit)}
                </strong>
              </span>
              <span
                className={`font-bold ${
                  budgetStatus.level === 'DANGER'
                    ? 'text-rose-600'
                    : budgetStatus.level === 'WARNING'
                    ? 'text-amber-600'
                    : 'text-emerald-600'
                }`}
              >
                {budgetStatus.usagePercentage}% hạn mức
              </span>
            </div>

            <div className="relative h-3.5 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200/80">
              {/* Vạch đánh dấu ngưỡng cảnh báo 80% */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-slate-400/70 z-10"
                style={{ left: '80%' }}
                title="Ngưỡng cảnh báo 80%"
              />
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  budgetStatus.level === 'DANGER'
                    ? 'bg-rose-500'
                    : budgetStatus.level === 'WARNING'
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
                style={{
                  width: `${Math.min(100, Math.max(0, budgetStatus.usagePercentage))}%`,
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
              <div>
                {budgetStatus.exceededAmount > 0 ? (
                  <span className="text-rose-600 font-semibold">
                    Vượt hạn mức: +{formatCurrencyVND(budgetStatus.exceededAmount)}
                  </span>
                ) : (
                  <span>
                    Ngân sách còn lại:{' '}
                    <strong className="text-emerald-700">
                      {formatCurrencyVND(budgetStatus.remainingBudget)}
                    </strong>
                  </span>
                )}
              </div>

              {budgetStatus.topExpenseCategory && (
                <div>
                  Danh mục chi lớn nhất:{' '}
                  <strong className="text-slate-800">
                    {budgetStatus.topExpenseCategory.name}
                  </strong>{' '}
                  ({formatCurrencyVND(budgetStatus.topExpenseCategory.amount)} •{' '}
                  {budgetStatus.topExpenseCategory.percentage}%)
                </div>
              )}
            </div>
          </div>

          {/* Ô nhập hạn mức ngân sách tùy chỉnh */}
          <div className="pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Bạn có thể nhập hạn mức ngân sách tùy chỉnh (VND) để hệ thống tự động tính toán cảnh báo:
            </span>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min={100000}
                step={500000}
                value={customBudgetInput}
                onChange={(e) => setCustomBudgetInput(e.target.value)}
                className="h-8 w-40 text-xs bg-white"
                placeholder="Nhập hạn mức VND"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  handleUpdateBudgetLimit(parseFloat(customBudgetInput))
                }
                className="h-8 text-xs"
              >
                Áp dụng
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Khu vực 2 Biểu đồ Chính: Biểu đồ Tròn Cơ cấu Danh mục & Biểu đồ Cột Xu hướng Tháng */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CỘT TRÁI (5/12): Biểu đồ Tròn Cơ cấu Danh mục (Donut Chart & Ranking) */}
        <Card className="lg:col-span-5 border-slate-200 shadow-sm flex flex-col">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PieChartIcon className="w-5 h-5 text-emerald-600" />
                <CardTitle className="text-base font-bold text-slate-900">
                  Cơ cấu Tỷ trọng Danh mục
                </CardTitle>
              </div>
              <Tabs
                value={breakdownTab}
                onValueChange={(v) =>
                  setBreakdownTab(v as 'EXPENSE' | 'INCOME')
                }
              >
                <TabsList className="h-8 bg-slate-100 p-0.5">
                  <TabsTrigger value="EXPENSE" className="text-xs h-7 px-2.5">
                    Khoản Chi
                  </TabsTrigger>
                  <TabsTrigger value="INCOME" className="text-xs h-7 px-2.5">
                    Khoản Thu
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <CardDescription className="text-xs">
              Phân bổ tỷ trọng {breakdownTab === 'EXPENSE' ? 'chi tiêu' : 'thu nhập'} theo từng danh mục trong kỳ
            </CardDescription>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col justify-between space-y-5">
            {loading ? (
              <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-2">
                <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
                <span className="text-xs">Đang dựng biểu đồ cơ cấu...</span>
              </div>
            ) : activeBreakdownList.length === 0 ? (
              <div className="py-14 text-center space-y-2">
                <p className="text-sm font-medium text-slate-600">
                  Chưa có dữ liệu {breakdownTab === 'EXPENSE' ? 'Khoản Chi' : 'Khoản Thu'} trong kỳ này
                </p>
                <p className="text-xs text-slate-400">
                  Hãy chọn khoảng thời gian khác hoặc thêm giao dịch mới.
                </p>
              </div>
            ) : (
              <>
                {/* SVG Donut Chart */}
                <div className="flex flex-col items-center justify-center pt-2">
                  <div className="relative w-52 h-52 flex items-center justify-center">
                    <svg
                      className="w-full h-full -rotate-90 transform"
                      viewBox="0 0 180 180"
                    >
                      {/* Vòng nền */}
                      <circle
                        cx="90"
                        cy="90"
                        r="72"
                        fill="transparent"
                        stroke="#f1f5f9"
                        strokeWidth="22"
                      />
                      {/* Các cung tròn danh mục */}
                      {donutSegments.map((seg) => {
                        const isHovered = hoveredCategoryId === seg.categoryId;
                        return (
                          <circle
                            key={seg.categoryId}
                            cx="90"
                            cy="90"
                            r={seg.radius}
                            fill="transparent"
                            stroke={seg.color}
                            strokeWidth={isHovered ? '26' : '22'}
                            strokeDasharray={seg.strokeDasharray}
                            strokeDashoffset={seg.strokeDashoffset}
                            className="transition-all duration-300 cursor-pointer"
                            onMouseEnter={() =>
                              setHoveredCategoryId(seg.categoryId)
                            }
                            onMouseLeave={() => setHoveredCategoryId(null)}
                          >
                            <title>
                              {seg.name}: {formatCurrencyVND(seg.amount)} ({seg.percentage}%)
                            </title>
                          </circle>
                        );
                      })}
                    </svg>

                    {/* Nhãn trung tâm Donut Chart */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
                      <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                        {breakdownTab === 'EXPENSE' ? 'Tổng Chi' : 'Tổng Thu'}
                      </span>
                      <span
                        className={`text-sm font-bold mt-0.5 ${
                          breakdownTab === 'EXPENSE'
                            ? 'text-rose-600'
                            : 'text-emerald-600'
                        }`}
                      >
                        {formatCompactVND(activeBreakdownTotal)}
                      </span>
                      <span className="text-[10px] text-slate-400 mt-0.5">
                        {activeBreakdownList.length} danh mục
                      </span>
                    </div>
                  </div>
                </div>

                {/* Danh sách Xếp hạng Tỷ trọng từng Danh mục */}
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {activeBreakdownList.map((item) => {
                    const isHovered = hoveredCategoryId === item.categoryId;
                    return (
                      <div
                        key={item.categoryId}
                        onMouseEnter={() =>
                          setHoveredCategoryId(item.categoryId)
                        }
                        onMouseLeave={() => setHoveredCategoryId(null)}
                        className={`p-2.5 rounded-xl border transition-all ${
                          isHovered
                            ? 'border-slate-300 bg-slate-50 shadow-sm'
                            : 'border-slate-100 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: `${item.color}18`,
                                color: item.color,
                              }}
                            >
                              <CategoryIcon
                                name={item.icon}
                                className="w-4 h-4"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 truncate">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {item.count} giao dịch
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="text-xs font-bold text-slate-900">
                              {formatCurrencyVND(item.amount)}
                            </p>
                            <p
                              className="text-[11px] font-semibold"
                              style={{ color: item.color }}
                            >
                              {item.percentage}%
                            </p>
                          </div>
                        </div>

                        {/* Thanh Tỷ trọng % */}
                        <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.min(100, item.percentage)}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* CỘT PHẢI (7/12): Biểu đồ Cột Xu hướng Dòng tiền Theo Tháng (Monthly Cashflow Trend) */}
        <Card className="lg:col-span-7 border-slate-200 shadow-sm flex flex-col">
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-emerald-600" />
                <div>
                  <CardTitle className="text-base font-bold text-slate-900">
                    Xu hướng Dòng tiền Theo Tháng ({monthsCount} tháng)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    So sánh trực quan Thu nhập và Chi tiêu qua từng tháng
                  </CardDescription>
                </div>
              </div>

              {/* Chú giải (Legend) */}
              <div className="flex items-center gap-4 text-xs font-medium">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-emerald-500 inline-block" />
                  <span className="text-slate-600">Thu nhập</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-rose-500 inline-block" />
                  <span className="text-slate-600">Chi tiêu</span>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col justify-between space-y-6">
            {loading ? (
              <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-2">
                <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
                <span className="text-xs">Đang dựng biểu đồ xu hướng...</span>
              </div>
            ) : (
              <>
                {/* Khung Biểu đồ Cột Đôi (Grouped Bar Chart) */}
                <div className="pt-6 pb-2 px-2">
                  <div className="relative h-56 flex items-end justify-between gap-2 sm:gap-4 border-b border-slate-200 pb-2">
                    {/* Đường kẻ ngang tham chiếu (Grid lines) */}
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-2">
                      {[1, 0.75, 0.5, 0.25, 0].map((ratio) => (
                        <div
                          key={ratio}
                          className="w-full border-t border-dashed border-slate-100 flex items-center"
                        >
                          <span className="text-[10px] text-slate-400 bg-white pr-1 -mt-2.5">
                            {ratio > 0
                              ? formatCompactVND(maxMonthlyValue * ratio)
                              : '0'}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Các cặp cột Thu / Chi của từng tháng */}
                    {monthlyTrend.map((m) => {
                      const incomeHeightPct = Math.round(
                        (m.income / maxMonthlyValue) * 100
                      );
                      const expenseHeightPct = Math.round(
                        (m.expense / maxMonthlyValue) * 100
                      );

                      return (
                        <div
                          key={m.monthKey}
                          className="relative z-10 flex-1 h-full flex flex-col justify-end items-center group"
                        >
                          {/* Tooltip nổi khi hover */}
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 z-20 bg-slate-900 text-white text-[10px] rounded-lg px-2.5 py-1.5 shadow-lg whitespace-nowrap">
                            <p className="font-bold text-emerald-300">
                              {m.label}
                            </p>
                            <p>Thu: +{formatCurrencyVND(m.income)}</p>
                            <p>Chi: -{formatCurrencyVND(m.expense)}</p>
                          </div>

                          <div className="w-full max-w-[54px] h-full flex items-end justify-center gap-1 sm:gap-1.5 px-1">
                            {/* Cột Thu nhập */}
                            <div className="flex-1 h-full flex flex-col justify-end items-center">
                              {m.income > 0 && (
                                <span className="text-[9px] font-semibold text-emerald-700 mb-1 hidden sm:inline">
                                  {formatCompactVND(m.income)}
                                </span>
                              )}
                              <div
                                className="w-full rounded-t-md bg-emerald-500 hover:bg-emerald-600 transition-all duration-500"
                                style={{
                                  height: `${
                                    m.income > 0
                                      ? Math.max(6, incomeHeightPct)
                                      : 2
                                  }%`,
                                  opacity: m.income > 0 ? 1 : 0.25,
                                }}
                              />
                            </div>

                            {/* Cột Chi tiêu */}
                            <div className="flex-1 h-full flex flex-col justify-end items-center">
                              {m.expense > 0 && (
                                <span className="text-[9px] font-semibold text-rose-600 mb-1 hidden sm:inline">
                                  {formatCompactVND(m.expense)}
                                </span>
                              )}
                              <div
                                className="w-full rounded-t-md bg-rose-500 hover:bg-rose-600 transition-all duration-500"
                                style={{
                                  height: `${
                                    m.expense > 0
                                      ? Math.max(6, expenseHeightPct)
                                      : 2
                                  }%`,
                                  opacity: m.expense > 0 ? 1 : 0.25,
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Nhãn trục X (Tháng) */}
                  <div className="flex items-center justify-between gap-2 sm:gap-4 pt-2">
                    {monthlyTrend.map((m) => (
                      <div
                        key={m.monthKey}
                        className="flex-1 text-center text-[11px] font-semibold text-slate-600"
                      >
                        {m.shortLabel}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bảng Tóm tắt Dòng tiền Theo Tháng */}
                <div className="border border-slate-100 rounded-xl overflow-hidden">
                  <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-100 grid grid-cols-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <span>Tháng</span>
                    <span className="text-right">Thu nhập</span>
                    <span className="text-right">Chi tiêu</span>
                    <span className="text-right">Chênh lệch</span>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
                    {[...monthlyTrend].reverse().map((m) => (
                      <div
                        key={m.monthKey}
                        className="px-4 py-2.5 grid grid-cols-4 items-center text-xs hover:bg-slate-50/70"
                      >
                        <span className="font-semibold text-slate-800">
                          {m.label}
                        </span>
                        <span className="text-right font-medium text-emerald-600">
                          +{formatCompactVND(m.income)}
                        </span>
                        <span className="text-right font-medium text-rose-600">
                          -{formatCompactVND(m.expense)}
                        </span>
                        <span
                          className={`text-right font-bold ${
                            m.net >= 0 ? 'text-slate-900' : 'text-rose-600'
                          }`}
                        >
                          {m.net >= 0 ? '+' : ''}
                          {formatCompactVND(m.net)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
