# KnowledgeHub 開発履歴

## 変更履歴

### 2026-03-30: customizations.xml に合わせた Dataverse スキーマ整理

#### コード

- `src/schema/dataverse.ts` を追加（エンティティセット名、列論理名、`new_publishstate` の数値 0/1/2、ナビゲーション名）
- `src/types/index.ts` を更新（`PublishState` に **Draft** を追加、`KnowledgeCategory.categoryDescription`、Dataverse 列との対応コメント、`publishStateValue` オプション）

#### モック

- `mockData` のカテゴリ説明を `categoryDescription` に変更
- サンプル Excel 準拠で「IEEE 論文をレビュー会向けに…」を **Draft** に変更し、各件に `publishStateValue` を付与

#### ドキュメント・CSV

- `README.md` の Dataverse 章を **論理名 `new_*`** ベースに書き換え（`add-data-source` のテーブル名、`pac` のプレフィックス例）
- `dataverse/*.csv` のヘッダーを `new_*` に統一（`new_notetitle`, `new_bodyplaintext`, `new_knowledgecategory` など）

#### customizations.xml との差分（想定との相違）

- 発行者プレフィックスは **`new_`**（当初ドキュメントの `cr35d_` は表示名ラベルのみ残存）
- タイトル列の論理名は **`new_notetitle`**（表示ラベルが cr35d_title）
- プレーンテキスト列は **`new_bodyplaintext`**（表示ラベルが cr35d_bodyplain）
- カテゴリは **`new_knowledgecategory`（Lookup）** であり、テキストの categoryid 列ではない
- **`new_publishstate`**: Published=0, **Draft=1**, Hidden=2
- **KnowledgeAttachment** に File 型列はエクスポート上は含まれず、`new_attachmentname` のみ（サンプル CSV は主列テキストで KnowledgeItem を参照する想定の人間可読値）

---

### 2026-03-29: KnowledgeViewLog テーブル削除

#### 変更内容

- **KnowledgeViewLog テーブル削除**: 閲覧ログ機能を廃止
- **KnowledgeItem.ViewCount 列削除**: 閲覧数カウント機能を廃止
- **Dashboard 変更**:
  - 「総閲覧数」KPI カード削除
  - 「アクティブ投稿者」KPI カード削除
  - 「アクセスランキング」セクション削除
  - KPI カードは 2 つのみに変更（公開中 Knowledge、今月の投稿数）
- **CSV ファイル更新**:
  - `dataverse/KnowledgeViewLog.csv` 削除
  - `dataverse/KnowledgeItem.csv` から viewcount 列削除

#### 変更理由

- 閲覧ログ機能は現時点で不要と判断
- データモデルの簡素化

---

### 2026-03-29: 初期バージョン作成

#### 仕様決定

- **データモデル**: 3 テーブル構成（KnowledgeCategory, KnowledgeItem, KnowledgeAttachment）
- **UI 構成**: Dashboard, Search Knowledge, Post Knowledge, Knowledge Card モーダル
- **サイドバー**: 3 項目のみ（Dashboard, Search Knowledge, Post Knowledge）

#### Dataverse 列定義

**KnowledgeCategory**
| 列名 | 型 | 必須 | 備考 |
|------|-----|------|------|
| CategoryName | Single line text | Yes | 主列 |
| SortOrder | Whole number | No | |
| IsActive | Yes/No | Yes | |
| Description | Multiline text | No | |
| ColorToken | Single line text | No | UI 色指定用 |

**KnowledgeItem**
| 列名 | 型 | 必須 | 編集可否 | 備考 |
|------|-----|------|----------|------|
| Title | Single line text | Yes | Yes | 主列 |
| KnowledgeDate | Date and time | Yes | Yes | 投稿日 |
| CategoryId | Lookup | Yes | Yes | カテゴリ参照 |
| BodyHtml | Multiline text | Yes | Yes | リッチテキスト |
| AuthorDisplayName | Single line text | Yes | **No** | 自動入力 |
| AuthorEmail | Single line text | Yes | **No** | 自動入力 |
| PublishState | Choice | Yes | **No** | Published/Hidden |
| HiddenReason | Multiline text | No | **No** | |
| BodyPlain | Multiline text | No | **No** | 検索用 |
| LastUpdatedAt | Date and time | Yes | **No** | |

**KnowledgeAttachment**
| 列名 | 型 | 必須 | 備考 |
|------|-----|------|------|
| AttachmentName | Single line text | Yes | 主列 |
| KnowledgeItem | Lookup | Yes | |
| （File 列） | — | — | **customizations.xml 上は未定義**（後述の 2026-03-30） |
| DisplayOrder | Whole number | No | |
| IsActive | Yes/No | Yes | |

#### Choice 値定義（初期メモ・**実環境では上記 2026-03-30 を参照**）

**PublishState（deployed 環境の実値）**
| 値 | ラベル | 説明 |
|----|--------|------|
| 0 | Published | 公開 |
| 1 | Draft | 下書き |
| 2 | Hidden | 非表示 |

#### Relationship 定義

- KnowledgeCategory 1:N KnowledgeItem
- KnowledgeItem 1:N KnowledgeAttachment

---

## 設計判断の理由

### Hidden 化の運用理由

**背景**:
- ユーザーが誤って削除した場合の復元ニーズ
- 監査・コンプライアンス要件への対応
- 管理者による内容確認の必要性

**決定**:
- 削除ボタンは物理削除ではなく `PublishState = Hidden` への変更
- 一般ユーザーの検索・一覧からは除外
- 管理者は Hidden レコードを確認・復元可能

### 投稿日を基準列にした理由

**背景**:
- ナレッジの「いつの情報か」が重要
- 最終更新日時は編集のたびに変わるため、並び替え基準として不適切
- ユーザーが意図的に設定できる日付が必要

**決定**:
- 一覧・検索・ダッシュボードの基準日は `KnowledgeDate`（投稿日）
- 既定ソートは `KnowledgeDate desc`
- 最終更新日時は詳細モーダルでのみ表示

### 最終更新日時を保持する理由

**背景**:
- 編集履歴の追跡
- 「最近更新されたナレッジ」の把握
- 監査目的

**決定**:
- `LastUpdatedAt` 列を保持
- 詳細モーダルで投稿日と併せて表示
- ダッシュボードや一覧の並び替えには使用しない

### 投稿者名 / 投稿者メールを自動入力にした理由

**背景**:
- なりすまし防止
- 投稿者の一意特定
- 権限制御（修正・削除は本人のみ）の基盤

**決定**:
- ログイン情報から自動取得
- 画面上は読み取り専用表示
- Dataverse 上も編集不可（システム更新のみ）

---

## UI 変更履歴

### 2026-03-29 (v2)

- Dashboard: KPI カード 2 種に削減（公開中 Knowledge、今月の投稿数）
- アクセスランキングセクション削除

### 2026-03-29 (v1)

- 初期 UI 実装
- Dashboard: KPI カード 4 種、投稿推移グラフ、カテゴリ円グラフ、アクセスランキング
- Search Knowledge: 検索フィルター（日付範囲、カテゴリ、テキスト）、カード一覧
- Post Knowledge: フォーム（タイトル、投稿日、カテゴリ、投稿者情報、リッチテキスト、添付ファイル）
- Knowledge Card モーダル: 詳細表示、修正・削除ボタン（本人のみ）

---

## CSV 更新履歴

### 2026-03-29 (v2)

- `dataverse/KnowledgeViewLog.csv` 削除
- `dataverse/KnowledgeItem.csv` から viewcount 列削除

### 2026-03-29 (v1)

- 初期 CSV ファイル作成
- `dataverse/KnowledgeCategory.csv`: カテゴリマスタ 5 件
- `dataverse/KnowledgeItem.csv`: サンプルナレッジ 8 件
- `dataverse/KnowledgeAttachment.csv`: 添付ファイルメタデータ 6 件
- `dataverse/KnowledgeViewLog.csv`: 閲覧ログサンプル 3 件

---

## README 更新履歴

### 2026-03-29

- 初期 README 作成
- 全 12 章構成
- Phase 1 を飛ばさないことを明記
- Dataverse 接続は最後であることを明記
- `add-data-source -a dataverse -t <論理名>` の使用方法を記載
- `usePowerPlatform().isInitialized` の確認を記載
- 投稿者名/メールの自動入力・読み取り専用を明記
- 削除は Hidden 化であることを明記

---

## 今後の予定

### Phase 3: Dataverse 統合

- [ ] テーブル作成（pac solution push）
- [ ] データソース接続（add-data-source）
- [ ] カスタムフック実装
- [ ] モックデータから実データへの移行

### 機能拡張候補

- [ ] タグ機能（複数タグ対応）
- [ ] コメント機能
- [ ] いいね機能
- [ ] 通知機能
- [ ] 全文検索（Dataverse Search）
- [ ] 添付ファイルプレビュー
