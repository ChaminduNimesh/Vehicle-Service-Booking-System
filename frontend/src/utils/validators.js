export const validators = {
  customerName: (v = '') => (!v.trim() ? 'Enter your name' : v.trim().length < 2 ? 'Name is too short' : ''),
  phone: (v = '') => (/^[0-9 +()-]{9,16}$/.test(v.trim()) ? '' : 'Enter a valid phone number'),
  vehicleNumber: (v = '') => (/^[A-Za-z0-9 -]{3,12}$/.test(v.trim()) ? '' : 'Enter a valid vehicle number, e.g. CAB-1234'),
  serviceName: (v = '') => (v.trim().length < 3 ? 'Service name must be at least 3 characters' : ''),
  description: (v = '') => (v.trim().length < 8 ? 'Add a short description (8+ characters)' : ''),
  username: (v = '') => (v.trim() ? '' : 'Enter your username'),
  password: (v = '') => (v ? '' : 'Enter your password'),
};
