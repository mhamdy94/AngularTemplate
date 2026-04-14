import { SenderNameStatus } from '../enums/sender-name.enums';
import { AnyValue } from '../models/value-types.model';

export type SenderNameStatusSlug =
  | 'active'
  | 'waiting-approval'
  | 'approved'
  | 'under-citc-review'
  | 'rejected'
  | 'expired'
  | '';

export function senderNameStatusSlug(value: AnyValue): SenderNameStatusSlug {
  if (value === SenderNameStatus.Active) return 'active';
  if (value === SenderNameStatus.WaitingApproval) return 'waiting-approval';
  if (value === SenderNameStatus.Approved) return 'approved';
  if (value === SenderNameStatus.UnderCitcReview) return 'under-citc-review';
  if (value === SenderNameStatus.Rejected) return 'rejected';
  if (value === SenderNameStatus.Expired) return 'expired';

  const num: number = Number(value);
  if (Number.isFinite(num)) {
    if (num === SenderNameStatus.Active) return 'active';
    if (num === SenderNameStatus.WaitingApproval) return 'waiting-approval';
    if (num === SenderNameStatus.Approved) return 'approved';
    if (num === SenderNameStatus.UnderCitcReview) return 'under-citc-review';
    if (num === SenderNameStatus.Rejected) return 'rejected';
    if (num === SenderNameStatus.Expired) return 'expired';
  }

  const v: string = String(value ?? '')
    .trim()
    .toLowerCase();
  if (!v) return '';

  if (v === 'active') return 'active';

  if (v === 'waitingapproval' || v === 'waiting_approval' || v === 'waiting approval')
    return 'waiting-approval';
  if (
    v === 'pending' ||
    v === 'pendingapproval' ||
    v === 'pending_approval' ||
    v === 'pending approval'
  )
    return 'waiting-approval';

  if (v === 'approved') return 'approved';

  if (
    v === 'undercitcreview' ||
    v === 'under_citc_review' ||
    v === 'under-citc-review' ||
    v === 'under citc review'
  )
    return 'under-citc-review';

  if (v === 'rejected') return 'rejected';
  if (v === 'expired') return 'expired';

  return '';
}

export type SenderNameStatusLabelKey =
  | 'senderNames.filters.status.active'
  | 'senderNames.filters.status.waitingApproval'
  | 'senderNames.filters.status.approved'
  | 'senderNames.filters.status.underCitcReview'
  | 'senderNames.filters.status.rejected'
  | 'senderNames.filters.status.expired'
  | '';

export function senderNameStatusLabelKeyFromSlug(
  slug: SenderNameStatusSlug,
): SenderNameStatusLabelKey {
  if (slug === 'active') return 'senderNames.filters.status.active';
  if (slug === 'waiting-approval') return 'senderNames.filters.status.waitingApproval';
  if (slug === 'approved') return 'senderNames.filters.status.approved';
  if (slug === 'under-citc-review') return 'senderNames.filters.status.underCitcReview';
  if (slug === 'rejected') return 'senderNames.filters.status.rejected';
  if (slug === 'expired') return 'senderNames.filters.status.expired';
  return '';
}

export function senderNameStatusLabelKey(value: AnyValue): SenderNameStatusLabelKey {
  return senderNameStatusLabelKeyFromSlug(senderNameStatusSlug(value));
}

export function isSenderNameUnderCitcReview(value: AnyValue): boolean {
  return senderNameStatusSlug(value) === 'under-citc-review';
}
