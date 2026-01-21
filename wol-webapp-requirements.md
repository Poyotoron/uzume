# WOL Web Application 要件定義書

## 1. プロジェクト概要

### 1.1 プロジェクト名
**Uzume（ウズメ）** - Wake-on-LAN パケット送信 Web アプリケーション

### 1.2 命名由来
**天鈿女命（アメノウズメノミコト）** - 日本神話に登場する芸能の女神

天照大神が天岩戸に隠れて世界が闘に包まれた際、岩戸の前で舞い踊り、天照大神を岩戸から**呼び起こした**神様です。

この神話になぞらえ、ネットワーク上で眠っている（電源が切れている）デバイスを**起こす**本アプリケーションに「ウズメ」と名付けました。

```
┌─────────────────────────────────────────────────┐
│                                                 │
│    天岩戸神話           WOL                     │
│    ─────────           ───                     │
│    天照大神       ←→   眠っているデバイス        │
│    天岩戸         ←→   電源OFF状態              │
│    ウズメの舞     ←→   Magic Packet送信         │
│    岩戸が開く     ←→   デバイス起動              │
│                                                 │
└─────────────────────────────────────────────────┘
```

### 1.3 目的
ネットワーク上のデバイスに対してWake-on-LAN（WOL）パケットを送信し、リモートで電源を投入できるWebアプリケーションを構築する。

### 1.4 デプロイ環境
- Proxmox VE上のLXCコンテナ（Debian/Ubuntu推奨）
- コンテナはブリッジネットワークに接続し、同一セグメント内のデバイスにWOLパケットを送信可能な構成

---

## 2. 機能要件

### 2.1 デバイス管理機能

#### 2.1.1 デバイス登録
- 以下の情報を登録できること
  - デバイス名（必須、最大50文字）
  - IPアドレス（任意、形式バリデーション付き）
  - MACアドレス（必須、形式バリデーション付き）
- 登録時にMACアドレスの重複チェックを行う

#### 2.1.2 デバイス一覧表示
- 登録済みデバイスを一覧表示
- 各デバイスに対して以下の情報を表示
  - デバイス名
  - IPアドレス
  - MACアドレス
  - 登録日時
- 一覧は登録順または名前順でソート可能

#### 2.1.3 デバイス編集
- 登録済みデバイスの情報を編集できること

#### 2.1.4 デバイス削除
- 登録済みデバイスを削除できること
- 削除前に確認ダイアログを表示

### 2.2 WOLパケット送信機能

#### 2.2.1 個別送信
- デバイス一覧から特定のデバイスを選択してWOLパケットを送信
- 送信ボタンクリックで即座に送信
- 送信結果（成功/失敗）をユーザーに通知

#### 2.2.2 送信履歴（オプション）
- WOLパケット送信履歴を記録
- 送信日時、対象デバイス、送信結果を保存

### 2.3 ステータス確認機能（オプション）

#### 2.3.1 Ping確認
- 登録済みデバイスに対してPingを実行し、オンライン/オフライン状態を表示
- 自動更新または手動更新で状態を確認

---

## 3. 非機能要件

### 3.1 パフォーマンス
- ページ読み込み時間: 2秒以内
- WOLパケット送信のレスポンス: 1秒以内

### 3.2 可用性
- Proxmoxコンテナの起動と同時にサービスが自動起動

### 3.3 セキュリティ
- ローカルネットワーク内での使用を想定
- 基本認証またはシンプルなパスワード認証（オプション）
- SQLインジェクション対策
- XSS対策

### 3.4 運用性
- Dockerなしでの軽量デプロイ
- 設定ファイルによる簡単なカスタマイズ
- ログ出力機能

---

## 4. 技術スタック

### 4.1 バックエンド
```
言語: Node.js (v18 LTS以上)
フレームワーク: Express.js
WOL送信: wake_on_lan パッケージ（純粋なNode.js実装、外部コマンド不要）
```

**選定理由:**
- `wake_on_lan`パッケージはNode.jsネイティブでUDPパケットを生成・送信
- 外部コマンド（wakeonlan, etherwake）に依存しないため、コンテナ環境での互換性が高い
- シンプルで軽量

### 4.2 フロントエンド
```
言語: TypeScript
フレームワーク: React 18
UIライブラリ: Tailwind CSS
ビルドツール: Vite
```

### 4.3 データベース
```
DBMS: SQLite3
ORM: better-sqlite3（同期API、シンプルで高速）
```

**選定理由:**
- ファイルベースで追加サービス不要
- 小規模データに最適
- バックアップが容易（単一ファイル）

### 4.4 プロセス管理
```
PM2 または systemd
```

---

## 5. システムアーキテクチャ

### 5.1 構成図

```
┌─────────────────────────────────────────────────────────┐
│                    Proxmox LXC Container                │
│  ┌───────────────────────────────────────────────────┐  │
│  │                      Uzume                        │  │
│  │  ┌─────────────┐      ┌─────────────────────┐    │  │
│  │  │   React     │      │    Express.js       │    │  │
│  │  │  Frontend   │◄────►│    Backend API      │    │  │
│  │  │  (Vite)     │      │                     │    │  │
│  │  └─────────────┘      └──────────┬──────────┘    │  │
│  │                                  │               │  │
│  │                       ┌──────────┴──────────┐    │  │
│  │                       │                     │    │  │
│  │                 ┌─────▼─────┐    ┌──────────▼──┐ │  │
│  │                 │  SQLite   │    │ wake_on_lan │ │  │
│  │                 │    DB     │    │   (UDP)     │ │  │
│  │                 └───────────┘    └──────┬──────┘ │  │
│  └───────────────────────────────────────────────────┘  │
└────────────────────────────────────┬────────────────────┘
                                     │ Magic Packet (UDP:9)
                                     ▼
                    ┌────────────────────────────────┐
                    │      Local Network Devices     │
                    │   (PC, Server, NAS, etc.)      │
                    └────────────────────────────────┘
```

### 5.2 ディレクトリ構成

```
uzume/
├── backend/
│   ├── src/
│   │   ├── index.ts          # エントリーポイント
│   │   ├── routes/
│   │   │   └── devices.ts    # デバイスAPI
│   │   ├── services/
│   │   │   ├── database.ts   # DB操作
│   │   │   └── wol.ts        # WOL送信ロジック
│   │   └── types/
│   │       └── device.ts     # 型定義
│   ├── data/
│   │   └── wol.db            # SQLiteデータベース
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── DeviceList.tsx
│   │   │   ├── DeviceForm.tsx
│   │   │   └── DeviceCard.tsx
│   │   ├── hooks/
│   │   │   └── useDevices.ts
│   │   ├── types/
│   │   │   └── device.ts
│   │   └── api/
│   │       └── client.ts
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── README.md
└── ecosystem.config.js       # PM2設定
```

---

## 6. データベース設計

### 6.1 devicesテーブル

| カラム名    | データ型     | 制約                          | 説明                     |
| ----------- | ------------ | ----------------------------- | ------------------------ |
| id          | INTEGER      | PRIMARY KEY AUTOINCREMENT     | デバイスID               |
| name        | TEXT         | NOT NULL                      | デバイス名               |
| ip_address  | TEXT         | NULL                          | IPアドレス               |
| mac_address | TEXT         | NOT NULL UNIQUE               | MACアドレス              |
| created_at  | DATETIME     | DEFAULT CURRENT_TIMESTAMP     | 登録日時                 |
| updated_at  | DATETIME     | DEFAULT CURRENT_TIMESTAMP     | 更新日時                 |

### 6.2 wol_logsテーブル（オプション）

| カラム名    | データ型     | 制約                          | 説明                     |
| ----------- | ------------ | ----------------------------- | ------------------------ |
| id          | INTEGER      | PRIMARY KEY AUTOINCREMENT     | ログID                   |
| device_id   | INTEGER      | FOREIGN KEY                   | 対象デバイスID           |
| sent_at     | DATETIME     | DEFAULT CURRENT_TIMESTAMP     | 送信日時                 |
| success     | BOOLEAN      | NOT NULL                      | 送信成功/失敗            |

### 6.3 DDL

```sql
-- devicesテーブル
CREATE TABLE IF NOT EXISTS devices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    ip_address TEXT,
    mac_address TEXT NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- MACアドレス検索用インデックス
CREATE INDEX IF NOT EXISTS idx_devices_mac ON devices(mac_address);

-- wol_logsテーブル（オプション）
CREATE TABLE IF NOT EXISTS wol_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id INTEGER NOT NULL,
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    success BOOLEAN NOT NULL DEFAULT 1,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
);
```

---

## 7. API設計

### 7.1 エンドポイント一覧

| メソッド | エンドポイント         | 説明                         |
| -------- | ---------------------- | ---------------------------- |
| GET      | /api/devices           | デバイス一覧取得             |
| GET      | /api/devices/:id       | デバイス詳細取得             |
| POST     | /api/devices           | デバイス登録                 |
| PUT      | /api/devices/:id       | デバイス更新                 |
| DELETE   | /api/devices/:id       | デバイス削除                 |
| POST     | /api/devices/:id/wake  | WOLパケット送信              |
| GET      | /api/devices/:id/ping  | Ping実行（オプション）       |

### 7.2 リクエスト/レスポンス仕様

#### GET /api/devices
**Response (200 OK):**
```json
{
  "devices": [
    {
      "id": 1,
      "name": "Gaming PC",
      "ip_address": "192.168.1.100",
      "mac_address": "AA:BB:CC:DD:EE:FF",
      "created_at": "2025-01-21T10:00:00Z",
      "updated_at": "2025-01-21T10:00:00Z"
    }
  ]
}
```

#### POST /api/devices
**Request:**
```json
{
  "name": "Gaming PC",
  "ip_address": "192.168.1.100",
  "mac_address": "AA:BB:CC:DD:EE:FF"
}
```

**Response (201 Created):**
```json
{
  "id": 1,
  "name": "Gaming PC",
  "ip_address": "192.168.1.100",
  "mac_address": "AA:BB:CC:DD:EE:FF",
  "created_at": "2025-01-21T10:00:00Z",
  "updated_at": "2025-01-21T10:00:00Z"
}
```

**Error Response (400 Bad Request):**
```json
{
  "error": "Invalid MAC address format"
}
```

#### POST /api/devices/:id/wake
**Response (200 OK):**
```json
{
  "success": true,
  "message": "WOL packet sent to AA:BB:CC:DD:EE:FF"
}
```

**Error Response (404 Not Found):**
```json
{
  "error": "Device not found"
}
```

---

## 8. UI/UX設計

### 8.1 画面構成

```
┌──────────────────────────────────────────────────────────┐
│  ⛩️ Uzume                                  [+ デバイス追加] │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │  🖥️ Gaming PC                                      │  │
│  │  IP: 192.168.1.100                                 │  │
│  │  MAC: AA:BB:CC:DD:EE:FF                            │  │
│  │  ● オフライン                                       │  │
│  │                                                    │  │
│  │  [⚡ 起動]  [✏️ 編集]  [🗑️ 削除]                    │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │  🖥️ NAS Server                                     │  │
│  │  IP: 192.168.1.50                                  │  │
│  │  MAC: 11:22:33:44:55:66                            │  │
│  │  ● オンライン                                       │  │
│  │                                                    │  │
│  │  [⚡ 起動]  [✏️ 編集]  [🗑️ 削除]                    │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

### 8.2 デバイス登録モーダル

```
┌────────────────────────────────────────┐
│  デバイスを追加                    [×]  │
├────────────────────────────────────────┤
│                                        │
│  デバイス名 *                          │
│  ┌────────────────────────────────┐   │
│  │ Gaming PC                      │   │
│  └────────────────────────────────┘   │
│                                        │
│  IPアドレス                            │
│  ┌────────────────────────────────┐   │
│  │ 192.168.1.100                  │   │
│  └────────────────────────────────┘   │
│                                        │
│  MACアドレス *                         │
│  ┌────────────────────────────────┐   │
│  │ AA:BB:CC:DD:EE:FF              │   │
│  └────────────────────────────────┘   │
│                                        │
│        [キャンセル]  [登録する]         │
└────────────────────────────────────────┘
```

### 8.3 トースト通知

- 成功: 緑色背景「WOLパケットを送信しました」
- エラー: 赤色背景「送信に失敗しました」
- 情報: 青色背景「デバイスを登録しました」

---

## 9. セキュリティ考慮事項

### 9.1 入力バリデーション

```typescript
// MACアドレスバリデーション
const MAC_REGEX = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;

// IPアドレスバリデーション
const IP_REGEX = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;

// デバイス名サニタイズ
const sanitizeName = (name: string) => name.trim().slice(0, 50);
```

### 9.2 SQLインジェクション対策
- プリペアドステートメントを使用（better-sqlite3の標準機能）

### 9.3 XSS対策
- Reactの自動エスケープ機能を活用
- ユーザー入力は表示前にサニタイズ

### 9.4 ネットワーク制限（推奨）
- リバースプロキシでローカルIPからのアクセスのみ許可
- または基本認証を設定

---

## 10. デプロイ手順

### 10.1 LXCコンテナ準備

```bash
# Proxmox上でUbuntu 22.04 LXCコンテナを作成
# ネットワーク: ブリッジ接続（vmbr0等）
# メモリ: 512MB以上推奨
# ディスク: 2GB以上

# コンテナ内でNode.jsインストール
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# PM2インストール
sudo npm install -g pm2
```

### 10.2 アプリケーションデプロイ

```bash
# リポジトリクローン
git clone <repository-url> /opt/uzume
cd /opt/uzume

# バックエンドセットアップ
cd backend
npm install
npm run build

# フロントエンドビルド
cd ../frontend
npm install
npm run build

# PM2で起動
cd ..
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### 10.3 PM2設定ファイル

```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'uzume',
    script: './backend/dist/index.js',
    cwd: '/opt/uzume',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '200M'
  }]
};
```

---

## 11. 環境変数

| 変数名          | デフォルト値     | 説明                     |
| --------------- | ---------------- | ------------------------ |
| PORT            | 3000             | サーバーポート           |
| DB_PATH         | ./data/wol.db    | SQLiteファイルパス       |
| WOL_PORT        | 9                | WOL送信ポート（通常9）   |
| BROADCAST_ADDR  | 255.255.255.255  | ブロードキャストアドレス |

---

## 12. 今後の拡張案（オプション）

1. **認証機能**: JWT認証またはBasic認証
2. **グループ管理**: デバイスをグループ分けして一括起動
3. **スケジュール機能**: 指定時刻に自動でWOL送信
4. **Webhook連携**: 外部サービスからのトリガーでWOL実行
5. **ダークモード**: UI切り替え機能
6. **PWA対応**: モバイルからのアクセス最適化

---

## 13. 開発フェーズ

### Phase 1: MVP（必須機能）
- [ ] バックエンドAPI実装
- [ ] SQLiteデータベース構築
- [ ] WOL送信機能実装
- [ ] フロントエンド基本UI
- [ ] デバイスCRUD機能

### Phase 2: 品質向上
- [ ] バリデーション強化
- [ ] エラーハンドリング改善
- [ ] UI/UXブラッシュアップ
- [ ] Ping確認機能

### Phase 3: 運用対応
- [ ] ログ機能
- [ ] 認証機能（オプション）
- [ ] デプロイドキュメント整備
