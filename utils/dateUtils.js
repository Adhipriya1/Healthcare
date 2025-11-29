export class DateUtils {
  static getCurrentTime() {
    return new Date().toTimeString().slice(0, 5); // HH:MM
  }

  static getToday() {
    return new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  }

  static addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result.toISOString().split('T')[0];
  }

  static isToday(dateStr) {
    return dateStr === this.getToday();
  }
}