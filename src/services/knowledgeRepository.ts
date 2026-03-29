import { getClient } from '@microsoft/power-apps/data'
import { dataSourcesInfo } from '@/appschemas/dataSourcesInfo'
import type { KnowledgeAttachment, KnowledgeCategory, KnowledgeItem } from '@/types'
import {
  KnowledgeAttachmentField,
  KnowledgeCategoryField,
  KnowledgeItemField,
  ODataLookupNavigation,
  PublishStateOption,
  publishStateOptionToLabel,
} from '@/schema/dataverse'
import { assertAttachmentPayloadFits, parseAttachmentMemo } from '@/lib/attachmentDownload'
import { stripHtml } from '@/lib/utils'

/** エンティティセット名（dataSourcesInfo / retrieveMultiple の tableName と一致） */
export const Table = {
  categories: 'new_knowledgecategories',
  items: 'new_knowledgeitems',
  attachments: 'new_knowledgeattachments',
} as const

const client = getClient(dataSourcesInfo as never)

type OpResult<T> = { success: boolean; data: T; error?: { message?: string } }

function assertSuccess<T>(result: OpResult<T>, action: string): T {
  if (!result.success) {
    const msg = result.error?.message ?? `${action} に失敗しました`
    throw new Error(msg)
  }
  return result.data
}

/** 再削除・二重送信時に Dataverse が返す「レコードなし」は成功扱い */
function isAttachmentAlreadyDeletedMessage(message: string): boolean {
  const m = message.toLowerCase()
  return (
    m.includes('does not exist') ||
    m.includes('0x80040217') ||
    m.includes('存在しません')
  )
}

async function deleteAttachmentRecordSafe(recordId: string): Promise<void> {
  try {
    const del = await client.deleteRecordAsync(Table.attachments, recordId)
    if (del.success) return
    const msg = del.error?.message ?? ''
    if (isAttachmentAlreadyDeletedMessage(msg)) return
    assertSuccess(del, '添付削除')
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    if (isAttachmentAlreadyDeletedMessage(msg)) return
    throw e
  }
}

function toBool(v: unknown): boolean {
  if (typeof v === 'boolean') return v
  if (v === 1 || v === '1') return true
  return false
}

function mapCategory(r: Record<string, unknown>): KnowledgeCategory {
  return {
    id: String(r[KnowledgeCategoryField.id] ?? ''),
    categoryName: String(r[KnowledgeCategoryField.categoryName] ?? ''),
    sortOrder: Number(r[KnowledgeCategoryField.sortOrder] ?? 0),
    isActive: toBool(r[KnowledgeCategoryField.isActive]),
    categoryDescription: r[KnowledgeCategoryField.categoryDescription]
      ? String(r[KnowledgeCategoryField.categoryDescription])
      : undefined,
    colorToken: r[KnowledgeCategoryField.colorToken]
      ? String(r[KnowledgeCategoryField.colorToken])
      : undefined,
  }
}

function parseKnowledgeDate(v: unknown): string {
  if (v == null) return ''
  const s = String(v)
  if (s.length >= 10) return s.slice(0, 10)
  return s
}

function parseIso(v: unknown): string {
  if (v == null) return new Date().toISOString()
  const d = new Date(String(v))
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString()
}

function mapItem(
  r: Record<string, unknown>,
  categoryById: Map<string, KnowledgeCategory>
): KnowledgeItem {
  const id = String(r[KnowledgeItemField.id] ?? '')
  const lk =
    (r['_new_knowledgecategory_value'] as string | undefined) ||
    (r[`_${KnowledgeItemField.knowledgeCategory}_value`] as string | undefined) ||
    ''
  const cat = lk ? categoryById.get(lk) : undefined
  const rawState = Number(r[KnowledgeItemField.publishState])
  const stateNum = Number.isFinite(rawState)
    ? (rawState as KnowledgeItem['publishStateValue'])
    : PublishStateOption.Published
  const publishState = publishStateOptionToLabel(stateNum) ?? 'Published'

  return {
    id,
    title: String(r[KnowledgeItemField.noteTitle] ?? ''),
    knowledgeDate: parseKnowledgeDate(r[KnowledgeItemField.knowledgeDate]),
    categoryId: lk,
    category: cat,
    bodyHtml: String(r[KnowledgeItemField.bodyHtml] ?? ''),
    bodyPlain: r[KnowledgeItemField.bodyPlaintext]
      ? String(r[KnowledgeItemField.bodyPlaintext])
      : undefined,
    authorDisplayName: String(r[KnowledgeItemField.authorDisplayName] ?? ''),
    authorEmail: String(r[KnowledgeItemField.authorEmail] ?? ''),
    publishState,
    publishStateValue: stateNum as KnowledgeItem['publishStateValue'],
    hiddenReason: r[KnowledgeItemField.hiddenReason]
      ? String(r[KnowledgeItemField.hiddenReason])
      : undefined,
    lastUpdatedAt: parseIso(r[KnowledgeItemField.lastUpdatedAt]),
    createdOn: parseIso(r.createdon),
    modifiedOn: parseIso(r.modifiedon),
    hasAttachments: false,
  }
}

function mapAttachment(r: Record<string, unknown>): KnowledgeAttachment {
  const itemLk =
    (r['_new_knowledgeitem_value'] as string | undefined) ||
    (r[`_${KnowledgeAttachmentField.knowledgeItem}_value`] as string | undefined) ||
    ''
  const rawContent = r[KnowledgeAttachmentField.attachmentContent]
  const parsed = parseAttachmentMemo(rawContent)
  return {
    id: String(r[KnowledgeAttachmentField.id] ?? ''),
    attachmentName: String(r[KnowledgeAttachmentField.attachmentName] ?? ''),
    knowledgeItemId: itemLk,
    mimeType: parsed.mimeType,
    contentBase64: parsed.contentBase64,
    displayOrder: Number(r[KnowledgeAttachmentField.displayOrder] ?? 0),
    isActive: toBool(r[KnowledgeAttachmentField.isActive]),
  }
}

export async function fetchCategories(): Promise<KnowledgeCategory[]> {
  const result = await client.retrieveMultipleRecordsAsync<Record<string, unknown>>(
    Table.categories,
    {
      orderBy: [`${KnowledgeCategoryField.sortOrder} asc`],
    }
  )
  const rows = assertSuccess(result, 'カテゴリ取得')
  return rows.map(mapCategory)
}

export async function loadKnowledgeDataset(): Promise<{
  categories: KnowledgeCategory[]
  items: KnowledgeItem[]
  attachments: KnowledgeAttachment[]
}> {
  const categories = await fetchCategories()
  const catById = new Map(categories.map(c => [c.id, c]))
  const result = await client.retrieveMultipleRecordsAsync<Record<string, unknown>>(
    Table.items,
    {
      orderBy: [`${KnowledgeItemField.knowledgeDate} desc`],
    }
  )
  const itemRows = assertSuccess(result, 'ナレッジ取得')
  const itemsRaw = itemRows.map(r => mapItem(r, catById))

  const attResult = await client.retrieveMultipleRecordsAsync<Record<string, unknown>>(
    Table.attachments,
    {
      orderBy: [`${KnowledgeAttachmentField.displayOrder} asc`],
    }
  )
  const attRows = assertSuccess(attResult, '添付取得')
  const attachments = attRows.map(mapAttachment)

  const attByItem = new Map<string, number>()
  for (const a of attachments) {
    if (a.isActive) {
      attByItem.set(a.knowledgeItemId, (attByItem.get(a.knowledgeItemId) ?? 0) + 1)
    }
  }
  const items = itemsRaw.map(i => ({
    ...i,
    hasAttachments: (attByItem.get(i.id) ?? 0) > 0,
  }))

  return { categories, items, attachments }
}

export async function retrieveItem(id: string): Promise<KnowledgeItem | null> {
  const categories = await fetchCategories()
  const catById = new Map(categories.map(c => [c.id, c]))
  const result = await client.retrieveRecordAsync<Record<string, unknown>>(Table.items, id)
  const row = assertSuccess(result, 'ナレッジ1件取得')
  return mapItem(row, catById)
}

export type CreateKnowledgeInput = {
  title: string
  knowledgeDate: string
  categoryId: string
  bodyHtml: string
  authorDisplayName: string
  authorEmail: string
  /** 添付の実体。ファイル名は File.name を使用 */
  attachmentFiles: File[]
}

async function getMaxAttachmentOrderForItem(knowledgeItemId: string): Promise<number> {
  const result = await client.retrieveMultipleRecordsAsync<Record<string, unknown>>(
    Table.attachments,
    {
      filter: `_new_knowledgeitem_value eq ${knowledgeItemId}`,
      orderBy: [`${KnowledgeAttachmentField.displayOrder} desc`],
      top: 1,
    }
  )
  const rows = assertSuccess(result, '添付の並び取得')
  if (!rows.length) return 0
  return Number(rows[0][KnowledgeAttachmentField.displayOrder] ?? 0)
}

async function createAttachmentRow(
  knowledgeItemId: string,
  displayOrder: number,
  fileName: string,
  file: File
): Promise<void> {
  const payload = await assertAttachmentPayloadFits(file)
  const att: Record<string, unknown> = {
    [KnowledgeAttachmentField.attachmentName]: fileName,
    [`${ODataLookupNavigation.attachmentToItem}@odata.bind`]: `/new_knowledgeitems(${knowledgeItemId})`,
    [KnowledgeAttachmentField.displayOrder]: displayOrder,
    [KnowledgeAttachmentField.isActive]: true,
    [KnowledgeAttachmentField.attachmentContent]: payload,
  }
  const attRes = await client.createRecordAsync(Table.attachments, att)
  assertSuccess(attRes, '添付作成')
}

export async function createKnowledgeRecord(input: CreateKnowledgeInput): Promise<string> {
  const plain = stripHtml(input.bodyHtml)
  const body: Record<string, unknown> = {
    [KnowledgeItemField.noteTitle]: input.title,
    [KnowledgeItemField.knowledgeDate]: input.knowledgeDate,
    [`${ODataLookupNavigation.itemToCategory}@odata.bind`]: `/new_knowledgecategories(${input.categoryId})`,
    [KnowledgeItemField.bodyHtml]: input.bodyHtml,
    [KnowledgeItemField.bodyPlaintext]: plain,
    [KnowledgeItemField.authorDisplayName]: input.authorDisplayName,
    [KnowledgeItemField.authorEmail]: input.authorEmail,
    [KnowledgeItemField.publishState]: PublishStateOption.Published,
    [KnowledgeItemField.lastUpdatedAt]: new Date().toISOString(),
  }

  const result = await client.createRecordAsync<typeof body, Record<string, unknown>>(
    Table.items,
    body
  )
  const created = assertSuccess(result, 'ナレッジ作成')
  const newId = String(created[KnowledgeItemField.id] ?? '')
  if (!newId) throw new Error('作成レコードの ID を取得できませんでした')

  let order = await getMaxAttachmentOrderForItem(newId)
  for (const file of input.attachmentFiles) {
    order += 1
    await createAttachmentRow(newId, order, file.name, file)
  }

  return newId
}

export type AttachmentChanges = {
  removedIds: string[]
  newFiles: File[]
}

export type UpdateKnowledgeInput = {
  title: string
  bodyHtml: string
  /** 指定時のみ添付を同期（削除・追加） */
  attachmentChanges?: AttachmentChanges
}

export async function syncAttachmentsForKnowledgeItem(
  knowledgeItemId: string,
  changes: AttachmentChanges
): Promise<void> {
  const { removedIds, newFiles } = changes
  const uniqueRemoved = [...new Set(removedIds)]
  for (const rid of uniqueRemoved) {
    await deleteAttachmentRecordSafe(rid)
  }
  if (newFiles.length === 0) return
  let order = await getMaxAttachmentOrderForItem(knowledgeItemId)
  for (const file of newFiles) {
    order += 1
    await createAttachmentRow(knowledgeItemId, order, file.name, file)
  }
}

export async function updateKnowledgeRecord(id: string, input: UpdateKnowledgeInput): Promise<void> {
  const plain = stripHtml(input.bodyHtml)
  const changes: Record<string, unknown> = {
    [KnowledgeItemField.noteTitle]: input.title,
    [KnowledgeItemField.bodyHtml]: input.bodyHtml,
    [KnowledgeItemField.bodyPlaintext]: plain,
    [KnowledgeItemField.lastUpdatedAt]: new Date().toISOString(),
  }
  const result = await client.updateRecordAsync(Table.items, id, changes)
  assertSuccess(result, 'ナレッジ更新')
  if (input.attachmentChanges) {
    await syncAttachmentsForKnowledgeItem(id, input.attachmentChanges)
  }
}

export async function softDeleteKnowledgeRecord(id: string, reason?: string): Promise<void> {
  const changes: Record<string, unknown> = {
    [KnowledgeItemField.publishState]: PublishStateOption.Hidden,
    [KnowledgeItemField.hiddenReason]: reason ?? '',
    [KnowledgeItemField.lastUpdatedAt]: new Date().toISOString(),
  }
  const result = await client.updateRecordAsync(Table.items, id, changes)
  assertSuccess(result, 'ナレッジ非表示')
}
