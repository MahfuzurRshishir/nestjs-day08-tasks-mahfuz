export interface OverallSummary {
  total: number;
  averagePerDay: number;
  daysTracked: number;
}

export interface ByCategoryItem {
  categoryId: string;
  name: string;
  total: number;
  count: number;
  percent: number;
}

export interface ByPaymentMethodItem {
  method: string;
  total: number;
}

export interface TopItem {
  expenseId: string;
  title: string;
  amount: number;
  date: string;
  categoryName?: string;
}

export interface BudgetAttachment {
  totalSpent: number;
  budgetLimit: number;
  remaining: number;
  overrun: boolean;
}

export interface ReportSummary {
  overall: OverallSummary;
  byCategory: ByCategoryItem[];
  byPaymentMethod: ByPaymentMethodItem[];
  topItems: TopItem[];
  budget: {
    overall?: BudgetAttachment;
    byCategory?: Array<{ categoryId: string; name?: string; limit: number; spent: number; remaining: number; overrun: boolean }>;
  };
  alerts?: string[];
}
