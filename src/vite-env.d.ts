/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** true のとき Dataverse を使わずモックデータのみ表示（保存・更新は不可） */
  readonly VITE_USE_MOCK_DATA?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
