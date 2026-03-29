/*!
 * Dataverse データソース定義（テーブル論理名は pac code add-data-source で再生成される場合あり）
 * エンティティセット名をキーにします。
 */
export const dataSourcesInfo = {
  new_knowledgecategories: {
    tableId: '',
    version: '',
    primaryKey: 'new_knowledgecategoryid',
    dataSourceType: 'Dataverse',
    apis: {},
  },
  new_knowledgeitems: {
    tableId: '',
    version: '',
    primaryKey: 'new_knowledgeitemid',
    dataSourceType: 'Dataverse',
    apis: {},
  },
  new_knowledgeattachments: {
    tableId: '',
    version: '',
    primaryKey: 'new_knowledgeattachmentid',
    dataSourceType: 'Dataverse',
    apis: {},
  },
} as const
