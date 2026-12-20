import { OrderStatus } from '@wedding/shared-types';
import { ORDER_STATUS_LABELS } from '@wedding/shared-utils';
import { Badge, type BadgeProps } from './Badge';

export interface StatusBadgeProps {
  status: OrderStatus;
  locale?: 'en' | 'hi';
}

const statusToneMap: Record<OrderStatus, NonNullable<BadgeProps['tone']>> = {
  [OrderStatus.SUBMITTED]: 'info',
  [OrderStatus.IN_REVIEW]: 'info',
  [OrderStatus.BUILDING]: 'gold',
  [OrderStatus.READY_FOR_REVIEW]: 'warning',
  [OrderStatus.PAYMENT_PENDING]: 'warning',
  [OrderStatus.COMPLETED]: 'success',
  [OrderStatus.CHANGES_REQUESTED]: 'danger',
  [OrderStatus.ON_HOLD]: 'neutral',
  [OrderStatus.CANCELLED]: 'danger',
};

export function StatusBadge({ status, locale = 'en' }: StatusBadgeProps) {
  return <Badge tone={statusToneMap[status]}>{ORDER_STATUS_LABELS[status][locale]}</Badge>;
}
