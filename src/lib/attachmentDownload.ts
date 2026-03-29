import type { KnowledgeAttachment } from '@/types'

/** メモ列の JSON 形式 */
export function encodeAttachmentPayload(mimeType: string, base64: string): string {
  return JSON.stringify({
    mime: mimeType || 'application/octet-stream',
    b64: base64,
  })
}

export function parseAttachmentMemo(raw: unknown): {
  mimeType?: string
  contentBase64?: string
} {
  if (raw == null || raw === '') return {}
  const s = String(raw).trim()
  if (!s) return {}
  try {
    const o = JSON.parse(s) as { mime?: string; b64?: string }
    if (o && typeof o.b64 === 'string' && o.b64.length > 0) {
      return { mimeType: o.mime, contentBase64: o.b64 }
    }
  } catch {
    return { contentBase64: s }
  }
  return {}
}

const MAX_MEMO_CHARS = 950_000

export function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader()
    fr.onload = () => {
      const r = fr.result as string
      const base64 = r.includes(',') ? (r.split(',')[1] ?? '') : r
      resolve(base64)
    }
    fr.onerror = () => reject(new Error('ファイルの読み込みに失敗しました'))
    fr.readAsDataURL(file)
  })
}

export async function assertAttachmentPayloadFits(file: File): Promise<string> {
  const b64 = await readFileAsBase64(file)
  const payload = encodeAttachmentPayload(file.type || 'application/octet-stream', b64)
  if (payload.length > MAX_MEMO_CHARS) {
    throw new Error(
      '添付が大きすぎます。メモ列の上限に近いため、ファイルを分割するかサイズを小さくしてください。'
    )
  }
  return payload
}

export function downloadKnowledgeAttachment(att: KnowledgeAttachment): void {
  if (!att.contentBase64) {
    window.alert(
      'ファイル内容が Dataverse に保存されていません。テーブル KnowledgeAttachment にメモ列「cr35d_attachmentcontent」を追加し、本アプリを再デプロイしてください。'
    )
    return
  }
  const mime = att.mimeType || 'application/octet-stream'
  let binary: string
  try {
    binary = atob(att.contentBase64)
  } catch {
    window.alert('保存データの形式が不正です。')
    return
  }
  const blob = new Blob([binary], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = att.attachmentName || 'download'
  a.rel = 'noopener'
  a.click()
  URL.revokeObjectURL(url)
}
