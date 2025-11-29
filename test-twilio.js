// test-twilio.js - Test Real Twilio Integration
import 'dotenv/config';
import twilio from 'twilio';

// Check if Twilio credentials exist
if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
  console.log('❌ Twilio credentials missing in .env file');
  console.log('💡 Add these to your .env:');
  console.log('TWILIO_ACCOUNT_SID=your_account_sid_here');
  console.log('TWILIO_AUTH_TOKEN=your_auth_token_here');
  console.log('TWILIO_PHONE_NUMBER=your_twilio_phone_here');
  process.exit(1);
}

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

async function testTwilio() {
  console.log('🔍 Testing Twilio Integration...\n');
  
  try {
    // Test 1: Validate credentials
    console.log('1. 🔐 Validating Twilio Credentials...');
    const account = await client.api.accounts(process.env.TWILIO_ACCOUNT_SID).fetch();
    console.log('   ✅ Twilio credentials are valid');
    console.log(`   📞 Account: ${account.friendlyName}`);
    
    // Test 2: Check available phone numbers
    console.log('\n2. 📞 Checking Twilio Phone Number...');
    if (!process.env.TWILIO_PHONE_NUMBER) {
      console.log('   ❌ TWILIO_PHONE_NUMBER missing in .env');
    } else {
      console.log(`   ✅ Twilio Phone: ${process.env.TWILIO_PHONE_NUMBER}`);
    }
    
    // Test 3: Send test SMS (commented out to avoid charges)
    console.log('\n3. 📱 Test SMS (SIMULATION - Uncomment to send real SMS)');
    /*
    const testSMS = await client.messages.create({
      body: 'Test SMS from MediCare HMS Pharmacy System',
      from: process.env.TWILIO_PHONE_NUMBER,
      to: '+1234567890' // Replace with your real phone number
    });
    console.log('   ✅ Test SMS sent!');
    console.log(`   📨 SID: ${testSMS.sid}`);
    console.log(`   📊 Status: ${testSMS.status}`);
    */
    console.log('   💡 SMS simulation - uncomment code to send real SMS');
    
    // Test 4: Send test WhatsApp (commented out to avoid charges)
    console.log('\n4. 💬 Test WhatsApp (SIMULATION - Uncomment to send real WhatsApp)');
    /*
    const testWhatsApp = await client.messages.create({
      body: 'Test WhatsApp from MediCare HMS Pharmacy System',
      from: `whatsapp:${process.env.TWILIO_PHONE_NUMBER}`,
      to: `whatsapp:+1234567890` // Replace with your real phone number
    });
    console.log('   ✅ Test WhatsApp sent!');
    console.log(`   📨 SID: ${testWhatsApp.sid}`);
    console.log(`   📊 Status: ${testWhatsApp.status}`);
    */
    console.log('   💡 WhatsApp simulation - uncomment code to send real message');
    
    console.log('\n🎉 Twilio Setup is Correct!');
    console.log('📝 Next: Uncomment the test code to send real messages');
    
  } catch (error) {
    console.log('❌ Twilio Error:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('   1. Check TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in .env');
    console.log('   2. Verify your Twilio account is active');
    console.log('   3. Check if you have sufficient balance');
  }
}

testTwilio();