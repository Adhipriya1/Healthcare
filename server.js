import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
dotenv.config();

// Validate environment variables
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  console.error('❌ Missing Supabase credentials in .env file');
  process.exit(1);
}

// Initialize Supabase with real database
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const app = express();
const PORT = process.env.PORT || 3000;

const toNumber = (value) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

const isLowStockItem = (item) => {
  const current = toNumber(item.current_stock);
  const threshold = toNumber(item.threshold);
  return current !== null && threshold !== null && current <= threshold;
};

// Middleware
app.use(cors());
app.use(express.json());


// Test database connection
app.get('/test-db', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .limit(1);

    if (error) throw error;
    
    res.json({ 
      success: true, 
      message: '✅ Database connection successful!',
      data: data 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: '❌ Database connection failed',
      error: error.message 
    });
  }
});

// Health check
app.get('/', (req, res) => {
  res.json({ 
    message: 'Pharmacy Management API is running! 🚀',
    database: 'Connected to Supabase ✅',
    timestamp: new Date().toISOString()
  });
});

// PATIENTS API - REAL DATA
app.get('/api/patients', async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const from = (page - 1) * limit;
    const to = from + parseInt(limit) - 1;

    let query = supabase
      .from('patients')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });

    if (search) {
      query = query.or(`name.ilike.%${search}%,phone.ilike.%${search}%,email.ilike.%${search}%`);
    }

    const { data, error, count } = await query.range(from, to);

    if (error) throw error;
    
    console.log(`📋 Fetched ${data?.length || 0} patients from database`);
    res.json({ 
      data: data || [], 
      total: count || 0, 
      page: parseInt(page), 
      limit: parseInt(limit) 
    });
  } catch (error) {
    console.error('Error fetching patients:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/patients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    
    console.log(`📋 Fetched patient ${id} from database`);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DOCTORS API - REAL DATA
app.get('/api/doctors', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('doctors')
      .select('*')
      .order('name');

    if (error) throw error;
    
    console.log(`👨‍⚕️ Fetched ${data?.length || 0} doctors from database`);
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PRESCRIPTIONS API - REAL DATA
app.get('/api/prescriptions', async (req, res) => {
  try {
    const { page = 1, limit = 10, status, patient_id } = req.query;
    const from = (page - 1) * limit;
    const to = from + parseInt(limit) - 1;

    let query = supabase
      .from('prescriptions')
      .select(`
        *,
        patients(name, patient_identifier, phone),
        doctors(name, specialization),
        prescription_medicines(*)
      `, { count: 'exact' })
      .order('created_at', { ascending: false });

    if (status) query = query.eq('status', status);
    if (patient_id) query = query.eq('patient_id', patient_id);

    const { data, error, count } = await query.range(from, to);

    if (error) throw error;
    
    console.log(`💊 Fetched ${data?.length || 0} prescriptions from database`);
    res.json({ 
      data: data || [], 
      total: count || 0, 
      page: parseInt(page), 
      limit: parseInt(limit) 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// MEDICINES API - REAL DATA
app.get('/api/medicines', async (req, res) => {
  try {
    const { search } = req.query;
    
    let query = supabase
      .from('medicines')
      .select('*')
      .order('name');

    if (search) {
      query = query.ilike('name', `%${search}%`);
    }

    const { data, error } = await query;

    if (error) throw error;
    
    console.log(`💊 Fetched ${data?.length || 0} medicines from database`);
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PHARMACY STOCK API - REAL DATA
app.get('/api/pharmacy/stock', async (req, res) => {
  try {
    const { pharmacy_name, low_stock } = req.query;
    
    let query = supabase
      .from('pharmacy_stock')
      .select('*')
      .order('medicine_name');

    if (pharmacy_name) query = query.eq('pharmacy_name', pharmacy_name);

    const { data, error } = await query;

    if (error) throw error;

    let result = (data || []).map((item) => ({
      ...item,
      current_stock: toNumber(item.current_stock) ?? item.current_stock,
      threshold: toNumber(item.threshold) ?? item.threshold
    }));

    if (low_stock === 'true') {
      result = result.filter(isLowStockItem);
    }
    
    console.log(`🏪 Fetched ${result.length} stock items from database`);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Patient appointments
app.get('/api/patient/:id/appointments', async (req, res) => {
  try {
    const data = await PatientService.getPatientAppointments(req.params.id);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Patient prescriptions
app.get('/api/patient/:id/prescriptions', async (req, res) => {
  try {
    const data = await PatientService.getPatientPrescriptions(req.params.id);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Book appointment
app.post('/api/appointments', async (req, res) => {
  try {
    const data = await AppointmentService.createAppointment(req.body);
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get available slots
app.get('/api/appointments/slots', async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    const data = await AppointmentService.getAvailableSlots(doctorId, date);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// AI Chat endpoint
app.post('/api/chat/assist', async (req, res) => {
  try {
    const { message, patientId } = req.body;
    const response = await ChatbotService.processMessage(message, patientId);
    res.json(response);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PRESCRIPTION MEDICINES API - REAL DATA
app.get('/api/prescription-medicines', async (req, res) => {
  try {
    const { prescription_id } = req.query;
    
    let query = supabase
      .from('prescription_medicines')
      .select('*')
      .order('created_at', { ascending: false });

    if (prescription_id) query = query.eq('prescription_id', prescription_id);

    const { data, error } = await query;

    if (error) throw error;
    
    console.log(`💊 Fetched ${data?.length || 0} prescription medicines from database`);
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DASHBOARD STATS - REAL DATA
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    console.log('📊 Fetching dashboard stats from database...');
    
    const [
      patientsCount,
      doctorsCount,
      prescriptionsCount,
      stockSnapshot,
      recentPrescriptions
    ] = await Promise.all([
      supabase.from('patients').select('*', { count: 'exact', head: true }),
      supabase.from('doctors').select('*', { count: 'exact', head: true }),
      supabase.from('prescriptions').select('*', { count: 'exact', head: true }),
      supabase.from('pharmacy_stock').select('id, current_stock, threshold'),
      supabase
        .from('prescriptions')
        .select(`
          *,
          patients(name, patient_identifier),
          doctors(name, specialization)
        `)
        .order('created_at', { ascending: false })
        .limit(5)
    ]);

    const lowStockItems = (stockSnapshot.data || []).filter(isLowStockItem);

    res.json({
      stats: {
        total_patients: patientsCount.count || 0,
        total_doctors: doctorsCount.count || 0,
        total_prescriptions: prescriptionsCount.count || 0,
        low_stock_items: lowStockItems.length
      },
      recent_prescriptions: recentPrescriptions.data || []
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// PATIENT MEDICINE HISTORY - REAL DATA
app.get('/api/patient-medicine-history', async (req, res) => {
  try {
    const { patient_id } = req.query;
    
    let query = supabase
      .from('patient_medicine_history')
      .select('*')
      .order('start_date', { ascending: false });

    if (patient_id) query = query.eq('patient_id', patient_id);

    const { data, error } = await query;

    if (error) throw error;
    
    console.log(`📋 Fetched ${data?.length || 0} medicine history records from database`);
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// REMINDER QUEUE - REAL DATA
app.get('/api/reminders', async (req, res) => {
  try {
    const { status, patient_id } = req.query;
    
    let query = supabase
      .from('reminder_queue')
      .select(`
        *,
        patients(name, phone),
        prescriptions(status)
      `)
      .order('send_at', { ascending: true });

    if (status) query = query.eq('status', status);
    if (patient_id) query = query.eq('patient_id', patient_id);

    const { data, error } = await query;

    if (error) throw error;
    
    console.log(`⏰ Fetched ${data?.length || 0} reminders from database`);
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Pharmacy Management API running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}`);
  console.log(`📍 Database test: http://localhost:${PORT}/test-db`);
  console.log(`📍 Patients: http://localhost:${PORT}/api/patients`);
  console.log(`📍 Dashboard: http://localhost:${PORT}/api/dashboard/stats`);
  console.log(`📍 Pharmacy Stock: http://localhost:${PORT}/api/pharmacy/stock`);
  console.log(`📍 Prescriptions: http://localhost:${PORT}/api/prescriptions`);
});