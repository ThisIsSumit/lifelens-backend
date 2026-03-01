const parseCursorPagination = (query) => {
  const limit = Math.min(Number(query.limit || 20), 100);
  const cursor = query.cursor || null;
  return { limit, cursor };
};

module.exports = { parseCursorPagination };
