/** Leaders are approved members too, so they keep every member feature. */
export const isApprovedMember = (user) =>
  ['member', 'leader'].includes(user?.role) && user?.membershipStatus === 'approved';

/** 3510212345671 → 35102-1234567-1, formatted while typing. */
export const formatCnic = (text) => {
  const digits = text.replace(/\D/g, '').slice(0, 13);
  return [digits.slice(0, 5), digits.slice(5, 12), digits.slice(12)].filter(Boolean).join('-');
};

export const isCnic = (text) => /^\d{5}-\d{7}-\d$/.test(text);

/** 01051990 → 01/05/1990, formatted while typing. */
export const formatDateInput = (text) => {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
};

/** DD/MM/YYYY → YYYY-MM-DD. Null when it is not a real date in the past. */
export const toIsoDate = (text) => {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text || '');
  if (!match) return null;
  const iso = `${match[3]}-${match[2]}-${match[1]}`;
  const date = new Date(`${iso}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || !date.toISOString().startsWith(iso)) return null;
  return date < new Date() && Number(match[3]) >= 1900 ? iso : null;
};
