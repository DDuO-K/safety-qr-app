import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rmbsygynrinlxqvgtrdi.supabase.co/rest/v1/'.trim();
const supabaseAnonKey = 'sb_publishable_sLcg7zb6u8IhydfPA_MiHA_xk3p82lw'.trim();

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
