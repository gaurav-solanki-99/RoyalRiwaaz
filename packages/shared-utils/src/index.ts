import { OrderStatus } from '@wedding/shared-types';

/** Maximum number of customer revision requests allowed per order. */
export const MAX_ORDER_REVISIONS = 2;

/** System-reserved path names disallowed as public hosted invitation slugs. */
export const RESERVED_INVITATION_SLUGS = new Set([
  'admin',
  'api',
  'auth',
  'dashboard',
  'i',
  'invitations',
  'login',
  'orders',
  'payments',
  'pricing',
  'register',
  'support',
  'templates',
]);

/** Localized English and Hindi labels for each order status. */
export const ORDER_STATUS_LABELS: Record<OrderStatus, { en: string; hi: string }> = {
  [OrderStatus.SUBMITTED]: { en: 'Submitted', hi: 'सबमिट किया गया' },
  [OrderStatus.IN_REVIEW]: { en: 'In Review', hi: 'समीक्षा में' },
  [OrderStatus.BUILDING]: { en: 'Building', hi: 'निर्माणाधीन' },
  [OrderStatus.READY_FOR_REVIEW]: { en: 'Ready for Review', hi: 'प्रीव्यू तैयार' },
  [OrderStatus.PAYMENT_PENDING]: { en: 'Payment Pending', hi: 'भुगतान शेष' },
  [OrderStatus.COMPLETED]: { en: 'Completed', hi: 'पूर्ण' },
  [OrderStatus.CHANGES_REQUESTED]: { en: 'Changes Requested', hi: 'बदलाव अनुरोधित' },
  [OrderStatus.ON_HOLD]: { en: 'On Hold', hi: 'रोका गया' },
  [OrderStatus.CANCELLED]: { en: 'Cancelled', hi: 'रद्द' },
};

/** Valid order status state-machine transitions. */
export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.SUBMITTED]: [OrderStatus.IN_REVIEW, OrderStatus.ON_HOLD, OrderStatus.CANCELLED],
  [OrderStatus.IN_REVIEW]: [OrderStatus.BUILDING, OrderStatus.ON_HOLD, OrderStatus.CANCELLED],
  [OrderStatus.BUILDING]: [OrderStatus.READY_FOR_REVIEW, OrderStatus.ON_HOLD, OrderStatus.CANCELLED],
  [OrderStatus.READY_FOR_REVIEW]: [
    OrderStatus.CHANGES_REQUESTED,
    OrderStatus.PAYMENT_PENDING,
    OrderStatus.ON_HOLD,
    OrderStatus.CANCELLED,
  ],
  [OrderStatus.CHANGES_REQUESTED]: [OrderStatus.BUILDING, OrderStatus.ON_HOLD, OrderStatus.CANCELLED],
  [OrderStatus.PAYMENT_PENDING]: [OrderStatus.COMPLETED, OrderStatus.ON_HOLD, OrderStatus.CANCELLED],
  [OrderStatus.ON_HOLD]: [
    OrderStatus.IN_REVIEW,
    OrderStatus.BUILDING,
    OrderStatus.READY_FOR_REVIEW,
    OrderStatus.PAYMENT_PENDING,
    OrderStatus.CANCELLED,
  ],
  [OrderStatus.COMPLETED]: [],
  [OrderStatus.CANCELLED]: [],
};

/** Check whether an order transition is valid under the business state machine. */
export function isValidOrderTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_STATUS_TRANSITIONS[from].includes(to);
}

/** Format an integer amount in paise as an Indian Rupee string (e.g., 149900 -> "₹1,499"). */
export function formatInrFromPaise(paise: number): string {
  const rupees = Math.round(paise / 100);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(rupees);
}

/** Create a URL-safe ASCII slug for templates or hosted wedding invitations. */
export function slugifyInvitationTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Lightweight className joiner that ignores falsy values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
