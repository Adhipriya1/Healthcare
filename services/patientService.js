import supabase from '../config/supabase';

export class PatientService {
  // Get patient by ID
  static async getPatient(patientId: string) {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single();

    if (error) throw error;
    return data;
  }

  // Get patient prescriptions
  static async getPatientPrescriptions(patientId: string) {
    const { data, error } = await supabase
      .from('prescriptions')
      .select(`
        *,
        doctors(name, specialization),
        prescription_medicines(*)
      `)
      .eq('patient_id', patientId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  // Get patient appointments
  static async getPatientAppointments(patientId: string) {
    const { data, error } = await supabase
      .from('appointments')
      .select(`
        *,
        doctors(name, specialization, phone)
      `)
      .eq('patient_id', patientId)
      .order('scheduled_date', { ascending: true })
      .order('scheduled_time', { ascending: true });

    if (error) throw error;
    return data;
  }

  // Get patient medicine history
  static async getPatientMedicineHistory(patientId: string) {
    const { data, error } = await supabase
      .from('patient_medicine_history')
      .select('*')
      .eq('patient_id', patientId)
      .order('start_date', { ascending: false });

    if (error) throw error;
    return data;
  }

  // Update patient profile
  static async updatePatient(patientId: string, updates: Partial<Patient>) {
    const { data, error } = await supabase
      .from('patients')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', patientId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}