# ふたりのタスク

夫婦2人で家事・用事・計画を共有するスマホ向けWebアプリ（PWA）。複数の夫婦（ペア）が同じアプリを使え、データはペアごとに分かれる。

- Vite + React + TypeScript + vite-plugin-pwa
- データは Supabase（Postgres + Realtime）。ペア1組＝Supabase のユーザー1人。ログインは「ペアID＋合言葉」（メール `ペアID@example.com` とそのパスワード）
- RLS で、各ペアは自分たちのデータ（owner_id が自分）しか読み書きできない
- `src/config.ts` が空のあいだは「お試しモード」（端末の localStorage のみ、共有されない）
- GitHub Pages に公開（main に push すると GitHub Actions がビルド）

## Supabase の準備（最初に1回）

1. https://supabase.com で無料プロジェクトを作る（Region は Tokyo）
2. **SQL Editor** を開き、`supabase/setup.sql` の中身を貼り付けて **Run**
3. **Authentication → Sign In / Providers** で **Allow new users to sign up をオフ**にする
   （オンのままだと、合言葉を知らない人でもアカウントを作って中を見られてしまう）
4. 最初のペアを下の「夫婦（ペア）を増やす」の手順で追加する
5. **Project Settings → API Keys** で次の2つをコピー
   - Project URL（`https://xxxx.supabase.co`）
   - Publishable key（`sb_publishable_...`。古いプロジェクトなら anon key）
6. `src/config.ts` に URL・キーを書いて push

## 夫婦（ペア）を増やす

アプリの変更は不要。Supabase の画面だけで済む。

1. ペアIDを決める（半角の英小文字・数字・`-` `_`、2〜32文字。例 `tanaka`）
2. **Authentication → Users → Add user → Create new user**
   - Email：`ペアID@example.com`（実在しなくてよい）
   - Password：その夫婦の合言葉（6文字以上）
   - **Auto Confirm User** にチェック
3. その夫婦に、アプリのURL・ペアID・合言葉を伝える
   - 管理者（Supabase にログインできる人）からは全ペアのデータが見えることも伝えておく

合言葉を変えるときは、Users の一覧でそのユーザーを開いてパスワードを変える。
ペアをやめるときはユーザーを削除する（そのペアのタスクとプロジェクトも消える）。

## 更新の記録

- `supabase/002_canceled.sql`：「やめた」の列を追加
- `supabase/003_pairs.sql`：複数ペア対応。旧共有アカウント `futari@example.com` をペアID `numabe` に変え、既存データを numabe のものにする
- `supabase/004_notes.sql`：日々のメモ（notes 表）を追加。ペアの2人で共有、author に書いた人

無料プランは1週間アクセスがないと一時停止する。止まったら Supabase の画面から再開できる（データは消えない）。

## 開発

```
npm install
npm run dev
npm run build
```
