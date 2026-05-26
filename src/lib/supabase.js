import { createClient } from '@supabase/supabase-js'

// Supabaseクライアントの初期化（.envから環境変数を読み込む）
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
