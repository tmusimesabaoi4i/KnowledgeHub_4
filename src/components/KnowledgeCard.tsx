import { Paperclip } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge, type badgeVariants } from '@/components/ui/badge'
import type { KnowledgeItem, KnowledgeCategory } from '@/types'
import { formatDate, truncateText, stripHtml } from '@/lib/utils'
import type { VariantProps } from 'class-variance-authority'

interface KnowledgeCardProps {
  item: KnowledgeItem
  category?: KnowledgeCategory
  onClick?: () => void
}

const colorTokenToVariant: Record<string, VariantProps<typeof badgeVariants>['variant']> = {
  blue: 'blue',
  green: 'green',
  orange: 'orange',
  purple: 'purple',
  teal: 'teal',
}

export function KnowledgeCard({ item, category, onClick }: KnowledgeCardProps) {
  const plainText = item.bodyPlain || stripHtml(item.bodyHtml)
  const summary = truncateText(plainText, 100)
  const badgeVariant = category?.colorToken 
    ? colorTokenToVariant[category.colorToken] || 'secondary'
    : 'secondary'

  return (
    <Card 
      className="cursor-pointer transition-shadow hover:shadow-md"
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="line-clamp-2 text-base">{item.title}</CardTitle>
          {item.hasAttachments && (
            <Paperclip className="h-4 w-4 shrink-0 text-muted-foreground" />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>{formatDate(item.knowledgeDate)}</span>
          <span>•</span>
          <span>{item.authorDisplayName}</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-3">
          <Badge variant={badgeVariant}>
            {category?.categoryName || 'カテゴリなし'}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">{summary}</p>
      </CardContent>
    </Card>
  )
}
