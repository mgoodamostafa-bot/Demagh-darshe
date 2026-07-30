import { AIErrorCode, AIErrorDetail, AIProviderId } from '../types/ai';

export class AIError extends Error {
  public readonly code: AIErrorCode;
  public readonly provider: AIProviderId;
  public readonly rawError?: any;
  public readonly retryable: boolean;
  public readonly messageEn: string;
  public readonly messageAr: string;

  constructor(detail: AIErrorDetail) {
    super(detail.messageEn);
    this.name = 'AIError';
    this.code = detail.code;
    this.provider = detail.provider;
    this.rawError = detail.rawError;
    this.retryable = detail.retryable;
    this.messageEn = detail.messageEn;
    this.messageAr = detail.messageAr;
  }

  public static create(
    code: AIErrorCode,
    provider: AIProviderId,
    customEn?: string,
    customAr?: string,
    rawError?: any
  ): AIError {
    const errorMap: Record<AIErrorCode, { en: string; ar: string; retryable: boolean }> = {
      NO_INTERNET: {
        en: 'Network disconnected. Please check your internet connection.',
        ar: 'لا يوجد اتصال بالإنترنت. يرجى التحقق من الشبكة.',
        retryable: true,
      },
      TIMEOUT: {
        en: 'AI Request timed out. Retrying automatically...',
        ar: 'انتهت مهلة طلب الذكاء الاصطناعي. إعادة المحاولة تلقائياً...',
        retryable: true,
      },
      INVALID_API_KEY: {
        en: 'Invalid or expired API key. Please check your AI Settings.',
        ar: 'مفتاح API غير صالحة أو منتهي. يرجى مراجعة إعدادات الذكاء الاصطناعي.',
        retryable: false,
      },
      PROVIDER_UNAVAILABLE: {
        en: 'Provider is currently unavailable. Switching to fallback provider.',
        ar: 'مزود الخدمة غير متاح حالياً. التبديل إلى المزود الاحتياطي.',
        retryable: true,
      },
      RATE_LIMIT: {
        en: 'Rate limit exceeded. Please wait a moment before trying again.',
        ar: 'تم تجاوز حد الطلبات المسموح. يرجى الانتظار قليلاً.',
        retryable: true,
      },
      MODEL_UNAVAILABLE: {
        en: 'Requested model is currently unavailable for this provider.',
        ar: 'النموذج المطلوب غير متاح حالياً لدى هذا المزود.',
        retryable: false,
      },
      UNKNOWN_ERROR: {
        en: 'An unexpected AI engine error occurred.',
        ar: 'حدث خطأ غير متوقع في محرك الذكاء الاصطناعي.',
        retryable: true,
      },
      CANCELLED: {
        en: 'AI Request was cancelled by the user.',
        ar: 'تم إلغاء الطلب بواسطة المستخدم.',
        retryable: false,
      },
      AI_DISABLED: {
        en: 'AI Operating System is currently disabled in Settings.',
        ar: 'نظام الذكاء الاصطناعي معطل حالياً من الإعدادات.',
        retryable: false,
      },
    };

    const info = errorMap[code] || errorMap.UNKNOWN_ERROR;

    return new AIError({
      code,
      provider,
      messageEn: customEn || info.en,
      messageAr: customAr || info.ar,
      retryable: info.retryable,
      rawError,
    });
  }
}
