import { format, parseISO, isAfter, isBefore, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const formatPercent = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(value / 100);
};

export const formatPercentDirect = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(value);
};

export const formatDate = (date: string | Date, formatString = 'dd/MM/yyyy'): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, formatString, { locale: ptBR });
};

export const formatDateTime = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'dd/MM/yyyy HH:mm', { locale: ptBR });
};

export const formatMesAno = (mes: number, ano: number): string => {
  const date = new Date(ano, mes - 1, 1);
  return format(date, 'MMMM/yyyy', { locale: ptBR });
};

export const formatMesAnoAbrev = (mes: number, ano: number): string => {
  const date = new Date(ano, mes - 1, 1);
  return format(date, 'MMM/yy', { locale: ptBR });
};

export const parseDateString = (dateString: string): Date => {
  // Se já estiver no formato ISO, parse direto
  if (dateString.includes('T') || dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return parseISO(dateString);
  }
  
  // Se estiver no formato dd/mm/yyyy, converter para ISO
  const [day, month, year] = dateString.split('/');
  if (day && month && year) {
    return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  }
  
  throw new Error('Formato de data inválido');
};

export const formatDateForInput = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'yyyy-MM-dd');
};

export const isDateInPast = (date: string): boolean => {
  const dateObj = parseDateString(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return isBefore(dateObj, today);
};

export const isDateToday = (date: string): boolean => {
  const dateObj = parseDateString(date);
  const today = new Date();
  return format(dateObj, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');
};

export const isDateInFuture = (date: string): boolean => {
  const dateObj = parseDateString(date);
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return isAfter(dateObj, today);
};

export const addDaysToDate = (date: string | Date, days: number): string => {
  const dateObj = typeof date === 'string' ? parseDateString(date) : date;
  const newDate = addDays(dateObj, days);
  return format(newDate, 'yyyy-MM-dd');
};

export const getCurrentDateISO = (): string => {
  return format(new Date(), 'yyyy-MM-dd');
};

export const getCurrentDateTimeISO = (): string => {
  return new Date().toISOString();
};

export const getCompetenciaAtual = (): { mes: number; ano: number } => {
  const now = new Date();
  return {
    mes: now.getMonth() + 1,
    ano: now.getFullYear(),
  };
};

export const getCompetenciaId = (mes: number, ano: number): string => {
  return `${ano}-${mes.toString().padStart(2, '0')}`;
};

export const parseCompetenciaId = (id: string): { mes: number; ano: number } => {
  const [ano, mes] = id.split('-');
  return {
    mes: parseInt(mes),
    ano: parseInt(ano),
  };
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const isValidFileType = (file: File, allowedTypes: string[]): boolean => {
  return allowedTypes.includes(file.type);
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Validadores de formulário
export const validateCurrency = (value: string): boolean => {
  const cleanValue = value.replace(/[^\d,.-]/g, '');
  const numericValue = parseFloat(cleanValue.replace(',', '.'));
  return !isNaN(numericValue) && numericValue >= 0;
};

export const parseCurrencyString = (value: string): number => {
  if (!value) return 0;
  
  // Remove todos os caracteres exceto dígitos, vírgula e ponto
  const cleanValue = value.replace(/[^\d,.-]/g, '');
  
  // Se tiver vírgula, assume que é o separador decimal brasileiro
  if (cleanValue.includes(',')) {
    const parts = cleanValue.split(',');
    if (parts.length === 2) {
      const integerPart = parts[0].replace(/\./g, ''); // Remove pontos como separadores de milhar
      const decimalPart = parts[1];
      return parseFloat(`${integerPart}.${decimalPart}`);
    }
  }
  
  // Senão, assume formato americano
  return parseFloat(cleanValue);
};

export const formatCurrencyInput = (value: string): string => {
  const numericValue = parseCurrencyString(value);
  if (isNaN(numericValue)) return '';
  
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericValue);
};
