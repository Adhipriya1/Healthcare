import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

export async function getDoctors() {
  return await supabase.from('doctors').select('*');
}

export async function getDoctorById(id) {
  return await supabase.from('doctors').select('*').eq('id', id).single();
}

export async function createDoctor(data) {
  return await supabase.from('doctors').insert([data]);
}

export async function updateDoctor(id, updates) {
  return await supabase.from('doctors').update(updates).eq('id', id);
}

export async function deleteDoctor(id) {
  return await supabase.from('doctors').delete().eq('id', id);
}
