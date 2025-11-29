export interface Patient {
    id: string;
    name: string;
    dob?: string;
    gender?: string;
    phone: string;
    email?: string;
    patient_identifier?: string;
    consent: boolean;
    created_at: string;
    updated_at: string;
  }
  
  export interface Appointment {
    id: string;
    patient_id: string;
    doctor_id: string;
    scheduled_date: string;
    scheduled_time: string;
    reason: string;
    urgency: 'routine' | 'urgent' | 'emergency';
    status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
    notes?: string;
    created_at: string;
    updated_at: string;
  }
  
  export interface Doctor {
    id: string;
    name: string;
    specialization: string;
    license_no: string;
    phone: string;
    email: string;
    available_hours: string[];
    created_at: string;
  }
  
  export interface EmergencySymptoms {
    chest_pain: boolean;
    difficulty_breathing: boolean;
    severe_bleeding: boolean;
    loss_of_consciousness: boolean;
    severe_burn: boolean;
    seizure: boolean;
    other: string;
  }
  
  export interface ChatMessage {
    id: string;
    type: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
    isEmergency?: boolean;
  }