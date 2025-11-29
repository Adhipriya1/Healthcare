import supabase from '../config/supabase';

export class AppointmentService {
  // Get all doctors
  static async getDoctors() {
    const { data, error } = await supabase
      .from('doctors')
      .select('*')
      .order('name');

    if (error) throw error;
    return data;
  }

  // Get available time slots for a doctor
  static async getAvailableSlots(doctorId: string, date: string) {
    const { data: existingAppointments, error } = await supabase
      .from('appointments')
      .select('scheduled_time')
      .eq('doctor_id', doctorId)
      .eq('scheduled_date', date)
      .in('status', ['scheduled', 'confirmed']);

    if (error) throw error;

    // Get doctor's available hours
    const { data: doctor } = await supabase
      .from('doctors')
      .select('available_hours')
      .eq('id', doctorId)
      .single();

    const availableHours = doctor?.available_hours || ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"];
    const bookedSlots = existingAppointments?.map(apt => apt.scheduled_time) || [];
    
    return availableHours.filter(slot => !bookedSlots.includes(slot));
  }

  // Create new appointment
  static async createAppointment(appointmentData: {
    patient_id: string;
    doctor_id: string;
    scheduled_date: string;
    scheduled_time: string;
    reason: string;
    urgency: 'routine' | 'urgent' | 'emergency';
    notes?: string;
  }) {
    const { data, error } = await supabase
      .from('appointments')
      .insert([{
        ...appointmentData,
        status: 'scheduled'
      }])
      .select(`
        *,
        patients(name, phone),
        doctors(name, specialization)
      `)
      .single();

    if (error) throw error;
    return data;
  }

  // Cancel appointment
  static async cancelAppointment(appointmentId: string) {
    const { data, error } = await supabase
      .from('appointments')
      .update({ status: 'cancelled' })
      .eq('id', appointmentId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Reschedule appointment
  static async rescheduleAppointment(appointmentId: string, newDate: string, newTime: string) {
    const { data, error } = await supabase
      .from('appointments')
      .update({ 
        scheduled_date: newDate, 
        scheduled_time: newTime,
        updated_at: new Date().toISOString()
      })
      .eq('id', appointmentId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}