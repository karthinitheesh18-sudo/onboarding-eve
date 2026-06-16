import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

export let supabase: SupabaseClient | null = null;
export let isConfigured = false;

if (supabaseUrl && supabaseAnonKey && supabaseUrl !== 'YOUR_SUPABASE_URL' && supabaseAnonKey !== 'YOUR_SUPABASE_ANON_KEY') {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
    isConfigured = true;
    console.log("Supabase initialized successfully.");
  } catch (error) {
    console.warn("Failed to initialize active Supabase client:", error);
    supabase = null;
  }
} else {
  console.log("Supabase is not configured yet. Fallback to high-fidelity simulated local cloud sync.");
}

// Memory/Local storage helper to mimic Supabase operations perfectly when offline or unconfigured
export const mockSupabaseDb = {
  async insertProfile(data: any) {
    // Generate UUID if not present
    const id = data.id || `profile_${Math.floor(100000 + Math.random() * 900000)}`;
    const newRecord = {
      ...data,
      id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    // Save to localStorage
    localStorage.setItem(`eve_profile_${id}`, JSON.stringify(newRecord));
    localStorage.setItem('eve_active_profile_id', id);
    
    // Mock network latency (500ms)
    await new Promise(resolve => setTimeout(resolve, 500));
    return { data: newRecord, error: null };
  },

  async updateProfile(id: string, data: any) {
    const existing = localStorage.getItem(`eve_profile_${id}`);
    const parsed = existing ? JSON.parse(existing) : {};
    
    const updatedRecord = {
      ...parsed,
      ...data,
      updated_at: new Date().toISOString()
    };
    
    localStorage.setItem(`eve_profile_${id}`, JSON.stringify(updatedRecord));
    
    // Mock network latency
    await new Promise(resolve => setTimeout(resolve, 500));
    return { data: updatedRecord, error: null };
  },

  async getProfile(id: string) {
    const existing = localStorage.getItem(`eve_profile_${id}`);
    await new Promise(resolve => setTimeout(resolve, 300));
    
    if (existing) {
      return { data: JSON.parse(existing), error: null };
    }
    return { data: null, error: new Error("Profile not found") };
  }
};
