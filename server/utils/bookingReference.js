const crypto = require('crypto');

const generateBookingReference = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `BMS-${timestamp}-${randomSuffix}`;
};

module.exports = {
  generateBookingReference
};
