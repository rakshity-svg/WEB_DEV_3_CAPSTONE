const sendSuccess = (res, statusCode, message, data = null) => {
  const responsePayload = {
    success: true,
    message
  };

  if (data !== null) {
    responsePayload.data = data;
  }

  return res.status(statusCode).json(responsePayload);
};

const sendError = (res, statusCode, message, errors = null) => {
  const responsePayload = {
    success: false,
    message
  };

  if (errors !== null) {
    responsePayload.errors = errors;
  }

  return res.status(statusCode).json(responsePayload);
};

module.exports = {
  sendSuccess,
  sendError
};
