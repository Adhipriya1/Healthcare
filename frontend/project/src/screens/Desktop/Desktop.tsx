import React, { useState } from "react";
import { 
  Search, 
  Bell, 
  Calendar,
  FileText,
  Clock,
  User,
  Stethoscope,
  Pill,
  AlertCircle,
  MoreHorizontal,
  Plus,
  ClipboardList,
  Activity
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader } from "../../components/ui/card";
import { Input } from "../../components/ui/input";

// PharmacyService mock implementation for Desktop.tsx
export const PharmacyService = {
  async notifyNewPrescription(prescriptionId: string) {
    // Simulate API call
    return { success: true };
  },
  async getStockLevels() {
    // Simulate API call
    return { success: true, data: [{ name: 'Amoxicillin', stock: 20 }] };
  },
  async getPendingReorders() {
    // Simulate API call
    return { success: true, data: [{ id: 'RX-001', status: 'pending' }] };
  }
};

export const Desktop = (): JSX.Element => {
  const [loading, setLoading] = useState(false);
  const [prescriptionLoading, setPrescriptionLoading] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);

  // Show notification and auto-hide
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle Create Prescription - Enhanced Version
  const handleCreatePrescription = async () => {
    setPrescriptionLoading(true);
    console.log('💊 Creating prescription...');
    
    try {
      // Simulate prescription creation
      const prescriptionData = {
        patientName: 'New Patient',
        medications: [
          { name: 'Amoxicillin', dosage: '500mg', frequency: '3 times daily' },
          { name: 'Ibuprofen', dosage: '400mg', frequency: 'As needed' }
        ],
        instructions: 'Take with food. Complete full course of antibiotics.',
        doctor: 'Dr. Chen'
      };

      const result = await PharmacyService.notifyNewPrescription(
        `prescription-${Date.now()}`
      );
      
      if (result.success) {
        console.log('✅ Prescription created and pharmacy notified!', prescriptionData);
        showNotification('success', 'Prescription created! Pharmacy notified.');
        
        // Refresh stock levels after new prescription
        await handleCheckStock();
      } else {
        console.log('❌ Failed to create prescription:', result.error);
        showNotification('error', 'Failed to create prescription: ' + result.error);
      }
    } catch (error) {
      console.error('❌ Error creating prescription:', error);
      showNotification('error', 'Error creating prescription');
    } finally {
      setPrescriptionLoading(false);
    }
  };

  // Handle Check Stock
  const handleCheckStock = async () => {
    console.log('📦 Checking stock levels...');
    
    try {
      const result = await PharmacyService.getStockLevels();
      
      if (result.success) {
        console.log('✅ Stock levels checked:', result.data);
        showNotification('success', `Stock checked: ${result.data?.length || 0} items`);
      } else {
        console.log('❌ Failed to check stock:', result.error);
        showNotification('error', 'Failed to check stock levels');
      }
    } catch (error) {
      console.error('❌ Error checking stock:', error);
    }
  };

  // Handle Patient History
  const handlePatientHistory = async () => {
    console.log('📋 Checking patient history...');
    
    try {
      const result = await PharmacyService.getPendingReorders();
      
      if (result.success) {
        console.log(' Pending reorders:', result.data);
        showNotification('success', `Found ${result.data?.length || 0} pending reorders`);
      } else {
        console.log('ℹ No pending reorders or error:', result.error);
        showNotification('success', 'No pending reorders found');
      }
    } catch (error) {
      console.error(' Error checking patient history:', error);
    }
  };

  // Handle New Prescription with Form (simulated)
  const handleNewPrescriptionWithForm = async () => {
    setPrescriptionLoading(true);
    console.log('📝 Opening prescription form...');
    
    try {
      // Simulate form processing
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Create a more detailed prescription
      const detailedPrescription = {
        id: `RX-${Date.now()}`,
        patient: {
          name: 'Selected Patient',
          id: 'PAT-001',
          age: 35,
          conditions: ['Hypertension', 'Diabetes']
        },
        medications: [
          {
            name: 'Lisinopril',
            dosage: '10mg',
            frequency: 'Once daily',
            duration: '30 days',
            instructions: 'Take in the morning'
          },
          {
            name: 'Metformin',
            dosage: '500mg',
            frequency: 'Twice daily',
            duration: '30 days',
            instructions: 'Take with meals'
          }
        ],
        notes: 'Monitor blood pressure regularly. Follow up in 4 weeks.',
        status: 'pending'
      };

      console.log('📋 Detailed prescription created:', detailedPrescription);
      showNotification('success', 'New prescription created with detailed medications!');
      
    } catch (error) {
      console.error('❌ Error creating detailed prescription:', error);
      showNotification('error', 'Error creating prescription form');
    } finally {
      setPrescriptionLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#e9d8fd] to-[#e7f0ff]">
      {/* Notification Banner */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
          notification.type === 'success' 
            ? 'bg-green-500 text-white' 
            : notification.type === 'error'
            ? 'bg-red-500 text-white'
            : 'bg-blue-500 text-white'
        }`}>
          <div className="flex items-center gap-2">
            {notification.type === 'success' && '✅'}
            {notification.type === 'error' && '❌'}
            <span className="font-inter font-medium">{notification.message}</span>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <div className="w-80 bg-white flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-9 rounded-lg bg-gradient-to-b from-[#a8d4ff] to-[#ae79ec] flex items-center justify-center">
              <div className="w-5 h-4 bg-white rounded-sm" />
            </div>
            <div>
              <h1 className="font-inter font-bold text-xl text-black">MediCare HMS</h1>
              <p className="font-inter text-sm text-gray-600">Hospital Management</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-[#f5f5f5] via-[#e9d8fd] to-[#c7dbee]">
              <Stethoscope className="w-5 h-5" />
              <span className="font-inter font-medium">Doctor</span>
            </div>
            
            <Button className="w-full h-12 justify-start gap-3 bg-gradient-to-r from-[#a8d4ff] to-[#ae79ec] text-black hover:opacity-90">
              <User className="w-5 h-5" />
              Dashboard
            </Button>
            
            {/* Enhanced Create Prescription Button in Sidebar */}
            <Button 
              variant="ghost" 
              className="w-full h-12 justify-start gap-3 bg-blue-50 hover:bg-blue-100 border border-blue-200"
              onClick={handleNewPrescriptionWithForm}
              disabled={prescriptionLoading}
            >
              <Plus className="w-5 h-5 text-blue-600" />
              <span className="text-blue-700 font-medium">
                {prescriptionLoading ? 'Creating...' : 'Create Prescription'}
              </span>
            </Button>
            
            <Button 
              variant="ghost" 
              className="w-full h-12 justify-start gap-3"
              onClick={handlePatientHistory}
            >
              <ClipboardList className="w-5 h-5" />
              Patient History
            </Button>
          </div>

          {/* Pharmacy Controls */}
          <div className="mt-8 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-inter font-semibold text-sm text-gray-700 mb-3">
              Pharmacy Controls
            </h3>
            <div className="space-y-2">
              <Button 
                variant="outline" 
                className="w-full justify-start text-sm"
                onClick={handleCheckStock}
              >
                <Pill className="w-4 h-4 mr-2" />
                Check Stock Levels
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start text-sm"
                onClick={() => console.log('📊 View pharmacy analytics')}
              >
                <Activity className="w-4 h-4 mr-2" />
                View Analytics
              </Button>
            </div>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-20 bg-white border-b border-gray-200 px-8 flex items-center justify-between">
          <div className="flex-1 max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <Input
                placeholder="Search patients, appointments, medicines"
                className="w-full h-12 bg-gray-50 rounded-2xl border-gray-300 pl-12 font-inter text-gray-700"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Create Prescription Button in Header */}
            <Button 
              className="bg-green-600 hover:bg-green-700 text-white font-medium"
              onClick={handleNewPrescriptionWithForm}
              disabled={prescriptionLoading}
            >
              <Plus className="w-4 h-4 mr-2" />
              {prescriptionLoading ? 'Creating...' : 'New Prescription'}
            </Button>
            
            <div className="flex items-center gap-3">
              <Bell className="w-6 h-6 text-gray-600" />
              <div className="w-8 h-8 rounded-lg bg-gradient-to-b from-[#a8d4ff] to-[#ae79ec] flex items-center justify-center">
                <span className="text-white text-sm font-semibold">DC</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 p-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h2 className="font-inter font-semibold text-2xl text-black mb-2">
              Welcome back, Dr. Chen
            </h2>
            <p className="font-inter text-gray-600">
              Here's your schedule for today
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-6 mb-8">
            {/* Today's Patients */}
            <Card className="bg-gradient-to-r from-[#e7f0ff] to-[#c7dbee] border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-inter text-sm text-gray-700 mb-1">Today's Patients</p>
                    <p className="font-inter font-bold text-2xl text-black">24</p>
                  </div>
                  <div className="w-12 h-12 bg-white/50 rounded-lg flex items-center justify-center">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Prescriptions Today */}
            <Card className="bg-gradient-to-r from-[#ccf3ee] to-[#b5e2dc] border-0 cursor-pointer hover:opacity-90 transition-opacity"
                  onClick={handleNewPrescriptionWithForm}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-inter text-sm text-gray-700 mb-1">Prescriptions Today</p>
                    <p className="font-inter font-bold text-2xl text-black">8</p>
                  </div>
                  <div className="w-12 h-12 bg-white/50 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pending Prescriptions */}
            <Card className="bg-gradient-to-r from-[#ece4e1] to-[#eec4b5] border-0 cursor-pointer hover:opacity-90 transition-opacity"
                  onClick={handlePatientHistory}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-inter text-sm text-gray-700 mb-1">Pending Prescriptions</p>
                    <p className="font-inter font-bold text-2xl text-black">8</p>
                  </div>
                  <div className="w-12 h-12 bg-white/50 rounded-lg flex items-center justify-center">
                    <Pill className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Alert's */}
            <Card className="bg-gradient-to-r from-[#f7d5ca] to-[#f4c2b5] border-0 cursor-pointer hover:opacity-90 transition-opacity"
                  onClick={handleCheckStock}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-inter text-sm text-gray-700 mb-1">Alert's</p>
                    <p className="font-inter font-bold text-2xl text-black">3</p>
                  </div>
                  <div className="w-12 h-12 bg-white/50 rounded-lg flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Action Buttons Section */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            {/* Primary Create Prescription Button */}
            <Button 
              className="h-16 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-inter font-semibold text-lg shadow-lg"
              onClick={handleNewPrescriptionWithForm}
              disabled={prescriptionLoading}
            >
              <Plus className="w-5 h-5 mr-3" />
              {prescriptionLoading ? 'Creating Prescription...' : 'Create New Prescription'}
            </Button>

            {/* View All Prescriptions */}
            <Button 
              className="h-16 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-inter font-medium text-lg"
              onClick={handlePatientHistory}
            >
              <ClipboardList className="w-5 h-5 mr-2" />
              View All Prescriptions
            </Button>
          </div>

          {/* System Status Card */}
          <Card className="mb-8 bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-inter font-semibold text-blue-800">Prescription System Status</h4>
                  <p className="font-inter text-sm text-blue-600">
                    {prescriptionLoading ? '🔄 Creating prescription...' : '✅ Ready to create prescriptions'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleCheckStock}
                    className="text-blue-700 border-blue-300"
                  >
                    Check Stock
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleNewPrescriptionWithForm}
                    disabled={prescriptionLoading}
                    className="text-green-700 border-green-300"
                  >
                    {prescriptionLoading ? 'Creating...' : 'Test Prescription'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Today's Appointments */}
          <Card className="bg-white border-gray-200">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <h3 className="font-inter font-semibold text-xl text-black flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Today's Appointments
                </h3>
                <div className="flex gap-2">
                  <Badge variant="outline" className="font-inter">
                    {new Date().toLocaleDateString()}
                  </Badge>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleNewPrescriptionWithForm}
                    disabled={prescriptionLoading}
                    className="text-green-700 border-green-300"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    New RX
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Patient 1 - Soham Sawant */}
              <div className="flex items-center gap-4 p-4 bg-[#f4f2f2] rounded-xl hover:bg-[#e9e9e9] transition-colors">
                <Avatar className="w-12 h-12 bg-gradient-to-b from-[#a8d4ff] to-[#ae79ec]">
                  <AvatarFallback className="bg-transparent text-white font-semibold">SS</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h4 className="font-inter font-medium text-lg text-black">Soham Sawant</h4>
                  <p className="font-inter text-sm text-gray-500">Regular Checkup • Hypertension</p>
                </div>
                <div className="text-right mr-4">
                  <p className="font-inter text-sm text-gray-600">10:30 AM</p>
                  <p className="font-inter text-xs text-gray-400">30 mins</p>
                </div>
                <Badge className="bg-[#f4f2f2] text-gray-700 hover:bg-[#f4f2f2] border-0 font-inter font-medium">
                  Scheduled
                </Badge>
              </div>

              {/* Patient 2 - Esha Mohan */}
              <div className="flex items-center gap-4 p-4 bg-[#f4f2f2] rounded-xl hover:bg-[#e9e9e9] transition-colors">
                <Avatar className="w-12 h-12 bg-gradient-to-b from-[#a8d4ff] to-[#ae79ec]">
                  <AvatarFallback className="bg-transparent text-white font-semibold">EM</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h4 className="font-inter font-medium text-lg text-black">Esha Mohan</h4>
                  <p className="font-inter text-sm text-gray-500">Follow-up Visit • Diabetes</p>
                </div>
                <div className="text-right mr-4">
                  <p className="font-inter text-sm text-gray-600">11:00 AM</p>
                  <p className="font-inter text-xs text-gray-400">45 mins</p>
                </div>
                <Badge className="bg-[#b6ecd5] text-[#09824f] hover:bg-[#b6ecd5] border-0 font-inter font-medium">
                  In Progress
                </Badge>
              </div>

              {/* Patient 3 - Mrunal Panchal */}
              <div className="flex items-center gap-4 p-4 bg-[#f4f2f2] rounded-xl hover:bg-[#e9e9e9] transition-colors">
                <Avatar className="w-12 h-12 bg-gradient-to-b from-[#a8d4ff] to-[#ae79ec]">
                  <AvatarFallback className="bg-transparent text-white font-semibold">MP</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h4 className="font-inter font-medium text-lg text-black">Mrunal Panchal</h4>
                  <p className="font-inter text-sm text-gray-500">New Patient • General Consultation</p>
                </div>
                <div className="text-right mr-4">
                  <p className="font-inter text-sm text-gray-600">11:30 AM</p>
                  <p className="font-inter text-xs text-gray-400">60 mins</p>
                </div>
                <Badge className="bg-[#d5e2f0] text-[#256fb9] hover:bg-[#d5e2f0] border-0 font-inter font-medium">
                  Waiting
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};