import type { 
  KnowledgeCategory, 
  KnowledgeItem, 
  KnowledgeAttachment
} from '@/types'
import { PublishStateOption } from '@/schema/dataverse'

export const mockCategories: KnowledgeCategory[] = [
  {
    id: 'cat-001',
    categoryName: '3GPP',
    sortOrder: 1,
    isActive: true,
    categoryDescription: '3GPP関連の仕様整理、会議メモ、実装観点のナレッジ',
    colorToken: 'blue'
  },
  {
    id: 'cat-002',
    categoryName: 'IEEE',
    sortOrder: 2,
    isActive: true,
    categoryDescription: 'IEEE規格や論文、技術整理をまとめるカテゴリ',
    colorToken: 'green'
  },
  {
    id: 'cat-003',
    categoryName: 'ペーパーレス',
    sortOrder: 3,
    isActive: true,
    categoryDescription: '紙資料削減、電子承認、デジタル運用に関するカテゴリ',
    colorToken: 'orange'
  },
  {
    id: 'cat-004',
    categoryName: '会議議事録',
    sortOrder: 4,
    isActive: true,
    categoryDescription: '会議の議事録テンプレートや記録ルールをまとめるカテゴリ',
    colorToken: 'purple'
  },
  {
    id: 'cat-005',
    categoryName: 'その他',
    sortOrder: 5,
    isActive: true,
    categoryDescription: '上記以外の共通的なナレッジをまとめるカテゴリ',
    colorToken: 'teal'
  }
]

export const mockKnowledgeItems: KnowledgeItem[] = [
  {
    id: 'know-001',
    title: '3GPP Release 18 の変更点を最初に押さえるメモ',
    knowledgeDate: '2026-03-21',
    categoryId: 'cat-001',
    bodyHtml: '<h2>概要</h2><p>Release 18 の変更点を短時間で把握するための読み始めメモです。</p><h3>最初に見るポイント</h3><ul><li>対象ワーキンググループ</li><li>機能追加の背景</li><li>実装影響の大きい章</li></ul><p>まずは全体像を確認し、その後に対象機能の詳細へ進みます。</p>',
    bodyPlain: '概要 Release 18 の変更点を短時間で把握するための読み始めメモです。 最初に見るポイント 対象ワーキンググループ 機能追加の背景 実装影響の大きい章 まずは全体像を確認し、その後に対象機能の詳細へ進みます。',
    authorDisplayName: '田中 翔',
    authorEmail: 'tanaka.sho@example.com',
    publishState: 'Published',
    publishStateValue: PublishStateOption.Published,
    lastUpdatedAt: '2026-03-22T09:30:00Z',
    createdOn: '2026-03-21T09:00:00Z',
    modifiedOn: '2026-03-22T09:30:00Z',
    hasAttachments: true
  },
  {
    id: 'know-002',
    title: '3GPP 会議メモを社内共有向けに整理する書き方',
    knowledgeDate: '2026-03-14',
    categoryId: 'cat-001',
    bodyHtml: '<h2>目的</h2><p>3GPP会議メモを社内で再利用しやすくするための記述ルールです。</p><ol><li>議題ごとに分ける</li><li>結論を先に書く</li><li>社内アクションを明記する</li></ol><p>原文貼り付けだけで終わらせず、次に何をすべきかまで整理します。</p>',
    bodyPlain: '目的 3GPP会議メモを社内で再利用しやすくするための記述ルールです。 議題ごとに分ける 結論を先に書く 社内アクションを明記する 原文貼り付けだけで終わらせず、次に何をすべきかまで整理します。',
    authorDisplayName: '中村 亮',
    authorEmail: 'nakamura.ryo@example.com',
    publishState: 'Published',
    publishStateValue: PublishStateOption.Published,
    lastUpdatedAt: '2026-03-16T11:10:00Z',
    createdOn: '2026-03-14T10:00:00Z',
    modifiedOn: '2026-03-16T11:10:00Z',
    hasAttachments: true
  },
  {
    id: 'know-003',
    title: 'IEEE 802.11be の要点を短時間で確認する',
    knowledgeDate: '2026-03-19',
    categoryId: 'cat-002',
    bodyHtml: '<h2>概要</h2><p>IEEE 802.11be の主要ポイントを短時間で把握するための整理です。</p><h3>確認観点</h3><ul><li>対象ユースケース</li><li>既存規格との差分</li><li>製品影響</li></ul><p>概要把握を目的とし、詳細検討は関連資料へ進みます。</p>',
    bodyPlain: '概要 IEEE 802.11be の主要ポイントを短時間で把握するための整理です。 確認観点 対象ユースケース 既存規格との差分 製品影響 概要把握を目的とし、詳細検討は関連資料へ進みます。',
    authorDisplayName: '山本 梨沙',
    authorEmail: 'yamamoto.risa@example.com',
    publishState: 'Published',
    publishStateValue: PublishStateOption.Published,
    lastUpdatedAt: '2026-03-20T13:40:00Z',
    createdOn: '2026-03-19T12:00:00Z',
    modifiedOn: '2026-03-20T13:40:00Z',
    hasAttachments: true
  },
  {
    id: 'know-004',
    title: 'IEEE 論文をレビュー会向けに要約する手順',
    knowledgeDate: '2026-03-08',
    categoryId: 'cat-002',
    bodyHtml: '<h2>基本方針</h2><p>論文レビュー会の前に、論文を読み手目線で要約する手順をまとめます。</p><ol><li>背景</li><li>主張</li><li>評価方法</li><li>使えそうな示唆</li></ol><p>スライド化しやすい粒度でメモを残すことがポイントです。</p>',
    bodyPlain: '基本方針 論文レビュー会の前に、論文を読み手目線で要約する手順をまとめます。 背景 主張 評価方法 使えそうな示唆 スライド化しやすい粒度でメモを残すことがポイントです。',
    authorDisplayName: '佐藤 綾',
    authorEmail: 'sato.aya@example.com',
    publishState: 'Draft',
    publishStateValue: PublishStateOption.Draft,
    lastUpdatedAt: '2026-03-09T08:20:00Z',
    createdOn: '2026-03-08T08:00:00Z',
    modifiedOn: '2026-03-09T08:20:00Z',
    hasAttachments: false
  },
  {
    id: 'know-005',
    title: '紙申請をやめて電子承認へ移すときの進め方',
    knowledgeDate: '2026-03-11',
    categoryId: 'cat-003',
    bodyHtml: '<h2>目的</h2><p>紙の申請書運用を電子承認に置き換える際の移行手順です。</p><h3>進め方</h3><ol><li>現行フローを棚卸しする</li><li>例外処理を明文化する</li><li>申請フォームを整理する</li><li>承認通知を自動化する</li></ol>',
    bodyPlain: '目的 紙の申請書運用を電子承認に置き換える際の移行手順です。 進め方 現行フローを棚卸しする 例外処理を明文化する 申請フォームを整理する 承認通知を自動化する',
    authorDisplayName: '高橋 優',
    authorEmail: 'takahashi.yu@example.com',
    publishState: 'Published',
    publishStateValue: PublishStateOption.Published,
    lastUpdatedAt: '2026-03-12T15:00:00Z',
    createdOn: '2026-03-11T14:00:00Z',
    modifiedOn: '2026-03-12T15:00:00Z',
    hasAttachments: true
  },
  {
    id: 'know-006',
    title: '会議資料を紙配布しないための運用ルール',
    knowledgeDate: '2026-03-17',
    categoryId: 'cat-003',
    bodyHtml: '<h2>概要</h2><p>会議資料を紙で配らない前提に切り替えるためのルールをまとめます。</p><ul><li>前日までに共有</li><li>閲覧端末を前提にレイアウトする</li><li>最新版の保管場所を一つにする</li></ul><p>印刷前提の体裁をやめ、閲覧しやすさを優先します。</p>',
    bodyPlain: '概要 会議資料を紙で配らない前提に切り替えるためのルールをまとめます。 前日までに共有 閲覧端末を前提にレイアウトする 最新版の保管場所を一つにする 印刷前提の体裁をやめ、閲覧しやすさを優先します。',
    authorDisplayName: '木村 直人',
    authorEmail: 'kimura.naoto@example.com',
    publishState: 'Published',
    publishStateValue: PublishStateOption.Published,
    lastUpdatedAt: '2026-03-18T10:15:00Z',
    createdOn: '2026-03-17T09:00:00Z',
    modifiedOn: '2026-03-18T10:15:00Z',
    hasAttachments: false
  },
  {
    id: 'know-007',
    title: '定例会議の議事録テンプレート運用ガイド',
    knowledgeDate: '2026-03-06',
    categoryId: 'cat-004',
    bodyHtml: '<h2>テンプレート項目</h2><p>議事録に最低限入れるべき項目を整理します。</p><ul><li>日時</li><li>参加者</li><li>決定事項</li><li>保留事項</li><li>次回アクション</li></ul><p>読み返したときに意思決定が追えることを優先します。</p>',
    bodyPlain: 'テンプレート項目 議事録に最低限入れるべき項目を整理します。 日時 参加者 決定事項 保留事項 次回アクション 読み返したときに意思決定が追えることを優先します。',
    authorDisplayName: '小林 真由',
    authorEmail: 'kobayashi.mayu@example.com',
    publishState: 'Published',
    publishStateValue: PublishStateOption.Published,
    lastUpdatedAt: '2026-03-07T17:45:00Z',
    createdOn: '2026-03-06T16:00:00Z',
    modifiedOn: '2026-03-07T17:45:00Z',
    hasAttachments: true
  },
  {
    id: 'know-008',
    title: '会議後30分以内に議事録を出すための流れ',
    knowledgeDate: '2026-03-13',
    categoryId: 'cat-004',
    bodyHtml: '<h2>ポイント</h2><p>会議直後に議事録を出すための分担と進め方をまとめます。</p><ol><li>会議中に決定事項を先に記入する</li><li>宿題担当をその場で確定する</li><li>終了後すぐに共有リンクを配る</li></ol>',
    bodyPlain: 'ポイント 会議直後に議事録を出すための分担と進め方をまとめます。 会議中に決定事項を先に記入する 宿題担当をその場で確定する 終了後すぐに共有リンクを配る',
    authorDisplayName: '伊藤 恒一',
    authorEmail: 'ito.koichi@example.com',
    publishState: 'Hidden',
    publishStateValue: PublishStateOption.Hidden,
    hiddenReason: 'テンプレート改訂中のため一時非公開',
    lastUpdatedAt: '2026-03-14T12:05:00Z',
    createdOn: '2026-03-13T11:00:00Z',
    modifiedOn: '2026-03-14T12:05:00Z',
    hasAttachments: false
  },
  {
    id: 'know-009',
    title: 'ナレッジ投稿時のタイトル命名ルール',
    knowledgeDate: '2026-03-05',
    categoryId: 'cat-005',
    bodyHtml: '<h2>基本ルール</h2><p>検索しやすいタイトルにするための命名ルールです。</p><ul><li>対象を先に書く</li><li>何が分かるかを明示する</li><li>略語だけにしない</li></ul><p>利用者が一覧から内容を判断できる粒度にします。</p>',
    bodyPlain: '基本ルール 検索しやすいタイトルにするための命名ルールです。 対象を先に書く 何が分かるかを明示する 略語だけにしない 利用者が一覧から内容を判断できる粒度にします。',
    authorDisplayName: '青木 恒一',
    authorEmail: 'aoki.koichi@example.com',
    publishState: 'Published',
    publishStateValue: PublishStateOption.Published,
    lastUpdatedAt: '2026-03-06T09:10:00Z',
    createdOn: '2026-03-05T08:00:00Z',
    modifiedOn: '2026-03-06T09:10:00Z',
    hasAttachments: false
  },
  {
    id: 'know-010',
    title: '外部資料を引用するときの記載ルール',
    knowledgeDate: '2026-03-09',
    categoryId: 'cat-005',
    bodyHtml: '<h2>目的</h2><p>外部仕様書や論文を引用する際の記載ルールをまとめます。</p><ol><li>出典を明記する</li><li>引用範囲を最小にする</li><li>自分の解釈と原文を分ける</li></ol><p>社内ナレッジとして再配布可能かも確認します。</p>',
    bodyPlain: '目的 外部仕様書や論文を引用する際の記載ルールをまとめます。 出典を明記する 引用範囲を最小にする 自分の解釈と原文を分ける 社内ナレッジとして再配布可能かも確認します。',
    authorDisplayName: '村上 遼',
    authorEmail: 'murakami.ryo@example.com',
    publishState: 'Published',
    publishStateValue: PublishStateOption.Published,
    lastUpdatedAt: '2026-03-10T16:35:00Z',
    createdOn: '2026-03-09T15:00:00Z',
    modifiedOn: '2026-03-10T16:35:00Z',
    hasAttachments: true
  }
]

/** モックダウンロード用（"Hello mock" の Base64） */
const mockFileBase64 = 'SGVsbG8gbW9jaw=='

export const mockAttachments: KnowledgeAttachment[] = [
  {
    id: 'att-001',
    attachmentName: 'r18_summary_note.pdf',
    knowledgeItemId: 'know-001',
    mimeType: 'text/plain',
    contentBase64: mockFileBase64,
    displayOrder: 1,
    isActive: true
  },
  {
    id: 'att-002',
    attachmentName: 'meeting_note_template.docx',
    knowledgeItemId: 'know-002',
    mimeType: 'text/plain',
    contentBase64: mockFileBase64,
    displayOrder: 1,
    isActive: true
  },
  {
    id: 'att-003',
    attachmentName: 'ieee_11be_overview.pdf',
    knowledgeItemId: 'know-003',
    mimeType: 'text/plain',
    contentBase64: mockFileBase64,
    displayOrder: 1,
    isActive: true
  },
  {
    id: 'att-004',
    attachmentName: 'paperless_migration_checklist.xlsx',
    knowledgeItemId: 'know-005',
    mimeType: 'text/plain',
    contentBase64: mockFileBase64,
    displayOrder: 1,
    isActive: true
  },
  {
    id: 'att-005',
    attachmentName: 'minutes_template.docx',
    knowledgeItemId: 'know-007',
    mimeType: 'text/plain',
    contentBase64: mockFileBase64,
    displayOrder: 1,
    isActive: true
  },
  {
    id: 'att-006',
    attachmentName: 'citation_rule_examples.pdf',
    knowledgeItemId: 'know-010',
    mimeType: 'text/plain',
    contentBase64: mockFileBase64,
    displayOrder: 1,
    isActive: true
  }
]

export const mockCurrentUser = {
  displayName: '田中 翔',
  email: 'tanaka.sho@example.com',
  id: 'user-001'
}
