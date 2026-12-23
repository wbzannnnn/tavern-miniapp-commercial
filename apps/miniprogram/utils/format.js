function currency(value) {
  return `¥${Number(value || 0).toFixed(2)}`;
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function today() {
  const date = new Date();
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

module.exports = {
  currency,
  today
};
