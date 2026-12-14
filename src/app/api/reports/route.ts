import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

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

/**
 * GET /api/reports
 * Tổng hợp dữ liệu báo cáo & biểu đồ thống kê tài chính cho người dùng hiện tại.
 * Hỗ trợ query params:
 * - ?startDate=YYYY-MM-DD
 * - ?endDate=YYYY-MM-DD
 * - ?months=6 (số tháng hiển thị trên biểu đồ xu hướng dòng tiền, mặc định 6, tối đa 12)
 * - ?budgetLimit=10000000 (hạn mức chi tiêu mục tiêu để phân tích cảnh báo vượt ngân sách)
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json(
        { error: 'Vui lòng đăng nhập để xem báo cáo thống kê.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const startDateParam = searchParams.get('startDate')?.trim();
    const endDateParam = searchParams.get('endDate')?.trim();
    const monthsParam = parseInt(searchParams.get('months') || '6', 10);
    const budgetLimitParam = parseFloat(
      searchParams.get('budgetLimit') || '10000000'
    );

    const monthsCount =
      Number.isFinite(monthsParam) && monthsParam >= 1
        ? Math.min(monthsParam, 12)
        : 6;

    const budgetLimit =
      Number.isFinite(budgetLimitParam) && budgetLimitParam > 0
        ? budgetLimitParam
        : 10000000;

    // Xác định khoảng ngày lọc cho phần Tổng quan (Overview) và Cơ cấu Danh mục (Category Breakdown)
    let startFilter: Date | null = null;
    let endFilter: Date | null = null;

    if (startDateParam) {
      const parsedStart = new Date(startDateParam);
      if (!isNaN(parsedStart.getTime())) {
        parsedStart.setHours(0, 0, 0, 0);
        startFilter = parsedStart;
      }
    }

    if (endDateParam) {
      const parsedEnd = new Date(endDateParam);
      if (!isNaN(parsedEnd.getTime())) {
        parsedEnd.setHours(23, 59, 59, 999);
        endFilter = parsedEnd;
      }
    }

    // Truy vấn toàn bộ giao dịch của người dùng hiện tại (đã đánh index [userId, date(sort: Desc)])
    const userTransactions = await prisma.transaction.findMany({
      where: {
        userId: session.userId,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            type: true,
            icon: true,
            color: true,
            isDefault: true,
          },
        },
      },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    });

    // 1. Lọc giao dịch thuộc kỳ báo cáo (nếu có truyền startDate / endDate)
    const periodTransactions = userTransactions.filter((tx) => {
      const txDate = new Date(tx.date);
      if (startFilter && txDate < startFilter) return false;
      if (endFilter && txDate > endFilter) return false;
      return true;
    });

    // 2. Tính toán chỉ số KPI tổng quan (Overview)
    let totalIncome = 0;
    let totalExpense = 0;

    const expenseMap = new Map<
      string,
      {
        categoryId: string;
        name: string;
        icon: string;
        color: string;
        type: 'EXPENSE';
        amount: number;
        count: number;
      }
    >();

    const incomeMap = new Map<
      string,
      {
        categoryId: string;
        name: string;
        icon: string;
        color: string;
        type: 'INCOME';
        amount: number;
        count: number;
      }
    >();

    const normalizedPeriodTransactions = periodTransactions.map((tx) => {
      const numericAmount = Number(tx.amount);

      if (tx.type === 'INCOME') {
        totalIncome += numericAmount;
        const existing = incomeMap.get(tx.categoryId);
        if (existing) {
          existing.amount += numericAmount;
          existing.count += 1;
        } else {
          incomeMap.set(tx.categoryId, {
            categoryId: tx.categoryId,
            name: tx.category.name,
            icon: tx.category.icon,
            color: tx.category.color,
            type: 'INCOME',
            amount: numericAmount,
            count: 1,
          });
        }
      } else {
        totalExpense += numericAmount;
        const existing = expenseMap.get(tx.categoryId);
        if (existing) {
          existing.amount += numericAmount;
          existing.count += 1;
        } else {
          expenseMap.set(tx.categoryId, {
            categoryId: tx.categoryId,
            name: tx.category.name,
            icon: tx.category.icon,
            color: tx.category.color,
            type: 'EXPENSE',
            amount: numericAmount,
            count: 1,
          });
        }
      }

      return {
        id: tx.id,
        amount: numericAmount,
        type: tx.type,
        date: tx.date,
        note: tx.note,
        categoryId: tx.categoryId,
        category: tx.category,
      };
    });

    totalIncome = Math.round(totalIncome * 100) / 100;
    totalExpense = Math.round(totalExpense * 100) / 100;
    const netBalance = Math.round((totalIncome - totalExpense) * 100) / 100;
    const savingsRate =
      totalIncome > 0
        ? Math.round(((totalIncome - totalExpense) / totalIncome) * 10000) / 100
        : 0;

    // Tính số ngày trong kỳ để suy ra chi tiêu trung bình mỗi ngày
    let periodDays = 30;
    if (startFilter && endFilter && endFilter >= startFilter) {
      const diffMs = endFilter.getTime() - startFilter.getTime();
      periodDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    } else if (periodTransactions.length > 1) {
      const newest = new Date(periodTransactions[0].date).getTime();
      const oldest = new Date(
        periodTransactions[periodTransactions.length - 1].date
      ).getTime();
      periodDays = Math.max(
        1,
        Math.ceil((newest - oldest) / (1000 * 60 * 60 * 24)) + 1
      );
    }

    const averageDailyExpense =
      totalExpense > 0 ? Math.round(totalExpense / periodDays) : 0;

    // 3. Xây dựng danh sách cơ cấu tỷ trọng theo Danh mục (Category Breakdown)
    const expenseByCategory: CategoryBreakdownItem[] = Array.from(
      expenseMap.values()
    )
      .map((item) => {
        const roundedAmount = Math.round(item.amount * 100) / 100;
        const percentage =
          totalExpense > 0
            ? Math.round((roundedAmount / totalExpense) * 10000) / 100
            : 0;
        return {
          ...item,
          amount: roundedAmount,
          percentage,
        };
      })
      .sort((a, b) => b.amount - a.amount);

    const incomeByCategory: CategoryBreakdownItem[] = Array.from(
      incomeMap.values()
    )
      .map((item) => {
        const roundedAmount = Math.round(item.amount * 100) / 100;
        const percentage =
          totalIncome > 0
            ? Math.round((roundedAmount / totalIncome) * 10000) / 100
            : 0;
        return {
          ...item,
          amount: roundedAmount,
          percentage,
        };
      })
      .sort((a, b) => b.amount - a.amount);

    // 4. Xây dựng biểu đồ xu hướng dòng tiền theo tháng (Monthly Trend)
    const anchorDate = endFilter ? new Date(endFilter) : new Date();
    const monthlyBuckets = new Map<string, MonthlyTrendItem>();

    for (let i = monthsCount - 1; i >= 0; i--) {
      const d = new Date(
        anchorDate.getFullYear(),
        anchorDate.getMonth() - i,
        1
      );
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const shortYear = String(y).slice(-2);
      const monthKey = `${y}-${m}`;

      monthlyBuckets.set(monthKey, {
        monthKey,
        label: `Thg ${m}/${y}`,
        shortLabel: `T${m}/${shortYear}`,
        income: 0,
        expense: 0,
        net: 0,
        transactionCount: 0,
      });
    }

    for (const tx of userTransactions) {
      const txDate = new Date(tx.date);
      const y = txDate.getFullYear();
      const m = String(txDate.getMonth() + 1).padStart(2, '0');
      const monthKey = `${y}-${m}`;

      const bucket = monthlyBuckets.get(monthKey);
      if (bucket) {
        const numericAmount = Number(tx.amount);
        if (tx.type === 'INCOME') {
          bucket.income = Math.round((bucket.income + numericAmount) * 100) / 100;
        } else {
          bucket.expense =
            Math.round((bucket.expense + numericAmount) * 100) / 100;
        }
        bucket.net = Math.round((bucket.income - bucket.expense) * 100) / 100;
        bucket.transactionCount += 1;
      }
    }

    const monthlyTrend: MonthlyTrendItem[] = Array.from(
      monthlyBuckets.values()
    );

    // 5. Phân tích & Cảnh báo Ngân sách (Budget Analysis)
    const usagePercentage =
      budgetLimit > 0
        ? Math.round((totalExpense / budgetLimit) * 10000) / 100
        : 0;
    const remainingBudget = Math.max(
      0,
      Math.round((budgetLimit - totalExpense) * 100) / 100
    );
    const exceededAmount =
      totalExpense > budgetLimit
        ? Math.round((totalExpense - budgetLimit) * 100) / 100
        : 0;

    let budgetLevel: 'SAFE' | 'WARNING' | 'DANGER' = 'SAFE';
    let budgetMessage =
      'Chi tiêu của bạn đang nằm trong vùng an toàn so với hạn mức ngân sách đã đặt.';

    if (totalExpense > budgetLimit) {
      budgetLevel = 'DANGER';
      budgetMessage = `Cảnh báo: Tổng chi tiêu đã vượt hạn mức ngân sách (${usagePercentage}%). Hãy cân nhắc cắt giảm các khoản chi không thiết yếu.`;
    } else if (totalIncome > 0 && totalExpense > totalIncome) {
      budgetLevel = 'DANGER';
      budgetMessage =
        'Cảnh báo: Tổng chi tiêu trong kỳ đang lớn hơn tổng thu nhập (dòng tiền âm). Cần rà soát lại kế hoạch chi tiêu.';
    } else if (usagePercentage >= 80) {
      budgetLevel = 'WARNING';
      budgetMessage = `Lưu ý: Bạn đã sử dụng ${usagePercentage}% hạn mức ngân sách. Hãy kiểm soát chặt các giao dịch phát sinh sắp tới.`;
    }

    const topExpenseCategory =
      expenseByCategory.length > 0 ? expenseByCategory[0] : null;

    return NextResponse.json(
      {
        overview: {
          totalIncome,
          totalExpense,
          netBalance,
          savingsRate,
          transactionCount: periodTransactions.length,
          averageDailyExpense,
          periodDays,
        },
        categoryBreakdown: {
          expenseByCategory,
          incomeByCategory,
        },
        monthlyTrend,
        budgetStatus: {
          budgetLimit,
          usedAmount: totalExpense,
          remainingBudget,
          exceededAmount,
          usagePercentage,
          level: budgetLevel,
          message: budgetMessage,
          topExpenseCategory,
        },
        transactions: normalizedPeriodTransactions,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[API_REPORTS_GET_ERROR]:', error);
    return NextResponse.json(
      { error: 'Không thể tải dữ liệu báo cáo thống kê. Vui lòng thử lại sau.' },
      { status: 500 }
    );
  }
}
