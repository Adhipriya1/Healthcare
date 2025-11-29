import { AppointmentService } from './appointmentService';
import { PatientService } from './patientService';

export class ChatbotService {
  private static emergencyKeywords = [
    'heart attack', 'chest pain', 'difficulty breathing', 'can\'t breathe',
    'bleeding', 'unconscious', 'seizure', 'stroke', 'emergency', 'urgent',
    'accident', 'severe pain', 'broken bone', 'burn', 'fainting'
  ];

  private static symptomKeywords = {
    chest_pain: ['chest', 'heart', 'pressure', 'squeezing'],
    breathing: ['breath', 'choking', 'suffocating', 'wheezing'],
    bleeding: ['bleed', 'blood', 'hemorrhage', 'cut'],
    neurological: ['dizzy', 'faint', 'confused', 'vision', 'speech'],
    abdominal: ['stomach', 'abdominal', 'vomit', 'nausea']
  };

  static async processMessage(
    message: string, 
    patientId: string, 
    context: {
      hasAppointments?: boolean;
      hasPrescriptions?: boolean;
    } = {}
  ): Promise<{
    response: string;
    isEmergency: boolean;
    suggestedActions: string[];
    quickReplies?: string[];
  }> {
    const lowerMessage = message.toLowerCase();
    
    // Check for emergency
    const isEmergency = this.emergencyKeywords.some(keyword => 
      lowerMessage.includes(keyword)
    );

    if (isEmergency) {
      return {
        response: "🚨 **EMERGENCY DETECTED**\n\nI've identified this as a medical emergency. Please:\n\n• Call emergency services immediately: **911**\n• Go to the nearest emergency room\n• Our emergency team has been alerted\n\nPlease describe your symptoms clearly for first aid guidance.",
        isEmergency: true,
        suggestedActions: ['Call 911', 'Go to Emergency Room', 'First Aid Instructions'],
        quickReplies: ['Chest pain', 'Difficulty breathing', 'Severe bleeding', 'Other emergency']
      };
    }

    // Handle appointment-related queries
    if (lowerMessage.includes('appointment') || lowerMessage.includes('schedule') || lowerMessage.includes('book')) {
      const appointments = await PatientService.getPatientAppointments(patientId);
      const hasUpcoming = appointments.some(apt => 
        new Date(apt.scheduled_date) >= new Date() && apt.status === 'scheduled'
      );

      if (hasUpcoming) {
        return {
          response: "I can help you with appointments! You have upcoming appointments. Would you like to:\n\n• Book a new appointment\n• View your upcoming appointments\n• Reschedule an existing appointment\n• Cancel an appointment",
          isEmergency: false,
          suggestedActions: ['Book New Appointment', 'View Appointments', 'Reschedule', 'Cancel Appointment'],
          quickReplies: ['Book new appointment', 'View my appointments', 'Reschedule', 'Cancel appointment']
        };
      }

      return {
        response: "I can help you book an appointment! Please tell me:\n\n• What type of medical concern do you have?\n• Do you have a preferred doctor or specialization?\n• Is this routine, urgent, or an emergency?",
        isEmergency: false,
        suggestedActions: ['Book Routine Checkup', 'Book Urgent Visit', 'View Available Doctors'],
        quickReplies: ['Routine checkup', 'Urgent visit', 'See available doctors', 'Specific specialist']
      };
    }

    // Handle prescription queries
    if (lowerMessage.includes('prescription') || lowerMessage.includes('medicine') || lowerMessage.includes('medication')) {
      const prescriptions = await PatientService.getPatientPrescriptions(patientId);
      
      if (prescriptions.length > 0) {
        return {
          response: `I found ${prescriptions.length} prescription(s) in your records. I can help you with:\n\n• Viewing your current medications\n• Checking prescription status\n• Medication reminders\n• Side effect concerns`,
          isEmergency: false,
          suggestedActions: ['View Prescriptions', 'Medication Questions', 'Side Effects', 'Refill Request'],
          quickReplies: ['Show my prescriptions', 'Medication timing', 'Side effects', 'Need refill']
        };
      }

      return {
        response: "I can help you with medication-related questions. Please let me know:\n\n• Are you looking for information about a specific medication?\n• Do you have questions about side effects?\n• Need help with medication timing or dosage?",
        isEmergency: false,
        suggestedActions: ['Medication Info', 'Side Effects Help', 'Dosage Questions'],
        quickReplies: ['Medication information', 'Side effects', 'Dosage help', 'New prescription']
      };
    }

    // Handle symptom checking
    if (lowerMessage.includes('symptom') || lowerMessage.includes('pain') || lowerMessage.includes('feel')) {
      return {
        response: "I understand you're describing symptoms. For accurate medical advice:\n\n• Please describe your symptoms in detail\n• How long have you had them?\n• Rate your pain/discomfort from 1-10\n\n⚠️ Remember: I'm an assistant, not a doctor. For serious symptoms, please seek immediate medical care.",
        isEmergency: false,
        suggestedActions: ['Describe Symptoms', 'Book Appointment', 'Emergency Help'],
        quickReplies: ['Fever & cough', 'Headache', 'Stomach pain', 'Other symptoms']
      };
    }

    // Default greeting and help
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('help')) {
      return {
        response: "👋 Hello! I'm your medical assistant. I can help you with:\n\n📅 **Appointments**: Book, view, or manage appointments\n💊 **Prescriptions**: Check medications and refills\n🚨 **Emergency**: Get immediate help for urgent issues\n🩺 **Symptoms**: Guidance for medical concerns\n\nHow can I assist you today?",
        isEmergency: false,
        suggestedActions: ['Book Appointment', 'View Prescriptions', 'Emergency Help', 'Symptom Check'],
        quickReplies: ['Book appointment', 'My prescriptions', 'Emergency', 'Symptoms']
      };
    }

    // Fallback response
    return {
      response: "I understand you're looking for medical assistance. Could you please provide more details about what you need help with? I can assist with appointments, prescriptions, emergency guidance, or general medical questions.",
      isEmergency: false,
      suggestedActions: ['Book Appointment', 'Prescription Help', 'Emergency', 'General Questions'],
      quickReplies: ['Appointments', 'Prescriptions', 'Emergency help', 'General questions']
    };
  }

  static getFirstAidInstructions(symptom: string): string {
    const instructions: { [key: string]: string } = {
      'chest pain': 'Sit down and stay calm. Chew aspirin if available and not allergic. Call emergency services immediately.',
      'difficulty breathing': 'Sit upright. Loosen tight clothing. Try to breathe slowly and deeply. Seek immediate medical help.',
      'severe bleeding': 'Apply direct pressure with a clean cloth. Elevate the injured area if possible. Do not remove embedded objects.',
      'burn': 'Cool with running water for 10-20 minutes. Do not apply ice, butter, or ointments. Cover with sterile dressing.',
      'seizure': 'Clear the area. Do not restrain. Place on side after seizure ends. Time the seizure duration.',
      'fainting': 'Lay person flat, elevate legs. Loosen tight clothing. Check breathing. Do not give food or drink.'
    };

    return instructions[symptom.toLowerCase()] || 
      'Stay calm. Call emergency services. Keep the person comfortable while waiting for help.';
  }
}