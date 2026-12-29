import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import { FIREBASE_CONFIG } from '../data/defaults';

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

export function getFirebaseServices(): { app: FirebaseApp; auth: Auth; db: Firestore } | null {
  try {
    if (!appInstance) {
      appInstance = getApps().length > 0 ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
    }
    if (!authInstance) authInstance = getAuth(appInstance);
    if (!dbInstance) dbInstance = getFirestore(appInstance);
    return { app: appInstance, auth: authInstance, db: dbInstance };
  } catch {
    return null;
  }
}

export function mapFirebaseAuthError(error: unknown): { title: string; detail: string } {
  const err = error as { code?: string; message?: string };
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return {
        title: 'صيغة البريد الإلكتروني غير صحيحة',
        detail: 'تأكد من كتابة البريد بالشكل الصحيح مثل name@domain.com دون مسافات زائدة.',
      };
    case 'auth/user-not-found':
      return {
        title: 'الحساب غير مسجل',
        detail: 'لم يتم العثور على حساب مطور بهذا البريد الإلكتروني. تحقق من البريد أو أنشئ حساباً جديداً.',
      };
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return {
        title: 'بيانات الدخول غير صحيحة',
        detail: 'البريد الإلكتروني أو كلمة المرور غير متطابقة. تحقق من الأحرف الكبيرة/الصغيرة وحاول مرة أخرى.',
      };
    case 'auth/weak-password':
      return {
        title: 'كلمة المرور ضعيفة جداً',
        detail: 'يرجى اختيار كلمة مرور مكونة من 6 أحرف أو أرقام على الأقل.',
      };
    case 'auth/email-already-in-use':
      return {
        title: 'هذا البريد مسجل مسبقاً',
        detail: 'استخدم خيار تسجيل الدخول بدلاً من إنشاء حساب جديد.',
      };
    case 'auth/too-many-requests':
      return {
        title: 'محاولات متكررة أكثر من المسموح',
        detail: 'تم تقييد الدخول مؤقتاً للحماية. انتظر بضع دقائق ثم أعد المحاولة.',
      };
    case 'auth/network-request-failed':
      return {
        title: 'فشل الاتصال بالخادم',
        detail: 'تعذر الوصول إلى خدمة التحقق. يرجى التأكد من اتصال الإنترنت والمحاولة مجدداً.',
      };
    case 'auth/operation-not-allowed':
      return {
        title: 'طريقة الدخول غير مفعلة',
        detail: 'يجب تفعيل تسجيل الدخول عبر البريد وكلمة المرور (Email/Password) في إعدادات المشروع السحابي.',
      };
    case 'auth/user-disabled':
      return {
        title: 'تم تعطيل هذا الحساب',
        detail: 'تواصل مع مسؤول النظام لإعادة تفعيل صلاحية الدخول.',
      };
    default:
      return {
        title: 'تعذر إتمام عملية الدخول',
        detail: err?.message || 'حدث خطأ غير متوقع أثناء التحقق. يرجى المحاولة لاحقاً.',
      };
  }
}

export {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
};
export type { User, Unsubscribe };
