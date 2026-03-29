import type { PublishStateOptionValue } from '@/schema/dataverse'

/**
 * UI / アプリ層の公開状態（Dataverse new_publishstate オプションと対応）
 * @see PublishStateOption in schema/dataverse.ts
 */
export type PublishState = 'Published' | 'Draft' | 'Hidden'

export interface KnowledgeCategory {
  id: string
  categoryName: string
  sortOrder: number
  isActive: boolean
  /** Dataverse: new_categorydescription */
  categoryDescription?: string
  colorToken?: string
}

export interface KnowledgeItem {
  id: string
  /** Dataverse 主列: new_notetitle（表示ラベル cr35d_title） */
  title: string
  knowledgeDate: string
  /** カテゴリ参照（UI 用内部 ID）。Dataverse では new_knowledgecategory（Lookup GUID） */
  categoryId: string
  category?: KnowledgeCategory
  bodyHtml: string
  /** Dataverse: new_bodyplaintext（表示ラベル cr35d_bodyplain） */
  bodyPlain?: string
  authorDisplayName: string
  authorEmail: string
  publishState: PublishState
  /** Dataverse の数値（読み取り専用・API マッピング用） */
  publishStateValue?: PublishStateOptionValue
  hiddenReason?: string
  lastUpdatedAt: string
  createdOn: string
  modifiedOn: string
  hasAttachments?: boolean
}

export interface KnowledgeAttachment {
  id: string
  attachmentName: string
  knowledgeItemId: string
  /** Dataverse メモ列 cr35d_attachmentcontent から復元（MIME） */
  mimeType?: string
  /** Base64（プレフィックスなし）。未設定ならダウンロード不可 */
  contentBase64?: string
  /** 本番 Dataverse ではファイル列は未定義の場合あり（customizations.xml 参照） */
  attachmentFile?: File | string
  displayOrder: number
  isActive: boolean
}

export interface SearchFilters {
  dateFrom?: string
  dateTo?: string
  categoryId?: string
  searchText?: string
}

export interface DashboardStats {
  publishedCount: number
  thisMonthCount: number
}

export interface CategoryDistribution {
  categoryName: string
  count: number
  colorToken?: string
}

export interface PostTrend {
  date: string
  count: number
}

export interface CurrentUser {
  displayName: string
  email: string
  id: string
}
