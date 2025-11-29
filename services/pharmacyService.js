import supabase from '../config/supabase.js';

class PharmacyService {
  // Get all stock items with filters
  async getStockItems(filters = {}) {
    let query = supabase
      .from('pharmacy_stock')
      .select('*')
      .order('medicine_name');

    if (filters.pharmacy_name) {
      query = query.eq('pharmacy_name', filters.pharmacy_name);
    }
    if (filters.low_stock) {
      query = query.lte('current_stock', 'threshold');
    }
    if (filters.reorder_enabled !== undefined) {
      query = query.eq('reorder_enabled', filters.reorder_enabled);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  // Get stock by medicine name across all pharmacies
  async getStockByMedicine(medicineName) {
    const { data, error } = await supabase
      .from('pharmacy_stock')
      .select('*')
      .eq('medicine_name', medicineName)
      .order('current_stock', { ascending: false });

    if (error) throw error;
    return data;
  }

  // Update stock quantity
  async updateStock(id, updateData) {
    const { data, error } = await supabase
      .from('pharmacy_stock')
      .update({ 
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Bulk update stock (for dispensing)
  async bulkUpdateStock(updates) {
    const updatePromises = updates.map(update =>
      supabase
        .from('pharmacy_stock')
        .update({ 
          current_stock: update.newStock,
          updated_at: new Date().toISOString()
        })
        .eq('id', update.stockId)
    );

    const results = await Promise.all(updatePromises);
    const errors = results.filter(result => result.error);
    
    if (errors.length > 0) throw errors[0].error;
    return { success: true, updated: updates.length };
  }

  // Get low stock alerts
  async getLowStockAlerts() {
    const { data, error } = await supabase
      .from('pharmacy_stock')
      .select('*')
      .lte('current_stock', 'threshold')
      .eq('reorder_enabled', true)
      .order('current_stock', { ascending: true });

    if (error) throw error;
    return data;
  }

  // Create stock item
  async createStockItem(stockData) {
    const { data, error } = await supabase
      .from('pharmacy_stock')
      .insert([stockData])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Check medicine availability for prescription
  async checkPrescriptionAvailability(prescriptionId) {
    // Get prescription medicines
    const { data: medicines, error } = await supabase
      .from('prescription_medicines')
      .select('medicine_name, total_quantity')
      .eq('prescription_id', prescriptionId);

    if (error) throw error;

    // Check stock for each medicine
    const availability = await Promise.all(
      medicines.map(async (med) => {
        const stock = await this.getStockByMedicine(med.medicine_name);
        const totalStock = stock.reduce((sum, item) => sum + item.current_stock, 0);
        
        return {
          medicine_name: med.medicine_name,
          required: med.total_quantity,
          available: totalStock,
          sufficient: totalStock >= med.total_quantity,
          stock_locations: stock
        };
      })
    );

    const allAvailable = availability.every(item => item.sufficient);
    
    return {
      prescription_id: prescriptionId,
      all_medicines_available: allAvailable,
      medicine_availability: availability
    };
  }
}

export default new PharmacyService();