# SecretaryAI - パーソナルAI秘書

Google CalendarとTasksを統合したNext.js製AIパーソナル秘書アプリです。Claude AIが毎朝の予定をまとめ、優先事項に基づいた行動提案を行います。

## 機能

- **Google OAuth ログイン** - NextAuth v4によるセキュアな認証
- **Google Calendar 連携** - 今日・明日のカレンダー予定を自動取得
- **Google Tasks 連携** - 未完了タスクを一覧表示
- **AIブリーフィング** - Claude APIが予定とタスクを分析し、毎朝のサマリーと行動提案を生成
- **プロフィール設定** - 優先事項・勤務時間・目標をカスタマイズ
- **ブラウザプッシュ通知** - 設定時刻にAIサマリーを通知

## セットアップ

### 1. Google Cloud Console の設定

1. [Google Cloud Console](https://console.cloud.google.com/) でプロジェクトを作成
2. **APIとサービス > ライブラリ** から以下を有効化:
   - Google Calendar API
   - Google Tasks API
3. **APIとサービス > 認証情報** でOAuth 2.0クライアントIDを作成:
   - アプリケーションの種類: **ウェブアプリケーション**
   - 承認済みのリダイレクトURI: `http://localhost:3000/api/auth/callback/google`
4. **OAuth同意画面** を設定し、スコープに以下を追加:
   - `https://www.googleapis.com/auth/calendar.readonly`
   - `https://www.googleapis.com/auth/tasks.readonly`

### 2. 環境変数の設定

`.env.local.example` をコピーして `.env.local` を作成:

```bash
cp .env.local.example .env.local
```

`.env.local` を編集:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<openssl rand -base64 32 で生成したランダム文字列>
GOOGLE_CLIENT_ID=<Google Cloud ConsoleのクライアントID>
GOOGLE_CLIENT_SECRET=<Google Cloud ConsoleのクライアントシークレT>
ANTHROPIC_API_KEY=<Anthropic APIキー>
```

**NEXTAUTH_SECRET の生成例:**
```bash
openssl rand -base64 32
```

### 3. Anthropic API キーの取得

[Anthropic Console](https://console.anthropic.com/) でAPIキーを取得してください。

### 4. 依存関係のインストールと起動

```bash
npm install
npm run dev
```

ブラウザで `http://localhost:3000` を開きます。

## 使い方

1. **ログイン** - 「Googleでログイン」をクリックし、Google認証を完了
2. **プロフィール設定** - 名前・優先事項・勤務時間・目標・通知時刻を入力
3. **ダッシュボード** - 今日の予定・タスク・AIブリーフィングを確認
4. **通知設定** - 「通知を有効にする」をクリックしてブラウザ通知を許可

## 本番デプロイ (Vercel)

1. [Vercel](https://vercel.com/) にリポジトリを連携
2. 環境変数を Vercel のダッシュボードで設定
3. `NEXTAUTH_URL` を本番URLに変更
4. Google Cloud Console のリダイレクトURIに本番URLを追加:
   `https://your-app.vercel.app/api/auth/callback/google`

## ファイル構成

```
SecretaryAI-nextjs/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts  # NextAuth設定
│   │   ├── calendar/route.ts            # Calendar API
│   │   ├── tasks/route.ts               # Tasks API
│   │   └── summary/route.ts             # Claude AI サマリー
│   ├── dashboard/page.tsx               # メインダッシュボード
│   ├── login/page.tsx                   # ログインページ
│   ├── setup/page.tsx                   # プロフィール設定
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── CalendarEvents.tsx               # カレンダーイベント表示
│   ├── DailySummary.tsx                 # AIサマリーカード
│   ├── NotificationManager.tsx          # プッシュ通知管理
│   ├── Providers.tsx                    # NextAuth SessionProvider
│   └── TaskList.tsx                     # タスク一覧
├── lib/
│   ├── claude.ts                        # Anthropic API クライアント
│   └── google.ts                        # Google APIs クライアント
├── types/
│   └── index.ts                         # TypeScript型定義
├── public/
│   └── sw.js                            # Service Worker
├── .env.local.example
└── package.json
```

## 技術スタック

- **フレームワーク**: Next.js 15 (App Router)
- **認証**: NextAuth.js v4
- **スタイリング**: Tailwind CSS
- **AI**: Anthropic Claude API (claude-sonnet-4-6)
- **Google APIs**: googleapis (Calendar v3, Tasks v1)
- **言語**: TypeScript
