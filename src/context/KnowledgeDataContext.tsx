import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  mockAttachments,
  mockCategories,
  mockKnowledgeItems,
} from '@/data/mockData'
import {
  createKnowledgeRecord,
  loadKnowledgeDataset,
  retrieveItem,
  softDeleteKnowledgeRecord,
  updateKnowledgeRecord,
  type CreateKnowledgeInput,
  type UpdateKnowledgeInput,
} from '@/services/knowledgeRepository'
import type { KnowledgeAttachment, KnowledgeCategory, KnowledgeItem } from '@/types'

function useMockData(): boolean {
  return import.meta.env.VITE_USE_MOCK_DATA === 'true'
}

type KnowledgeDataContextValue = {
  categories: KnowledgeCategory[]
  items: KnowledgeItem[]
  attachments: KnowledgeAttachment[]
  loading: boolean
  error: string | null
  useMock: boolean
  refresh: () => Promise<void>
  createKnowledge: (input: CreateKnowledgeInput) => Promise<string>
  updateKnowledge: (id: string, input: UpdateKnowledgeInput) => Promise<void>
  softDeleteKnowledge: (id: string, reason?: string) => Promise<void>
  getItemById: (id: string) => KnowledgeItem | undefined
}

const KnowledgeDataContext = createContext<KnowledgeDataContextValue | null>(null)

function loadMockDatasetSync(): {
  categories: KnowledgeCategory[]
  items: KnowledgeItem[]
  attachments: KnowledgeAttachment[]
} {
  return {
    categories: mockCategories,
    items: mockKnowledgeItems,
    attachments: mockAttachments,
  }
}

export function KnowledgeDataProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<KnowledgeCategory[]>([])
  const [items, setItems] = useState<KnowledgeItem[]>([])
  const [attachments, setAttachments] = useState<KnowledgeAttachment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [useMock, setUseMock] = useState(useMockData())

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    if (useMockData()) {
      const m = loadMockDatasetSync()
      setCategories(m.categories)
      setItems(m.items)
      setAttachments(m.attachments)
      setUseMock(true)
      setLoading(false)
      return
    }
    try {
      const data = await loadKnowledgeDataset()
      setCategories(data.categories)
      setItems(data.items)
      setAttachments(data.attachments)
      setUseMock(false)
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      if (import.meta.env.DEV) {
        console.warn(
          '[KnowledgeHub] Dataverse 取得に失敗したためモックデータを表示します:',
          msg
        )
        const m = loadMockDatasetSync()
        setCategories(m.categories)
        setItems(m.items)
        setAttachments(m.attachments)
        setUseMock(true)
        setError(
          '開発環境: Dataverse に接続できませんでした。モックを表示しています。Power Apps 上で確認するか VITE_USE_MOCK_DATA=true で明示的にモックにしてください。'
        )
      } else {
        setError(msg)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const createKnowledge = useCallback(
    async (input: CreateKnowledgeInput) => {
      if (useMockData() || useMock) {
        throw new Error(
          'モックモードでは Dataverse に保存できません。VITE_USE_MOCK_DATA をオフにして Power Apps 上で実行してください。'
        )
      }
      const id = await createKnowledgeRecord(input)
      await refresh()
      return id
    },
    [refresh, useMock]
  )

  const updateKnowledge = useCallback(
    async (id: string, input: UpdateKnowledgeInput) => {
      if (useMockData() || useMock) {
        throw new Error('モックモードでは更新できません。')
      }
      await updateKnowledgeRecord(id, input)
      await refresh()
    },
    [refresh, useMock]
  )

  const softDeleteKnowledge = useCallback(
    async (id: string, reason?: string) => {
      if (useMockData() || useMock) {
        throw new Error('モックモードでは削除できません。')
      }
      await softDeleteKnowledgeRecord(id, reason)
      await refresh()
    },
    [refresh, useMock]
  )

  const getItemById = useCallback(
    (id: string) => items.find(i => i.id === id),
    [items]
  )

  const value = useMemo<KnowledgeDataContextValue>(
    () => ({
      categories,
      items,
      attachments,
      loading,
      error,
      useMock,
      refresh,
      createKnowledge,
      updateKnowledge,
      softDeleteKnowledge,
      getItemById,
    }),
    [
      categories,
      items,
      attachments,
      loading,
      error,
      useMock,
      refresh,
      createKnowledge,
      updateKnowledge,
      softDeleteKnowledge,
      getItemById,
    ]
  )

  return (
    <KnowledgeDataContext.Provider value={value}>
      {children}
    </KnowledgeDataContext.Provider>
  )
}

export function useKnowledgeData(): KnowledgeDataContextValue {
  const ctx = useContext(KnowledgeDataContext)
  if (!ctx) {
    throw new Error('useKnowledgeData must be used within KnowledgeDataProvider')
  }
  return ctx
}

/** 1件だけ再取得（編集フォーム用） */
export async function fetchKnowledgeItemForEdit(id: string): Promise<KnowledgeItem | null> {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    return mockKnowledgeItems.find(i => i.id === id) ?? null
  }
  try {
    return await retrieveItem(id)
  } catch {
    return mockKnowledgeItems.find(i => i.id === id) ?? null
  }
}
