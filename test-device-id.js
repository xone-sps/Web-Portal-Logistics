/**
 * Simple test script to verify device ID functionality
 * Run with: node test-device-id.js
 */

// Mock localStorage for Node.js environment
const localStorage = {
  data: {},
  getItem: function(key) {
    return this.data[key] || null;
  },
  setItem: function(key, value) {
    this.data[key] = value;
  },
  removeItem: function(key) {
    delete this.data[key];
  }
};

// Mock navigator for Node.js environment
const navigator = {
  userAgent: 'Mozilla/5.0 (Test Environment)',
  platform: 'Test Platform',
  language: 'en-US',
  cookieEnabled: true,
  onLine: true
};

// Mock global objects
global.localStorage = localStorage;
global.navigator = navigator;

// Device ID functions (copied from deviceInfo.ts)
function generateUUIDv4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function getDeviceId() {
  const existingDeviceId = localStorage.getItem('hal_device_id');
  if (existingDeviceId) {
    return existingDeviceId;
  }

  // Generate new UUID v4 if none exists
  const uuid = generateUUIDv4();
  localStorage.setItem('hal_device_id', uuid);
  console.log('🆔 Generated new device ID:', uuid);
  
  return uuid;
}

function resetDeviceId() {
  localStorage.removeItem('hal_device_id');
  return getDeviceId();
}

function getDeviceInfo() {
  return {
    deviceId: getDeviceId(),
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    language: navigator.language,
    cookieEnabled: navigator.cookieEnabled,
    onLine: navigator.onLine,
    timestamp: new Date().toISOString()
  };
}

// Test the functions
console.log('🧪 Testing Device ID Functions\n');

console.log('1. First call to getDeviceId():');
const deviceId1 = getDeviceId();
console.log('   Device ID:', deviceId1);

console.log('\n2. Second call to getDeviceId() (should be same):');
const deviceId2 = getDeviceId();
console.log('   Device ID:', deviceId2);
console.log('   Same as first?', deviceId1 === deviceId2);

console.log('\n3. Full device info:');
const deviceInfo = getDeviceInfo();
console.log('   Device Info:', JSON.stringify(deviceInfo, null, 2));

console.log('\n4. Reset device ID:');
const newDeviceId = resetDeviceId();
console.log('   New Device ID:', newDeviceId);
console.log('   Different from original?', deviceId1 !== newDeviceId);

console.log('\n5. UUID format validation:');
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
console.log('   Original ID matches UUID v4 format:', uuidPattern.test(deviceId1));
console.log('   New ID matches UUID v4 format:', uuidPattern.test(newDeviceId));

console.log('\n✅ Device ID functionality test completed!');
