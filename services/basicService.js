import supabase from '../config/supabase.js';

export class BasicService {
  static async getPatients() {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  static async getDoctors() {
    const { data, error } = await supabase
      .from('doctors')
      .select('*')
      .order('name');

    if (error) throw error;
    return data;
  }

  static async getPrescriptions() {
    const { data, error } = await supabase
      .from('prescriptions')
      .select(`
        *,
        patients(name, patient_identifier),
        doctors(name, specialization)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  static async getPharmacyStock() {
    const { data, error } = await supabase
      .from('pharmacy_stock')
      .select('*')
      .order('medicine_name');

    if (error) throw error;
    return data;
  }
}

export default BasicService;