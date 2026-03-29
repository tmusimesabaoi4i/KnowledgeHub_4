# KnowledgeHub_4

組織内ナレッジをカテゴリ付きで投稿・検索・閲覧できる **Power Apps Code Apps** アプリケーションです。

---

## この README で扱うこと（総括）

次を **一連の手順・仕様・トラブル対応** としてまとめています。

| 領域 | 内容 |
|------|------|
| **開発フロー** | Microsoft 標準テンプレート起点、SDK 初期化後に Dataverse 接続（[Code Apps 開発標準](https://github.com/geekfujiwara/CodeAppsDevelopmentStandard) と整合） |
| **接続** | `pac code add-data-source` → `power.config.json` の `databaseReferences` → ビルド・プッシュ |
| **スキーマ** | `new_knowledgecategory` / `new_knowledgeitem` / `new_knowledgeattachment` と Lookup・オプションセット |
| **API 実装** | OData の Lookup バインドは **ナビゲーション名の PascalCase**（例: `new_KnowledgeCategory@odata.bind`） |
| **添付** | メモ列に JSON（mime + Base64）で保存。論理名は環境に合わせる（本プロジェクトでは `cr35d_attachmentcontent`） |
| **運用** | 他環境へのソリューションインポート時の権限、よくあるエラーと対処 |

---

## 1. 概要

### 主な機能

- **Dashboard**: 公開ナレッジ数、今月の投稿数、カテゴリ割合、投稿推移
- **Search Knowledge**: カテゴリ・日付・テキスト検索、一覧・詳細モーダル
- **Post Knowledge**: リッチテキスト投稿、**添付ファイル**（新規・編集時の追加・削除）
- **権限**: 自分の投稿の修正・削除（非表示 = Hidden）。閲覧は Power Apps のユーザーに準拠

### 権限・ロール（目安）

- 一般ユーザー: 検索、閲覧、投稿、自分の投稿の編集・非表示化
- 環境によっては **Dataverse テーブルへの作成・更新・削除** 権限が必要（投稿・添付の保存）

---

## 2. 推奨開発フロー（Phase の考え方）

外部ドキュメント: **[CodeAppsDevelopmentStandard](https://github.com/geekfujiwara/CodeAppsDevelopmentStandard)**（Phase 0〜3、データソース統合）

1. **Phase 0**: Node.js、`@microsoft/power-apps-cli`、Power Platform 認証
2. **Phase 1**: Vite + React + TypeScript 基盤、`@microsoft/power-apps` を入れたうえで **一度ビルド・プッシュ**し、SDK 初期化まで確認
3. **Phase 2**: UI・機能追加（本リポジトリの画面実装）
4. **Phase 3**: Dataverse 接続（`add-data-source`、列追加、本 README の接続・添付の項）

> **注意**: CodeAppsStarter を丸ごとクローンせず、**Microsoft 標準テンプレートを土台**にする方針が推奨されます（SDK 互換性）。詳細は上記リポジトリの README を参照してください。

---

## 3. 必須ツールと初期セットアップ

### 3.1 前提

- Node.js v18 以上、npm v9 以上
- Visual Studio Code（推奨: Power Platform Tools）

### 3.2 CLI

```bash
npm install -g @microsoft/power-apps-cli
```

### 3.3 リポジトリで依存関係インストール

```bash
npm install
```

### 3.4 ローカル起動

```bash
npm run dev
```

### 3.5 Power Apps 環境でローカル実行（任意）

```bash
npx @microsoft/power-apps-cli init --environmentId <環境ID> --displayName "KnowledgeHub_4"
npm run dev
```

### 3.6 モックデータ

開発時のみ `VITE_USE_MOCK_DATA=true` で Dataverse なしの表示が可能。**本番ビルドでは付けない**でください（保存処理はモックでは失敗します）。

---

## 4. ビルドとデプロイ

```bash
npm run build
npx @microsoft/power-apps-cli push
```

- コード変更後は **必ず再ビルド・再プッシュ**し、ブラウザのキャッシュに注意（`index-*.js` のハッシュが変わるか確認）。
- プレイは **Power Apps のプレイ URL** で確認（ローカルだけでは Dataverse ランタイムが揃わない場合があります）。

---

## 5. Dataverse データモデル（概要）

発行者プレフィックスは **`new_`**。表示ラベルに `cr35d_*` が付く列があっても、**API では論理名 `new_*`** を使います。詳細は `src/schema/dataverse.ts`。

### 5.1 エンティティセット名（Web API）

| 用途 | エンティティセット名 |
|------|------------------------|
| カテゴリ | `new_knowledgecategories` |
| ナレッジ | `new_knowledgeitems` |
| 添付 | `new_knowledgeattachments` |

### 5.2 KnowledgeItem の要点

- タイトル: `new_notetitle`
- カテゴリ: Lookup **`new_knowledgecategory`**（テキストではなく **GUID 参照**）
- 本文 HTML / プレーン: `new_bodyhtml`, `new_bodyplaintext`
- 公開状態: `new_publishstate`（**0=Published, 1=Draft, 2=Hidden**）

### 5.3 KnowledgeAttachment の要点

- ファイル名: `new_attachmentname`
- 親ナレッジ: Lookup `new_knowledgeitem`
- **ファイル実体（本アプリ）**: メモ列 **`cr35d_attachmentcontent`** に JSON  
  `{"mime":"<MIMEタイプ>","b64":"<Base64>"}`  
  ※列の論理名は **環境の publisher 接頭辞**に合わせてください。コード上は `src/schema/dataverse.ts` の `KnowledgeAttachmentField.attachmentContent` で定義しています。

### 5.4 本プロジェクトで使わないもの

- **KnowledgeViewLog**（閲覧ログ）は使用しません。

### 5.5 CSV サンプル

`dataverse/` に論理名ベースのサンプル CSV があります。本番では Lookup に **GUID** が必要です。

---

## 6. Code Apps と Dataverse の接続

### 6.1 データソース登録（必須）

テーブル **論理名（単数形）** を指定します。

```bash
npx @microsoft/power-apps-cli add-data-source -a dataverse -t new_knowledgecategory
npx @microsoft/power-apps-cli add-data-source -a dataverse -t new_knowledgeitem
npx @microsoft/power-apps-cli add-data-source -a dataverse -t new_knowledgeattachment
```

### 6.2 `power.config.json`

`databaseReferences.default.cds.dataSources` に、上記テーブルが載っていることを確認します。**空のまま**だとランタイムが Dataverse を解決できません。

### 6.3 SDK 初期化

データアクセスは **`usePowerPlatform().isInitialized` が true になってから**行ってください（`main` / ルートで待機 UI を出すパターン）。

---

## 7. アプリ実装の要点（コード側）

### 7.1 Lookup の OData バインド

**属性論理名の小文字**（例: `new_knowledgecategory`）ではなく、**ナビゲーション名の PascalCase** を `@odata.bind` に使います。

- カテゴリ: `new_KnowledgeCategory@odata.bind` → `/new_knowledgecategories(<GUID>)`
- 添付→ナレッジ: `new_KnowledgeItem@odata.bind` → `/new_knowledgeitems(<GUID>)`

誤ると `0x80048d19` や「undeclared property 'new_knowledgecategory'」が発生します。実装は `src/services/knowledgeRepository.ts` と `src/schema/dataverse.ts` の `ODataLookupNavigation` を参照。

### 7.2 添付ファイル

- 新規投稿・編集で **File を読み取り**、メモ列に JSON で保存します。
- PDF / Excel 等 **形式は問わず** Base64 化しますが、**メモ列の最大長**（例: 約 100 万文字）により実質サイズに上限があります。
- 詳細モーダルではファイル名クリックでダウンロードします。メモに本文が無い旧データは「（内容未保存）」表示です。

### 7.3 編集時の添付削除

削除は Dataverse 上で **行削除**。保存成功後は画面の **削除予定 ID をクリア**し、同じ ID を再度削除しないようにしています。再保存で `Does Not Exist (0x80040217)` が出る場合は、**最新ビルドの再デプロイ**を確認してください。

---

## 8. トラブルシューティング（統合）

### 8.1 `Data source not found` / `Failed to load Dataverse database references from runtime`

| 原因 | 対処 |
|------|------|
| `add-data-source` 未実施 | セクション 6.1 を実行し、`power.config.json` を更新 |
| 未デプロイ・古いバンドル | `npm run build` → `push`、ブラウザの強制再読込 |
| 手書き `dataSourcesInfo` のみ | ランタイムは公開アプリのメタデータも参照するため、CLI 登録が必要 |

参考: [CodeAppsDevelopmentStandard Phase 3](https://github.com/geekfujiwara/CodeAppsDevelopmentStandard)

### 8.2 `0x80048d19` / `undeclared property 'new_knowledgecategory'`

Lookup の `@odata.bind` キーが **PascalCase のナビゲーション名**になっているか確認（セクション 7.1）。

### 8.3 添付付きの作成・更新が失敗する

メモ列 **`cr35d_attachmentcontent`（または環境で追加した同等列）** が KnowledgeAttachment に存在し、`src/schema/dataverse.ts` の論理名と一致しているか確認。

### 8.4 編集で添付を消したあと、更新できない（`0x80040217` Does Not Exist）

同じ添付 ID に対し **二重に削除 API** を呼んでいる状態で起きやすいです。保存成功後に削除予定リストをクリアする実装になっています。**最新コードをビルド・プッシュ**してください。

### 8.5 モックモードで保存できない

`VITE_USE_MOCK_DATA=true` または Dataverse 取得失敗時の開発フォールバックでは、保存系は意図的にエラーになります。Power Apps 上・本番ビルドで確認してください。

### 8.6 SDK 初期化エラー

`PowerDataRuntime is not initialized` → ルートで `isInitialized` を待つ。Phase 1 の標準テンプレートから外れていないかも確認。

---

## 9. 他環境へのソリューション移行・インポート

### 9.1 `SecLib::CheckPrivilege` / `prvCreateEntity` 失敗

ソリューションに **テーブル（エンティティ）の新規作成**などのメタデータが含まれる場合、インポート実行ユーザーに **エンティティ作成権限**が必要です。

| 対処 |
|------|
| **システム管理者** またはメタデータ作成が許可されたロールでインポートする |
| 権限が付けられない場合は、**環境管理者に依頼**してインポートしてもらう |
| 本番環境でメタデータ変更が禁止の運用なら、**開発環境で先に展開**するなど方針を決める |

### 9.2 列の publisher 接頭辞

別環境では **`cr35d_` と `new_` が混在**する場合があります。添付メモ列の論理名は **インポート先の実列**に合わせて `src/schema/dataverse.ts` を調整してください。

---

## 10. Solution / pac（参考コマンド）

開発チームで `pac solution` を使う場合の例です。パスは環境に合わせて変更してください。

```bash
pac auth create --name MyDev --environment https://orgXXXXXX.crm7.dynamics.com
pac solution init --publisher-name MyPublisher --publisher-prefix new
# pac solution add-reference ... 
# pac solution push --solution-folder ./solutions/KnowledgeHub
```

---

## 11. 仕様メモ

### 投稿者名・メール

Power Apps SDK の `getContext()` から取得する想定で、フォーム上は読み取り専用表示です。

### 「削除」の意味

物理削除ではなく、**`new_publishstate` = Hidden** による非表示（ソフトデリート）です。

### 日付

一覧・検索の主な基準は **投稿日（`new_knowledgedate`）** です。

---

## 12. 参照リンク

- [Code Apps 開発標準（Geek）](https://github.com/geekfujiwara/CodeAppsDevelopmentStandard)
- Microsoft: [Power Apps code apps](https://learn.microsoft.com/power-apps/maker/code-apps/)（公式ドキュメントは製品版に合わせて検索）
