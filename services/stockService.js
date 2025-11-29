import supabase from '../config/supabase.js';

class StockService {
  // Get stock analytics
  async getStockAnalytics() {
    const { data, error } = await supabase
      .from('pharmacy_stock')
      .select('*');

    if (error) throw error;

    const analytics = {
      total_medicines: data.length,
      low_stock: data.filter(item => item.current_stock <= item.threshold).length,
      out_of_stock: data.filter(item => item.current_stock === 0).length,
      total_value: data.reduce((sum, item) => sum + (item.current_stock * (item.metadata?.unit_price || 0)), 0),
      by_pharmacy: {}
    };

    // Group by pharmacy
    data.forEach(item => {
      if (!analytics.by_pharmacy[item.pharmacy_name]) {
        analytics.by_pharmacy[item.pharmacy_name] = {
          total_medicines: 0,
          low_stock: 0,
          total_value: 0
        };
      }
      
      analytics.by_pharmacy[item.pharmacy_name].total_medicines++;
      if (item.current_stock <= item.threshold) {
        analytics.by_pharmacy[item.pharmacy_name].low_stock++;
      }
      analytics.by_pharmacy[item.pharmacy_name].total_value += 
        item.current_stock * (item.metadata?.unit_price || 0);
    });

    return analytics;
  }

  // Get stock movement history (from patient_medicine_history)
  async getStockMovement(medicineName, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from('patient_medicine_history')
      .select('*')
      .eq('medicine_name', medicineName)
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: false });

    if (error) throw error;

    const movement = data.map(record => ({
      date: record.created_at,
      patient_id: record.patient_id,
      quantity: record.total_quantity,
      type: 'dispensed'
    }));

    return {
      medicine_name: medicineName,
      period: `${days} days`,
      total_dispensed: movement.reduce((sum, item) => sum + item.quantity, 0),
      movement: movement
    };
  }

  // Auto-reorder suggestions
  async getReorderSuggestions() {
    const { data: lowStock, error } = await supabase
      .from('pharmacy_stock')
      .select('*')
      .lte('current_stock', 'threshold')
      .eq('reorder_enabled', true);

    if (error) throw error;

    const suggestions = lowStock.map(item => ({
      stock_id: item.id,
      medicine_name: item.medicine_name,
      pharmacy_name: item.pharmacy_name,
      current_stock: item.current_stock,
      threshold: item.threshold,
      suggested_order: item.threshold * 3, // Order 3x threshold
      urgency: item.current_stock === 0 ? 'critical' : 
               item.current_stock <= item.threshold / 2 ? 'high' : 'medium'
    }));

    return suggestions;
  }

  // Update multiple stock items (for receiving orders)
  async receiveStockOrder(orderItems) {
    const updatePromises = orderItems.map(item =>
      supabase
        .from('pharmacy_stock')
        .update({
          current_stock: item.new_quantity,
          updated_at: new Date().toISOString(),
          metadata: item.metadata
        })
        .eq('id', item.stock_id)
    );

    const results = await Promise.all(updatePromises);
    const errors = results.filter(result => result.error);
    
    if (errors.length > 0) throw errors[0].error;

    // Log the order in supplier_orders
    const orderLog = {
      pharmacy_name: orderItems[0]?.pharmacy_name,
      medicine_name: 'Multiple',
      quantity: orderItems.reduce((sum, item) => sum + (item.new_quantity - item.old_quantity), 0),
      status: 'received',
      details: { items: orderItems }
    };

    const { error: logError } = await supabase
      .from('supplier_orders')
      .insert([orderLog]);

    if (logError) throw logError;

    return { success: true, updated: orderItems.length };
  }
}

export default new StockService();