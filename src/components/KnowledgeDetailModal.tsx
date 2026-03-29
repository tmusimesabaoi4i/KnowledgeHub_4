import { Paperclip, FileText } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge, type badgeVariants } from '@/components/ui/badge'
import type { KnowledgeItem, KnowledgeCategory, KnowledgeAttachment, CurrentUser } from '@/types'
import { downloadKnowledgeAttachment } from '@/lib/attachmentDownload'
import { formatDate, formatDateTime } from '@/lib/utils'
import type { VariantProps } from 'class-variance-authority'

interface KnowledgeDetailModalProps {
  item: KnowledgeItem | null
  category?: KnowledgeCategory
  attachments?: KnowledgeAttachment[]
  currentUser?: CurrentUser
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit?: (item: KnowledgeItem) => void
  onDelete?: (item: KnowledgeItem) => void
}

const colorTokenToVariant: Record<string, VariantProps<typeof badgeVariants>['variant']> = {
  blue: 'blue',
  green: 'green',
  orange: 'orange',
  purple: 'purple',
  teal: 'teal',
}

export function KnowledgeDetailModal({
  item,
  category,
  attachments = [],
  currentUser,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: KnowledgeDetailModalProps) {
  if (!item) return null

  const isOwner = currentUser?.email === item.authorEmail
  const badgeVariant = category?.colorToken 
    ? colorTokenToVariant[category.colorToken] || 'secondary'
    : 'secondary'

  const handleEdit = () => {
    if (onEdit) onEdit(item)
  }

  const handleDelete = () => {
    if (onDelete && confirm('このナレッジを削除しますか？')) {
      onDelete(item)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">{item.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <Badge variant={badgeVariant}>
              {category?.categoryName || 'カテゴリなし'}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-lg bg-muted/50 p-4 text-sm">
            <div>
              <span className="font-medium text-muted-foreground">投稿日</span>
              <p>{formatDate(item.knowledgeDate)}</p>
            </div>
            <div>
              <span className="font-medium text-muted-foreground">最終更新日時</span>
              <p>{formatDateTime(item.lastUpdatedAt)}</p>
            </div>
            <div>
              <span className="font-medium text-muted-foreground">投稿者名</span>
              <p>{item.authorDisplayName}</p>
            </div>
            <div>
              <span className="font-medium text-muted-foreground">投稿者メールアドレス</span>
              <p>{item.authorEmail}</p>
            </div>
          </div>

          <div className="prose prose-sm max-w-none">
            <div dangerouslySetInnerHTML={{ __html: item.bodyHtml }} />
          </div>

          {attachments.length > 0 && (
            <div className="space-y-2">
              <h4 className="flex items-center gap-2 font-medium">
                <Paperclip className="h-4 w-4" />
                添付ファイル
              </h4>
              <ul className="space-y-1">
                {attachments.map((att) => (
                  <li key={att.id} className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <button
                      type="button"
                      className="text-left text-primary hover:underline"
                      onClick={() => downloadKnowledgeAttachment(att)}
                    >
                      {att.attachmentName}
                    </button>
                    {!att.contentBase64 && (
                      <span className="text-xs text-muted-foreground">（内容未保存）</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          {isOwner && (
            <>
              <Button variant="outline" onClick={handleEdit}>
                修正
              </Button>
              <Button variant="destructive" onClick={handleDelete}>
                削除
              </Button>
            </>
          )}
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            閉じる
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
