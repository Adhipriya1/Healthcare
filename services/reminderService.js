import supabase from '../config/supabase.js';

class ReminderService {
  // Schedule reminders for a prescription
  async schedulePrescriptionReminders(prescriptionId) {
    // Get prescription details with medicines
    const { data: prescription, error } = await supabase
      .from('prescriptions')
      .select(`
        *,
        patients(*),
        prescription_medicines(*)
      `)
      .eq('id', prescriptionId)
      .single();

    if (error) throw error;

    const reminders = [];
    const today = new Date();

    // Generate reminders for each medicine
    for (const medicine of prescription.prescription_medicines) {
      const startDate = new Date(medicine.start_date);
      const endDate = new Date(medicine.end_date);
      const times = medicine.times || ["09:00", "14:00", "20:00"];

      // Create reminders for each day of treatment
      for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
        for (const time of times) {
          const [hours, minutes] = time.split(':');
          const sendAt = new Date(date);
          sendAt.setHours(parseInt(hours), parseInt(minutes), 0, 0);

          // Only schedule future reminders
          if (sendAt > today) {
            reminders.push({
              patient_id: prescription.patient_id,
              prescription_id: prescriptionId,
              medicine_name: medicine.medicine_name,
              dose: medicine.dosage,
              send_at: sendAt.toISOString(),
              channel: 'sms',
              status: 'pending',
              payload: {
                patient_name: prescription.patients.name,
                medicine: medicine.medicine_name,
                dosage: medicine.dosage,
                time: time,
                instructions: medicine.instructions
              }
            });
          }
        }
      }
    }

    // Bulk insert reminders
    if (reminders.length > 0) {
      const { data, error: insertError } = await supabase
        .from('reminder_queue')
        .insert(reminders)
        .select();

      if (insertError) throw insertError;
      return { scheduled: reminders.length, reminders: data };
    }

    return { scheduled: 0, reminders: [] };
  }

  // Get pending reminders
  async getPendingReminders(limit = 100) {
    const { data, error } = await supabase
      .from('reminder_queue')
      .select(`
        *,
        patients(name, phone),
        prescriptions(status)
      `)
      .eq('status', 'pending')
      .lte('send_at', new Date().toISOString())
      .order('send_at', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return data;
  }

  // Update reminder status
  async updateReminderStatus(reminderId, status, errorMessage = null) {
    const updateData = { 
      status, 
      updated_at: new Date().toISOString() 
    };
    
    if (errorMessage) {
      updateData.error_message = errorMessage;
    }

    const { data, error } = await supabase
      .from('reminder_queue')
      .update(updateData)
      .eq('id', reminderId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Get patient reminders
  async getPatientReminders(patientId, status = null) {
    let query = supabase
      .from('reminder_queue')
      .select(`
        *,
        prescriptions(status, doctors(name)),
        prescription_medicines(instructions)
      `)
      .eq('patient_id', patientId)
      .order('send_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  // Cancel reminders for a prescription
  async cancelPrescriptionReminders(prescriptionId) {
    const { data, error } = await supabase
      .from('reminder_queue')
      .update({ 
        status: 'cancelled',
        updated_at: new Date().toISOString()
      })
      .eq('prescription_id', prescriptionId)
      .eq('status', 'pending')
      .select();

    if (error) throw error;
    return { cancelled: data.length };
  }
}

export default new ReminderService();