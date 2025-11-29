import supabase from '../config/supabase.js';

class ApiBridgeService {
  // Get dashboard statistics
  async getDashboardStats() {
    const [
      patientsCount,
      prescriptionsCount,
      pendingReminders,
      lowStockCount
    ] = await Promise.all([
      supabase.from('patients').select('*', { count: 'exact', head: true }),
      supabase.from('prescriptions').select('*', { count: 'exact', head: true }),
      supabase.from('reminder_queue').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('pharmacy_stock').select('*', { count: 'exact', head: true }).lte('current_stock', 'threshold')
    ]);

    // Recent prescriptions
    const { data: recentPrescriptions } = await supabase
      .from('prescriptions')
      .select(`
        *,
        patients(name),
        doctors(name)
      `)
      .order('created_at', { ascending: false })
      .limit(5);

    return {
      overview: {
        total_patients: patientsCount.count || 0,
        total_prescriptions: prescriptionsCount.count || 0,
        pending_reminders: pendingReminders.count || 0,
        low_stock_items: lowStockCount.count || 0
      },
      recent_prescriptions: recentPrescriptions || []
    };
  }

  // Get patient complete profile
  async getPatientCompleteProfile(patientId) {
    const [
      patientData,
      prescriptions,
      reminders,
      medicineHistory
    ] = await Promise.all([
      supabase.from('patients').select('*').eq('id', patientId).single(),
      supabase
        .from('prescriptions')
        .select(`
          *,
          doctors(name, specialization),
          prescription_medicines(*)
        `)
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false }),
      supabase
        .from('reminder_queue')
        .select('*')
        .eq('patient_id', patientId)
        .order('send_at', { ascending: false })
        .limit(10),
      supabase
        .from('patient_medicine_history')
        .select('*')
        .eq('patient_id', patientId)
        .order('start_date', { ascending: false })
        .limit(20)
    ]);

    return {
      patient: patientData.data,
      prescriptions: prescriptions.data || [],
      reminders: reminders.data || [],
      medicine_history: medicineHistory.data || []
    };
  }

  // Search across multiple tables
  async globalSearch(query) {
    const [patients, doctors, medicines, prescriptions] = await Promise.all([
      supabase
        .from('patients')
        .select('id, name, patient_identifier, phone')
        .or(`name.ilike.%${query}%,patient_identifier.ilike.%${query}%,phone.ilike.%${query}%`)
        .limit(5),
      supabase
        .from('doctors')
        .select('id, name, specialization, license_no')
        .or(`name.ilike.%${query}%,specialization.ilike.%${query}%,license_no.ilike.%${query}%`)
        .limit(5),
      supabase
        .from('medicines')
        .select('id, name, description')
        .ilike('name', `%${query}%`)
        .limit(5),
      supabase
        .from('prescriptions')
        .select('id, status, created_at, patients(name)')
        .ilike('patients.name', `%${query}%`)
        .limit(5)
    ]);

    return {
      patients: patients.data || [],
      doctors: doctors.data || [],
      medicines: medicines.data || [],
      prescriptions: prescriptions.data || []
    };
  }
}

export default new ApiBridgeService();