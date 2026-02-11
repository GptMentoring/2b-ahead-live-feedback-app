
import { Response, Answer, NPSBreakdown, ChartDataPoint } from '../types';

export const utils = {
  // ============================================
  // DATE & TIME FORMATTING
  // ============================================

  formatDate(timestamp: number): string {
    const date = new Date(timestamp);
    return date.toLocaleDateString('de-DE', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  },

  formatTime(timestamp: number): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('de-DE', {
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  formatDateTime(timestamp: number): string {
    const date = new Date(timestamp);
    return date.toLocaleString('de-DE', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  formatDateTimeFull(timestamp: number): string {
    const date = new Date(timestamp);
    return date.toLocaleString('de-DE', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  getRelativeTime(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) {
      return 'Gerade eben';
    } else if (minutes < 60) {
      return `vor ${minutes} ${minutes === 1 ? 'Minute' : 'Minuten'}`;
    } else if (hours < 24) {
      return `vor ${hours} ${hours === 1 ? 'Stunde' : 'Stunden'}`;
    } else if (days < 7) {
      return `vor ${days} ${days === 1 ? 'Tag' : 'Tagen'}`;
    } else {
      return this.formatDate(timestamp);
    }
  },

  getDuration(startTime: number, endTime: number): string {
    const diff = endTime - startTime;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      const remainingMinutes = minutes % 60;
      return `${hours}h ${remainingMinutes}min`;
    } else if (minutes > 0) {
      return `${minutes} min`;
    } else {
      return `${seconds} sec`;
    }
  },

  // ============================================
  // STATISTICS CALCULATIONS
  // ============================================

  calculateAverage(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    const sum = numbers.reduce((acc, num) => acc + num, 0);
    return sum / numbers.length;
  },

  calculateMedian(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    const sorted = [...numbers].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);

    if (sorted.length % 2 === 0) {
      return (sorted[middle - 1] + sorted[middle]) / 2;
    }
    return sorted[middle];
  },

  calculateMode(numbers: number[]): number {
    if (numbers.length === 0) return 0;

    const frequency: Record<number, number> = {};
    let maxFreq = 0;
    let mode = numbers[0];

    numbers.forEach(num => {
      frequency[num] = (frequency[num] || 0) + 1;
      if (frequency[num] > maxFreq) {
        maxFreq = frequency[num];
        mode = num;
      }
    });

    return mode;
  },

  calculateStandardDeviation(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    const avg = this.calculateAverage(numbers);
    const squareDiffs = numbers.map(num => Math.pow(num - avg, 2));
    const avgSquareDiff = this.calculateAverage(squareDiffs);
    return Math.sqrt(avgSquareDiff);
  },

  calculatePercentage(part: number, total: number): number {
    if (total === 0) return 0;
    return (part / total) * 100;
  },

  // ============================================
  // NPS CALCULATIONS
  // ============================================

  calculateNPS(scores: number[]): NPSBreakdown {
    if (scores.length === 0) {
      return {
        promoters: 0,
        passives: 0,
        detractors: 0,
        score: 0
      };
    }

    const promoters = scores.filter(s => s >= 9 && s <= 10).length;
    const passives = scores.filter(s => s >= 7 && s <= 8).length;
    const detractors = scores.filter(s => s >= 0 && s <= 6).length;

    const total = scores.length;
    const promoterPercentage = (promoters / total) * 100;
    const detractorPercentage = (detractors / total) * 100;
    const npsScore = Math.round(promoterPercentage - detractorPercentage);

    return {
      promoters,
      passives,
      detractors,
      score: npsScore
    };
  },

  getNPSLabel(score: number): string {
    if (score >= 70) return 'Exzellent';
    if (score >= 50) return 'Sehr gut';
    if (score >= 30) return 'Gut';
    if (score >= 0) return 'Verbesserungswürdig';
    return 'Kritisch';
  },

  getNPSColor(score: number): string {
    if (score >= 70) return '#22c55e'; // green-500
    if (score >= 50) return '#84cc16'; // lime-500
    if (score >= 30) return '#eab308'; // yellow-500
    if (score >= 0) return '#f97316'; // orange-500
    return '#ef4444'; // red-500
  },

  // ============================================
  // CHART DATA GENERATION
  // ============================================

  generateChartData(
    responses: Response[],
    questionId: string,
    questionType: string
  ): ChartDataPoint[] {
    const answers = responses
      .map(r => r.answers.find(a => a.questionId === questionId))
      .filter(a => a !== undefined);

    if (questionType === 'multiple_choice') {
      const frequency: Record<string, number> = {};
      answers.forEach(answer => {
        const value = answer!.value as string;
        frequency[value] = (frequency[value] || 0) + 1;
      });

      return Object.entries(frequency).map(([name, value]) => ({
        name,
        value,
        percentage: this.calculatePercentage(value, answers.length)
      }));
    }

    if (questionType === 'scale' || questionType === 'nps') {
      const scaleValues: Record<number, number> = {};
      answers.forEach(answer => {
        const value = answer!.value as number;
        scaleValues[value] = (scaleValues[value] || 0) + 1;
      });

      return Object.entries(scaleValues)
        .map(([name, value]) => ({
          name,
          value,
          percentage: this.calculatePercentage(value, answers.length)
        }))
        .sort((a, b) => Number(a.name) - Number(b.name));
    }

    if (questionType === 'emoji_rating') {
      const emojiFrequency: Record<string, number> = {};
      answers.forEach(answer => {
        const value = answer!.value as string;
        emojiFrequency[value] = (emojiFrequency[value] || 0) + 1;
      });

      return Object.entries(emojiFrequency).map(([name, value]) => ({
        name,
        value,
        percentage: this.calculatePercentage(value, answers.length)
      }));
    }

    return [];
  },

  // ============================================
  // VALIDATION HELPERS
  // ============================================

  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  validateAccessCode(code: string): boolean {
    return /^\d{6}$/.test(code);
  },

  validateUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },

  isValidNumber(value: any, min?: number, max?: number): boolean {
    const num = Number(value);
    if (isNaN(num)) return false;
    if (min !== undefined && num < min) return false;
    if (max !== undefined && num > max) return false;
    return true;
  },

  // ============================================
  // BROWSER & DEVICE DETECTION
  // ============================================

  detectBrowser(): string {
    const userAgent = navigator.userAgent;

    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Chrome') && !userAgent.includes('Edge')) return 'Chrome';
    if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    if (userAgent.includes('Opera') || userAgent.includes('OPR')) return 'Opera';

    return 'Unknown';
  },

  detectDevice(): string {
    const userAgent = navigator.userAgent;

    if (/Android/i.test(userAgent)) return 'Android';
    if (/iPhone|iPad|iPod/i.test(userAgent)) return 'iOS';
    if (/Windows/i.test(userAgent)) return 'Windows';
    if (/Mac/i.test(userAgent)) return 'Mac';
    if (/Linux/i.test(userAgent)) return 'Linux';

    return 'Unknown';
  },

  isMobile(): boolean {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  },

  isTablet(): boolean {
    const userAgent = navigator.userAgent;
    return /iPad|Android(?!.*Mobile)/i.test(userAgent);
  },

  getDeviceType(): 'mobile' | 'tablet' | 'desktop' {
    if (this.isMobile()) return 'mobile';
    if (this.isTablet()) return 'tablet';
    return 'desktop';
  },

  getMetadata() {
    return {
      browser: this.detectBrowser(),
      device: this.detectDevice(),
      userAgent: navigator.userAgent
    };
  },

  // ============================================
  // STRING UTILITIES
  // ============================================

  truncate(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  },

  capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
  },

  slugify(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  },

  generateId(prefix: string = 'id'): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },

  // ============================================
  // ARRAY UTILITIES
  // ============================================

  unique<T>(array: T[]): T[] {
    return [...new Set(array)];
  },

  groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
    return array.reduce((result, item) => {
      const groupKey = String(item[key]);
      if (!result[groupKey]) {
        result[groupKey] = [];
      }
      result[groupKey].push(item);
      return result;
    }, {} as Record<string, T[]>);
  },

  sortBy<T>(array: T[], key: keyof T, order: 'asc' | 'desc' = 'asc'): T[] {
    return [...array].sort((a, b) => {
      const aVal = a[key];
      const bVal = b[key];

      if (aVal < bVal) return order === 'asc' ? -1 : 1;
      if (aVal > bVal) return order === 'asc' ? 1 : -1;
      return 0;
    });
  },

  shuffle<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  },

  // ============================================
  // NUMBER FORMATTING
  // ============================================

  formatNumber(num: number, decimals: number = 0): string {
    return num.toLocaleString('de-DE', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  },

  formatPercentage(value: number, decimals: number = 1): string {
    return `${value.toFixed(decimals)}%`;
  },

  // ============================================
  // COLOR UTILITIES
  // ============================================

  getSentimentColor(sentiment: 'positive' | 'neutral' | 'negative'): string {
    const colors = {
      positive: '#22c55e', // green-500
      neutral: '#94a3b8', // slate-400
      negative: '#ef4444'  // red-500
    };
    return colors[sentiment];
  },

  getScaleColor(value: number, min: number, max: number): string {
    const percentage = ((value - min) / (max - min)) * 100;

    if (percentage >= 80) return '#22c55e'; // green-500
    if (percentage >= 60) return '#84cc16'; // lime-500
    if (percentage >= 40) return '#eab308'; // yellow-500
    if (percentage >= 20) return '#f97316'; // orange-500
    return '#ef4444'; // red-500
  },

  // ============================================
  // LOCAL STORAGE HELPERS
  // ============================================

  saveToLocalStorage(key: string, value: any): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  },

  getFromLocalStorage<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return null;
    }
  },

  removeFromLocalStorage(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  },

  // ============================================
  // DEBOUNCE & THROTTLE
  // ============================================

  debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: NodeJS.Timeout | null = null;

    return function (this: any, ...args: Parameters<T>) {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  },

  throttle<T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): (...args: Parameters<T>) => void {
    let inThrottle: boolean = false;

    return function (this: any, ...args: Parameters<T>) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  }
};

export default utils;
