# Uzume

Wake on LAN送信Webアプリ

## 必要環境

- Node.js 18以上
- npm
- PM2（本番環境用）

## セットアップ

### 1. リポジトリをクローン

```bash
git clone <repository-url>
cd uzume
```

### 2. バックエンドのセットアップ

```bash
cd backend
npm install
npm run build
cd ..
```

### 3. フロントエンドのセットアップ

```bash
cd frontend
npm install
npm run build
cd ..
```

## 実行方法

### 開発環境

バックエンドとフロントエンドを別々に起動します。

**バックエンド（ポート3000）:**
```bash
cd backend
npm run dev
```

**フロントエンド（ポート5173）:**
```bash
cd frontend
npm run dev
```

### 本番環境

PM2を使用してバックエンドを起動します。フロントエンドはビルド済みの静的ファイルがバックエンドから配信されます。

```bash
# PM2をインストール（初回のみ）
npm install -g pm2

# アプリを起動
pm2 start ecosystem.config.js

# 起動確認
pm2 status

# ログ確認
pm2 logs uzume

# 停止
pm2 stop uzume

# 再起動
pm2 restart uzume
```

**自動起動設定（サーバー再起動時）:**
```bash
pm2 startup
pm2 save
```

## アクセス

ブラウザで以下にアクセス:
- 本番: `http://localhost:3000`
- 開発: `http://localhost:5173`

## 機能

- デバイス管理（追加・編集・削除）
- WOLパケット送信
- Web UIからのアプリ更新（mainブランチからpull & ビルド）

## API

| メソッド | エンドポイント | 説明 |
|---------|---------------|------|
| GET | /api/devices | デバイス一覧取得 |
| GET | /api/devices/:id | デバイス詳細取得 |
| POST | /api/devices | デバイス登録 |
| PUT | /api/devices/:id | デバイス更新 |
| DELETE | /api/devices/:id | デバイス削除 |
| POST | /api/devices/:id/wake | WOLパケット送信 |
| GET | /api/deploy/status | Gitステータス取得 |
| POST | /api/deploy/update | アプリ更新実行 |

## ディレクトリ構成

```
uzume/
├── backend/           # Express.js バックエンド
│   ├── src/
│   │   ├── routes/    # APIルート
│   │   ├── services/  # ビジネスロジック
│   │   └── types/     # 型定義
│   └── data/          # SQLiteデータベース
├── frontend/          # React フロントエンド
│   └── src/
│       ├── components/
│       ├── hooks/
│       ├── api/
│       └── types/
└── ecosystem.config.js # PM2設定
```
