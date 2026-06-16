export const RTAF_EMAIL_DOMAIN = "rtaf.mi.th";

export const normalizeRtafEmailName = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/@rtaf\.mi\.th$/i, "");

export const isValidRtafEmailName = (value: string) => /^[a-z0-9._-]+$/.test(normalizeRtafEmailName(value));

export const toRtafEmail = (value: string) => {
  const emailName = normalizeRtafEmailName(value);
  return emailName ? `${emailName}@${RTAF_EMAIL_DOMAIN}` : "";
};
