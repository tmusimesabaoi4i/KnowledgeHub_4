import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Upload, X, FileText, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DatePicker } from '@/components/ui/date-picker'
import { RichTextEditor } from '@/components/RichTextEditor'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useKnowledgeData, fetchKnowledgeItemForEdit } from '@/context/KnowledgeDataContext'
import { useCurrentUser } from '@/hooks/useCurrentUser'

interface AttachmentFile {
  id: string
  name: string
  file: File
}

export function PostKnowledge() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const editId = searchParams.get('edit')

  const { categories, createKnowledge, updateKnowledge, useMock, attachments: allAttachments, loading } =
    useKnowledgeData()
  const { currentUser, isLoading: isUserLoading } = useCurrentUser()

  const [title, setTitle] = useState('')
  const [knowledgeDate, setKnowledgeDate] = useState<Date>(new Date())
  const [categoryId, setCategoryId] = useState('')
  const [bodyHtml, setBodyHtml] = useState('')
  const [attachments, setAttachments] = useState<AttachmentFile[]>([])
  /** 編集時: 既存添付のうち削除予定のレコード ID */
  const [removedAttachmentIds, setRemovedAttachmentIds] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loadingEdit, setLoadingEdit] = useState(false)

  const existingAttachmentsForEdit = useMemo(() => {
    if (!editId) return []
    return allAttachments.filter(
      a => a.knowledgeItemId === editId && a.isActive && !removedAttachmentIds.includes(a.id)
    )
  }, [editId, allAttachments, removedAttachmentIds])

  useEffect(() => {
    setRemovedAttachmentIds([])
    setAttachments([])
  }, [editId])

  useEffect(() => {
    if (!editId) return
    let cancelled = false
    setLoadingEdit(true)
    void (async () => {
      const row = await fetchKnowledgeItemForEdit(editId)
      if (cancelled || !row) {
        setLoadingEdit(false)
        return
      }
      setTitle(row.title)
      setKnowledgeDate(new Date(row.knowledgeDate))
      setCategoryId(row.categoryId)
      setBodyHtml(row.bodyHtml)
      setLoadingEdit(false)
    })()
    return () => {
      cancelled = true
    }
  }, [editId])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    const newAttachments: AttachmentFile[] = Array.from(files).map(file => ({
      id: crypto.randomUUID(),
      name: file.name,
      file,
    }))

    setAttachments(prev => [...prev, ...newAttachments])
    e.target.value = ''
  }

  const handleRemoveAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id))
  }

  const handleRemoveExistingAttachment = (id: string) => {
    setRemovedAttachmentIds(prev => [...prev, id])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim()) {
      alert('タイトルを入力してください')
      return
    }
    if (!categoryId) {
      alert('カテゴリを選択してください')
      return
    }
    if (!bodyHtml.trim()) {
      alert('内容を入力してください')
      return
    }

    setIsSubmitting(true)

    try {
      if (editId) {
        await updateKnowledge(editId, {
          title: title.trim(),
          bodyHtml,
          attachmentChanges: {
            removedIds: removedAttachmentIds,
            newFiles: attachments.map(a => a.file),
          },
        })
        setRemovedAttachmentIds([])
        setAttachments([])
        alert('ナレッジを更新しました')
      } else {
        await createKnowledge({
          title: title.trim(),
          knowledgeDate: knowledgeDate.toISOString().slice(0, 10),
          categoryId,
          bodyHtml,
          authorDisplayName: currentUser.displayName,
          authorEmail: currentUser.email,
          attachmentFiles: attachments.map(a => a.file),
        })
        alert('ナレッジを投稿しました')
      }
      navigate('/search')
    } catch (error) {
      console.error('Submit error:', error)
      alert(error instanceof Error ? error.message : '投稿に失敗しました')
    } finally {
      setIsSubmitting(false)
    }
  }

  const isEdit = Boolean(editId)

  if ((loadingEdit && editId) || (loading && editId)) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span>データを読み込み中...</span>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">
        {isEdit ? 'ナレッジを編集' : 'Post Knowledge'}
      </h1>

      {useMock && (
        <p className="rounded-md border border-amber-400/50 bg-amber-500/10 px-3 py-2 text-sm text-amber-900 dark:text-amber-100">
          モックデータ表示中です。Dataverse への保存・更新は Power Apps 実行時（VITE_USE_MOCK_DATA
          なし）に行ってください。
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? 'ナレッジ編集' : '新規ナレッジ投稿'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">
                タイトル <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="ナレッジのタイトルを入力"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>投稿日 <span className="text-destructive">*</span></Label>
              <DatePicker
                date={knowledgeDate}
                onDateChange={date => date && setKnowledgeDate(date)}
                disabled={isEdit}
              />
              {isEdit && (
                <p className="text-xs text-muted-foreground">
                  投稿日の変更は Dataverse 上の運用で行ってください（編集時は固定）。
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>カテゴリ <span className="text-destructive">*</span></Label>
              <Select value={categoryId} onValueChange={setCategoryId} disabled={isEdit}>
                <SelectTrigger>
                  <SelectValue placeholder="カテゴリを選択" />
                </SelectTrigger>
                <SelectContent>
                  {categories
                    .filter(c => c.isActive)
                    .map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.categoryName}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>投稿者名</Label>
                {isUserLoading ? (
                  <div className="flex h-10 items-center gap-2 rounded-md border bg-muted px-3">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">読み込み中...</span>
                  </div>
                ) : (
                  <Input
                    value={currentUser.displayName}
                    disabled
                    className="bg-muted"
                  />
                )}
                <p className="text-xs text-muted-foreground">
                  ログイン情報から自動入力されます
                </p>
              </div>

              <div className="space-y-2">
                <Label>投稿者メールアドレス</Label>
                {isUserLoading ? (
                  <div className="flex h-10 items-center gap-2 rounded-md border bg-muted px-3">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">読み込み中...</span>
                  </div>
                ) : (
                  <Input
                    value={currentUser.email}
                    disabled
                    className="bg-muted"
                  />
                )}
                <p className="text-xs text-muted-foreground">
                  ログイン情報から自動入力されます
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label>内容 <span className="text-destructive">*</span></Label>
              <RichTextEditor
                value={bodyHtml}
                onChange={setBodyHtml}
                placeholder="ナレッジの内容を入力してください..."
              />
            </div>

            <div className="space-y-2">
              <Label>添付ファイル</Label>
              {isEdit && (
                <div className="space-y-2">
                  {existingAttachmentsForEdit.length > 0 && (
                    <ul className="space-y-2">
                      {existingAttachmentsForEdit.map(att => (
                        <li
                          key={att.id}
                          className="flex items-center justify-between rounded-lg border bg-muted/50 px-3 py-2"
                        >
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{att.attachmentName}</span>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveExistingAttachment(att.id)}
                          >
                            削除
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {removedAttachmentIds.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      保存すると、上記で外した添付が Dataverse から削除されます。
                    </p>
                  )}
                </div>
              )}
              <div className="rounded-lg border border-dashed p-4">
                <div className="flex flex-col items-center gap-2">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    {isEdit ? '追加するファイルを選択' : 'ファイルをドラッグ＆ドロップ、または'}
                  </p>
                  <label className="cursor-pointer">
                    <span className="text-sm text-primary hover:underline">
                      ファイルを選択
                    </span>
                    <input
                      type="file"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {attachments.length > 0 && (
                <ul className="mt-2 space-y-2">
                  {attachments.map(att => (
                    <li
                      key={att.id}
                      className="flex items-center justify-between rounded-lg border bg-muted/50 px-3 py-2"
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">
                          {isEdit ? `追加: ${att.name}` : att.name}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => handleRemoveAttachment(att.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-muted-foreground">
                ファイル内容は Dataverse のメモ列（論理名 cr35d_attachmentcontent）に保存されます。列未追加の場合は投稿に失敗するので、
                Power Apps Maker で KnowledgeAttachment テーブルに「複数行のテキスト」列を追加してください。
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/search')}
              >
                キャンセル
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? '保存中...' : isEdit ? '更新する' : '投稿する'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
