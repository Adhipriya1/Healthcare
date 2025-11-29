import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

export async function getPrescriptions() {
  return await supabase.from('prescriptions').select('*');
}

export async function getPrescriptionById(id) {
  return await supabase.from('prescriptions').select('*').eq('id', id).single();
}

export async function createPrescription(data) {
  return await supabase.from('prescriptions').insert([data]);
}

export async function updatePrescription(id, updates) {
  return await supabase.from('prescriptions').update(updates).eq('id', id);
}

export async function deletePrescription(id) {
  return await supabase.from('prescriptions').delete().eq('id', id);
}
