export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

export enum LanguageCode {
  EN = 'EN',
  HI = 'HI',
  BOTH = 'BOTH',
}

export enum TemplateFormat {
  WEB = 'WEB',
  VIDEO = 'VIDEO',
  PDF = 'PDF',
}

export enum OrderStatus {
  SUBMITTED = 'SUBMITTED',
  IN_REVIEW = 'IN_REVIEW',
  BUILDING = 'BUILDING',
  READY_FOR_REVIEW = 'READY_FOR_REVIEW',
  PAYMENT_PENDING = 'PAYMENT_PENDING',
  COMPLETED = 'COMPLETED',
  CHANGES_REQUESTED = 'CHANGES_REQUESTED',
  ON_HOLD = 'ON_HOLD',
  CANCELLED = 'CANCELLED',
}

export enum MediaType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  AUDIO = 'AUDIO',
  DOCUMENT = 'DOCUMENT',
}

export enum DeliverableStage {
  PREVIEW = 'PREVIEW',
  FINAL = 'FINAL',
}

export enum PaymentStatus {
  CREATED = 'CREATED',
  AUTHORIZED = 'AUTHORIZED',
  CAPTURED = 'CAPTURED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export enum TicketStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

export enum RevisionStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  REJECTED = 'REJECTED',
}

export enum DeliverableStatus {
  DRAFT = 'DRAFT',
  PREVIEW_READY = 'PREVIEW_READY',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum NotificationChannel {
  IN_APP = 'IN_APP',
  EMAIL = 'EMAIL',
}

export type DynamicFieldType =
  | 'text'
  | 'textarea'
  | 'date'
  | 'time'
  | 'select'
  | 'url'
  | 'image'
  | 'multi_image'
  | 'audio';

export interface DynamicFieldSchema {
  key: string;
  type: DynamicFieldType;
  required: boolean;
  maxLength?: number;
  maxSizeMb?: number;
  acceptedMimeTypes?: string[];
  labelEn: string;
  labelHi: string;
  placeholderEn?: string;
  placeholderHi?: string;
  options?: Array<{ value: string; labelEn: string; labelHi: string }>;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface ApiResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta;
  timestamp: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errorCode: string;
  details?: unknown[];
  timestamp: string;
  path: string;
}

export interface AuthUserProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: UserRole;
  preferredLanguage: LanguageCode;
  isEmailVerified: boolean;
  createdAt: string;
}

export interface AuthSessionResponse {
  accessToken: string;
  user: AuthUserProfile;
}

export interface TemplateCategoryItem {
  id: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  descriptionEn?: string | null;
  descriptionHi?: string | null;
  sortOrder: number;
  isActive: boolean;
  templateCount?: number;
}

export interface TemplateSectionItem {
  id: string;
  pageId: string;
  sectionKey: string;
  sectionType: string;
  titleEn: string;
  titleHi: string;
  isRepeatable: boolean;
  maxItems?: number | null;
  fieldsSchema: DynamicFieldSchema[];
  defaultContent?: Record<string, unknown> | null;
  sortOrder: number;
}

export interface TemplatePageItem {
  id: string;
  templateId: string;
  pageKey: string;
  titleEn: string;
  titleHi: string;
  sortOrder: number;
  isEnabled: boolean;
  sections: TemplateSectionItem[];
}

export interface TemplateSummary {
  id: string;
  slug: string;
  categoryId: string;
  categorySlug: string;
  categoryNameEn?: string;
  categoryNameHi?: string;
  titleEn: string;
  titleHi: string;
  descriptionEn?: string;
  descriptionHi?: string;
  format: TemplateFormat;
  isAnimated: boolean;
  isFeatured: boolean;
  isPublished?: boolean;
  supportedLanguage: LanguageCode;
  priceInr: number;
  mrpInr?: number | null;
  thumbnailUrl: string;
  samplePreviewUrl?: string;
}

export interface TemplateDetail extends TemplateSummary {
  descriptionEn: string;
  descriptionHi: string;
  samplePreviewUrl: string;
  webThemeKey?: string | null;
  animationConfig?: Record<string, unknown> | null;
  layoutConfig?: Record<string, unknown> | null;
  themeConfig?: Record<string, unknown> | null;
  category: TemplateCategoryItem;
  pages: TemplatePageItem[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderStatusDistributionItem {
  status: OrderStatus;
  count: number;
}

export interface AdminRecentOrderItem {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  templateTitleEn: string;
  format: TemplateFormat;
  status: OrderStatus;
  amountInr: number;
  revisionCount: number;
  submittedAt: string;
}

export interface AdminRecentCustomerItem {
  id: string;
  fullName: string;
  email: string;
  preferredLanguage: LanguageCode;
  isEmailVerified: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface AdminActivityItem {
  id: string;
  orderId: string;
  orderNumber: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  changedByName: string;
  note: string | null;
  createdAt: string;
}

export interface AdminDashboardOverview {
  customerCount: number;
  templateCount: number;
  publishedTemplateCount: number;
  draftTemplateCount: number;
  orderCount: number;
  pendingOrderCount: number;
  completedOrderCount: number;
  cancelledOrderCount: number;
  successfulPaymentCount: number;
  totalRevenueInr: number;
  openSupportTicketCount: number;
  orderStatusDistribution: OrderStatusDistributionItem[];
  recentOrders: AdminRecentOrderItem[];
  recentCustomers: AdminRecentCustomerItem[];
  recentAdminActivities: AdminActivityItem[];
}

export interface OrderStatusHistoryItem {
  id: string;
  orderId: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  changedById: string;
  changedByName: string;
  changedByRole: UserRole;
  note: string | null;
  isCustomerVisible: boolean;
  createdAt: string;
}

export interface OrderRevisionDetailItem {
  id: string;
  orderId: string;
  revisionNumber: number;
  feedback: string;
  adminResponse: string | null;
  status: RevisionStatus;
  isExtra: boolean;
  isPaid: boolean;
  extraFeeInr: number | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerOrderSummaryDto {
  id: string;
  orderNumber: string;
  templateId: string;
  templateSlug: string;
  templateTitleEn: string;
  templateTitleHi: string;
  templateFormatSnapshot: TemplateFormat;
  invitationLanguage: LanguageCode;
  status: OrderStatus;
  amountInr: number;
  revisionCount: number;
  maxFreeRevisions: number;
  extraRevisionsGranted: number;
  extraRevisionPaidOnly: boolean;
  extraRevisionFeeInr: number | null;
  submittedAt: string;
  completedAt: string | null;
}

export interface CustomerOrderDetailDto extends CustomerOrderSummaryDto {
  weddingData: Record<string, unknown>;
  customerNotes: string | null;
  customerVisibleRemarks: string | null;
  invitationSlug: string | null;
  previewReady: boolean;
  paymentStatus: PaymentStatus | null;
  statusHistory: OrderStatusHistoryItem[];
  revisions: OrderRevisionDetailItem[];
}

export interface AdminOrderSummaryDto extends CustomerOrderSummaryDto {
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
}

export interface AdminOrderDetailDto extends AdminOrderSummaryDto {
  weddingData: Record<string, unknown>;
  formSchemaSnapshot: unknown;
  customerNotes: string | null;
  adminNotes: string | null;
  customerVisibleRemarks: string | null;
  invitationSlug: string | null;
  previewReady: boolean;
  paymentStatus: PaymentStatus | null;
  statusHistory: OrderStatusHistoryItem[];
  revisions: OrderRevisionDetailItem[];
}

export interface AdminOrderStatisticsDto {
  totalOrders: number;
  byStatus: OrderStatusDistributionItem[];
}

export interface StorageConfigurationStatusDto {
  configured: boolean;
  provider: 's3' | 'local';
  region: string | null;
  bucket: string | null;
  signedUrlTtlSeconds: number;
  missingVariables: string[];
}

export interface AdminDeliverableDto {
  id: string;
  orderId: string;
  orderNumber: string;
  templateId: string | null;
  stage: DeliverableStage;
  status: DeliverableStatus;
  version: number;
  format: TemplateFormat;
  publicSlug: string | null;
  webThemeKey: string | null;
  hasPreviewAsset: boolean;
  hasFinalAsset: boolean;
  originalFilename: string | null;
  mimeType: string | null;
  sizeBytes: number | null;
  previewOriginalFilename: string | null;
  previewMimeType: string | null;
  previewSizeBytes: number | null;
  webPayload: Record<string, unknown> | null;
  previewSignedUrl: string | null;
  finalSignedUrl: string | null;
  isActive: boolean;
  uploadedById: string;
  uploadedByName: string | null;
  publishedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerDeliverableAccessDto {
  id: string;
  stage: DeliverableStage;
  status: DeliverableStatus;
  version: number;
  format: TemplateFormat;
  mimeType: string | null;
  originalFilename: string | null;
  sizeBytes: number | null;
  signedUrl: string | null;
  publicUrl: string | null;
  webThemeKey: string | null;
  webPayload: Record<string, unknown> | null;
  publishedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerOrderDeliveryDto {
  orderId: string;
  orderNumber: string;
  format: TemplateFormat;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus | null;
  isPaymentVerified: boolean;
  previewAvailable: boolean;
  previewDeliverable: CustomerDeliverableAccessDto | null;
  finalUnlocked: boolean;
  lockReason: string | null;
  finalDeliverable: CustomerDeliverableAccessDto | null;
  publicSlug: string | null;
  publicInvitationUrl: string | null;
  publishedAt: string | null;
  completedAt: string | null;
}

export interface PublicWebInvitationDto {
  slug: string;
  language: LanguageCode;
  templateSlug: string;
  templateTitleEn: string;
  templateTitleHi: string;
  webThemeKey: string;
  isAnimated: boolean;
  animationConfig: Record<string, unknown> | null;
  layoutConfig: Record<string, unknown> | null;
  themeConfig: Record<string, unknown> | null;
  webPayload: Record<string, unknown>;
  publishedAt: string | null;
}

export type TaxPricingMode = 'NONE' | 'EXCLUSIVE' | 'INCLUSIVE';

export interface OrderPricingQuoteDto {
  orderId: string;
  currency: string;
  subtotalInr: number;
  gstAmountInr: number;
  taxRatePercent: number;
  taxPricingMode: TaxPricingMode;
  totalPayableInr: number;
  gstConfigured: boolean;
}

export interface CustomerPaymentAttemptDto {
  id: string;
  orderId: string;
  orderNumber: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  receipt: string | null;
  subtotalInr: number;
  gstAmountInr: number;
  taxRatePercent: number;
  taxPricingMode: TaxPricingMode;
  amountInr: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod: string | null;
  failureReason: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerOrderPaymentSummaryDto {
  orderId: string;
  orderNumber: string;
  orderStatus: OrderStatus;
  razorpayConfigured: boolean;
  razorpayMode: 'test' | 'live' | 'unconfigured';
  isPaymentVerified: boolean;
  canPay: boolean;
  payBlockedReason: string | null;
  pricing: OrderPricingQuoteDto;
  latestPayment: CustomerPaymentAttemptDto | null;
  attempts: CustomerPaymentAttemptDto[];
}

export interface PaymentCheckoutSessionDto {
  paymentId: string;
  orderId: string;
  orderNumber: string;
  razorpayOrderId: string;
  razorpayKeyId: string;
  currency: string;
  subtotalInr: number;
  gstAmountInr: number;
  taxRatePercent: number;
  taxPricingMode: TaxPricingMode;
  amountInr: number;
  receipt: string | null;
  status: PaymentStatus;
  mode: 'test' | 'live';
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
}

export interface PaymentVerifyResponseDto {
  verified: boolean;
  alreadyCaptured: boolean;
  payment: CustomerPaymentAttemptDto;
  orderStatus: OrderStatus;
  finalUnlocked: boolean;
}

export interface AdminPaymentSummaryDto {
  id: string;
  orderId: string;
  orderNumber: string;
  orderStatus: OrderStatus;
  customerId: string;
  customerName: string;
  customerEmail: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  receipt: string | null;
  subtotalInr: number;
  gstAmountInr: number;
  taxRatePercent: number;
  taxPricingMode: TaxPricingMode;
  amountInr: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod: string | null;
  failureReason: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPaymentDetailDto extends AdminPaymentSummaryDto {
  webhookEventId: string | null;
  webhookPayload: Record<string, unknown> | null;
}

export interface AdminPaymentStatusCountItem {
  status: PaymentStatus;
  count: number;
  totalAmountInr: number;
}

export interface AdminPaymentStatisticsDto {
  totalPayments: number;
  capturedCount: number;
  capturedRevenueInr: number;
  capturedGstInr: number;
  failedCount: number;
  pendingCount: number;
  byStatus: AdminPaymentStatusCountItem[];
}
