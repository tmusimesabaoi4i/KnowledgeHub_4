import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DatePicker } from '@/components/ui/date-picker'
import { KnowledgeCard } from '@/components/KnowledgeCard'
import { KnowledgeDetailModal } from '@/components/KnowledgeDetailModal'
import { useKnowledgeData } from '@/context/KnowledgeDataContext'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import type { KnowledgeItem, SearchFilters } from '@/types'

export function SearchKnowledge() {
  const navigate = useNavigate()
  const { items, categories, attachments, loading, softDeleteKnowledge } = useKnowledgeData()
  const { currentUser } = useCurrentUser()
  const [filters, setFilters] = useState<SearchFilters>({})
  const [selectedItem, setSelectedItem] = useState<KnowledgeItem | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const filteredItems = useMemo(() => {
    let list = items.filter(i => i.publishState === 'Published')

    if (filters.dateFrom) {
      list = list.filter(i => i.knowledgeDate >= filters.dateFrom!)
    }
    if (filters.dateTo) {
      list = list.filter(i => i.knowledgeDate <= filters.dateTo!)
    }
    if (filters.categoryId) {
      list = list.filter(i => i.categoryId === filters.categoryId)
    }
    if (filters.searchText) {
      const searchLower = filters.searchText.toLowerCase()
      list = list.filter(
        i =>
          i.title.toLowerCase().includes(searchLower) ||
          (i.bodyPlain || '').toLowerCase().includes(searchLower) ||
          i.authorDisplayName.toLowerCase().includes(searchLower) ||
          i.authorEmail.toLowerCase().includes(searchLower)
      )
    }

    return list.sort(
      (a, b) =>
        new Date(b.knowledgeDate).getTime() - new Date(a.knowledgeDate).getTime()
    )
  }, [filters, items])

  const handleCardClick = (item: KnowledgeItem) => {
    setSelectedItem(item)
    setModalOpen(true)
  }

  const handleClearFilters = () => {
    setFilters({})
  }

  const handleEdit = (item: KnowledgeItem) => {
    setModalOpen(false)
    navigate({ pathname: '/post', search: `?edit=${encodeURIComponent(item.id)}` })
  }

  const handleDelete = async (item: KnowledgeItem) => {
    try {
      await softDeleteKnowledge(item.id, 'ユーザー操作により非表示')
      setModalOpen(false)
      setSelectedItem(null)
    } catch (e) {
      alert(e instanceof Error ? e.message : '削除に失敗しました')
    }
  }

  const selectedCategory = selectedItem
    ? categories.find(c => c.id === selectedItem.categoryId)
    : undefined

  const selectedAttachments = selectedItem
    ? attachments.filter(a => a.knowledgeItemId === selectedItem.id && a.isActive)
    : []

  const hasFilters =
    filters.dateFrom || filters.dateTo || filters.categoryId || filters.searchText

  if (loading && items.length === 0) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span>データを読み込み中...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Search Knowledge</h1>

      <div className="rounded-lg border bg-card p-4">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label>投稿日（開始）</Label>
            <DatePicker
              date={filters.dateFrom ? new Date(filters.dateFrom) : undefined}
              onDateChange={date =>
                setFilters(f => ({
                  ...f,
                  dateFrom: date ? date.toISOString().slice(0, 10) : undefined,
                }))
              }
              placeholder="開始日"
            />
          </div>

          <div className="space-y-2">
            <Label>投稿日（終了）</Label>
            <DatePicker
              date={filters.dateTo ? new Date(filters.dateTo) : undefined}
              onDateChange={date =>
                setFilters(f => ({
                  ...f,
                  dateTo: date ? date.toISOString().slice(0, 10) : undefined,
                }))
              }
              placeholder="終了日"
            />
          </div>

          <div className="space-y-2">
            <Label>カテゴリ</Label>
            <Select
              value={filters.categoryId || 'all'}
              onValueChange={value =>
                setFilters(f => ({
                  ...f,
                  categoryId: value === 'all' ? undefined : value,
                }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="すべてのカテゴリ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべてのカテゴリ</SelectItem>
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

          <div className="space-y-2">
            <Label>テキスト検索</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="タイトル、内容、投稿者..."
                value={filters.searchText || ''}
                onChange={e =>
                  setFilters(f => ({ ...f, searchText: e.target.value || undefined }))
                }
                className="pl-9"
              />
            </div>
          </div>
        </div>

        {hasFilters && (
          <div className="mt-4 flex justify-end">
            <Button variant="ghost" size="sm" onClick={handleClearFilters}>
              <X className="mr-1 h-4 w-4" />
              フィルターをクリア
            </Button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {filteredItems.length} 件のナレッジ
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map(item => {
          const category = categories.find(c => c.id === item.categoryId)
          return (
            <KnowledgeCard
              key={item.id}
              item={item}
              category={category}
              onClick={() => handleCardClick(item)}
            />
          )
        })}
      </div>

      {filteredItems.length === 0 && (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="text-muted-foreground">
            条件に一致するナレッジが見つかりませんでした
          </p>
        </div>
      )}

      <KnowledgeDetailModal
        item={selectedItem}
        category={selectedCategory}
        attachments={selectedAttachments}
        currentUser={currentUser}
        open={modalOpen}
        onOpenChange={setModalOpen}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </div>
  )
}
