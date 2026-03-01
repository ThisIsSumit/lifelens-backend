const ok = (data, message, meta) => ({ success: true, data, ...(meta ? { meta } : {}), ...(message ? { message } : {}) });

const fail = (code, message, details) => ({
  success: false,
  error: { code, message, ...(details ? { details } : {}) },
});

module.exports = { ok, fail };
