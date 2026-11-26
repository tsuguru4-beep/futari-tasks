// Supabase の接続情報。anon（publishable）キーはブラウザに配る前提のキーなので、ここに書いてよい（データは RLS で守る）
export const CONFIG = {
  supabaseUrl: 'https://pwpyukplpaazjlkcawrb.supabase.co',
  supabaseKey: 'sb_publishable__YYSFSDn2B3pp-IX_E4SFA_NqouQG4k',
  // ペア（夫婦）ごとに共有アカウントが1つある。メールは「ペアID@loginDomain」、合言葉はそのパスワード
  loginDomain: 'example.com',
};

// ペアIDに使える文字（半角英小文字・数字・- _）
export const PAIR_ID_PATTERN = /^[a-z0-9_-]{2,32}$/;
export const pairEmail = (pairId: string) => `${pairId}@${CONFIG.loginDomain}`;
export const pairIdFromEmail = (email: string | undefined) => email?.split('@')[0] ?? '';

// 接続情報が未設定のあいだは、この端末の中だけで動くお試しモードにする
export const isDemo = !CONFIG.supabaseUrl || !CONFIG.supabaseKey;
