import supabase from '../config/supabase.js';

class NotificationService {
  // Log notification
  async logNotification(notificationData) {
    const { data, error } = await supabase
      .from('notifications_log')
      .insert([notificationData])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Get notification history
  async getNotificationHistory(filters = {}) {
    let query = supabase
      .from('notifications_log')
      .select('*')
      .order('sent_at', { ascending: false });

    if (filters.patient_id) {
      query = query.eq('patient_id', filters.patient_id);
    }
    if (filters.channel) {
      query = query.eq('channel', filters.channel);
    }
    if (filters.status) {
      query = query.eq('status', filters.status);
    }
    if (filters.start_date && filters.end_date) {
      query = query.gte('sent_at', filters.start_date).lte('sent_at', filters.end_date);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  // Get notification statistics
  async getNotificationStats(days = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from('notifications_log')
      .select('*')
      .gte('sent_at', startDate.toISOString());

    if (error) throw error;

    const stats = {
      total: data.length,
      by_channel: {},
      by_status: {},
      by_day: {}
    };

    data.forEach(notification => {
      // By channel
      stats.by_channel[notification.channel] = (stats.by_channel[notification.channel] || 0) + 1;
      
      // By status
      stats.by_status[notification.status] = (stats.by_status[notification.status] || 0) + 1;
      
      // By day
      const day = notification.sent_at.split('T')[0];
      stats.by_day[day] = (stats.by_day[day] || 0) + 1;
    });

    return stats;
  }
}

export default new NotificationService();