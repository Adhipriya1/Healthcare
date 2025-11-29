// check-all-services.js
import fs from 'fs';

console.log('🔍 CHECKING ALL SERVICE FILES');
console.log('=============================\n');

const services = [
  'services/pharmacyService.js',
  'services/stockService.js',
  'services/reminderService.js',
  'services/notificationService.js',
  'services/apiBridge.js'
];

let missingFiles = [];

services.forEach(service => {
  const exists = fs.existsSync(service);
  console.log(`${exists ? '✅' : '❌'} ${service}`);
  if (!exists) {
    missingFiles.push(service);
  }
});

console.log('\n📊 SUMMARY:');
if (missingFiles.length === 0) {
  console.log('🎉 ALL SERVICE FILES EXIST!');
  console.log('\n🚀 Ready to test with real data:');
  console.log('   node test-real-data.js');
} else {
  console.log(`❌ Missing ${missingFiles.length} files:`);
  missingFiles.forEach(file => console.log(`   - ${file}`));
  console.log('\n💡 Please create the missing files above.');
}