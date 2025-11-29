import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// Get all medicines
export async function getMedicines() {
  return await supabase.from('prescription_medicines').select('*');
}

// Get medicine by ID
export async function getMedicineById(id) {
  return await supabase.from('prescription_medicines').select('*').eq('id', id).single();
}

// Create new medicine
export async function createMedicine(data) {
  return await supabase.from('prescription_medicines').insert([data]);
}

// Update medicine
export async function updateMedicine(id, updates) {
  return await supabase.from('prescription_medicines').update(updates).eq('id', id);
}

// Delete medicine
export async function deleteMedicine(id) {
  return await supabase.from('prescription_medicines').delete().eq('id', id);
}
