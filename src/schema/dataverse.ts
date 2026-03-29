/**
 * Dataverse スキーマ定数（solution: knowledgehub_4 / publisher prefix: new）
 * 参照: customizations.xml（エクスポートしたソリューション）
 */

/** Web API エンティティセット名 */
export const EntitySet = {
  knowledgeCategory: 'new_knowledgecategories',
  knowledgeItem: 'new_knowledgeitems',
  knowledgeAttachment: 'new_knowledgeattachments',
} as const

/** テーブル論理名 */
export const Table = {
  knowledgeCategory: 'new_knowledgecategory',
  knowledgeItem: 'new_knowledgeitem',
  knowledgeAttachment: 'new_knowledgeattachment',
} as const

/** KnowledgeCategory 列（論理名） */
export const KnowledgeCategoryField = {
  id: 'new_knowledgecategoryid',
  categoryName: 'new_categoryname',
  sortOrder: 'new_sortorder',
  isActive: 'new_isactive',
  categoryDescription: 'new_categorydescription',
  colorToken: 'new_colortoken',
} as const

/** KnowledgeItem 列（論理名） */
export const KnowledgeItemField = {
  id: 'new_knowledgeitemid',
  /** 主列（表示名ラベルは cr35d_title） */
  noteTitle: 'new_notetitle',
  knowledgeDate: 'new_knowledgedate',
  /** KnowledgeCategory への Lookup（必須） */
  knowledgeCategory: 'new_knowledgecategory',
  bodyHtml: 'new_bodyhtml',
  /** 表示名ラベルは cr35d_bodyplain */
  bodyPlaintext: 'new_bodyplaintext',
  authorDisplayName: 'new_authordisplayname',
  authorEmail: 'new_authoremail',
  publishState: 'new_publishstate',
  hiddenReason: 'new_hiddenreason',
  lastUpdatedAt: 'new_lastupdatedat',
  createdOn: 'createdon',
  modifiedOn: 'modifiedon',
} as const

/** KnowledgeAttachment 列（論理名） */
export const KnowledgeAttachmentField = {
  id: 'new_knowledgeattachmentid',
  attachmentName: 'new_attachmentname',
  /** メモ列: JSON `{ "mime": string, "b64": string }` でファイル本体を保持（論理名は環境の publisher 接頭辞に合わせる） */
  attachmentContent: 'cr35d_attachmentcontent',
  knowledgeItem: 'new_knowledgeitem',
  displayOrder: 'new_displayorder',
  isActive: 'new_isactive',
} as const

/**
 * new_publishstate（オプションセット）の値
 * customizations.xml: option value 0/1/2
 */
export const PublishStateOption = {
  Published: 0,
  Draft: 1,
  Hidden: 2,
} as const

export type PublishStateOptionValue =
  (typeof PublishStateOption)[keyof typeof PublishStateOption]

const labelToOption: Record<string, PublishStateOptionValue> = {
  Published: PublishStateOption.Published,
  Draft: PublishStateOption.Draft,
  Hidden: PublishStateOption.Hidden,
}

const optionToLabel: Record<PublishStateOptionValue, 'Published' | 'Draft' | 'Hidden'> = {
  0: 'Published',
  1: 'Draft',
  2: 'Hidden',
}

export function publishStateLabelToOption(
  label: 'Published' | 'Draft' | 'Hidden'
): PublishStateOptionValue {
  return labelToOption[label]
}

export function publishStateOptionToLabel(
  value: PublishStateOptionValue | null | undefined
): 'Published' | 'Draft' | 'Hidden' | undefined {
  if (value === null || value === undefined) return undefined
  return optionToLabel[value]
}

/** ナビゲーションプロパティ名（リレーションシップ） */
export const NavigationProperty = {
  knowledgeItemToCategory: 'new_knowledgeitem_KnowledgeCategory_new_knowledgecategory',
  attachmentToKnowledgeItem: 'new_knowledgeattachment_KnowledgeItem_new_knowledgeitem',
} as const

/**
 * OData Create/Update で Lookup を設定するときのプロパティ名（属性論理名の小文字ではない）。
 * @see src/generated/models/New_knowledgeitemsModel.ts など
 */
export const ODataLookupNavigation = {
  itemToCategory: 'new_KnowledgeCategory',
  attachmentToItem: 'new_KnowledgeItem',
} as const
