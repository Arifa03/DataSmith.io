export type PiiType =
  | "email"
  | "phone"
  | "ssn"
  | "creditCard"
  | "address"
  | "fullName"
  | "dob"
  | "apiKey"
  | "ip";

export type Strategy = "fake" | "redact" | "random" | "placeholder";

export interface PiiRule {
  type: PiiType;
  enabled: boolean;
  strategy: Strategy;
}

export interface ScrubResult {
  output: string;
  format: "json" | "csv" | "plain";
  valuesReplaced: number;
  fieldTypesUsed: number;
  durationMs: number;
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_REGEX = /(\+?1?[-.\s]?)?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}/g;
const SSN_REGEX = /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g;
const CARD_REGEX = /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g;
const IP_REGEX = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;

export function detectFormat(text: string): "json" | "csv" | "plain" {
  const t = text.trim();
  if (t.startsWith("{") || t.startsWith("[")) return "json";
  if (t.includes(",") && t.split("\n").length >= 1) return "csv";
  return "plain";
}

export function detectPii(text: string): PiiType[] {
  const found: Set<PiiType> = new Set();
  if (EMAIL_REGEX.test(text)) found.add("email");
  if (PHONE_REGEX.test(text)) found.add("phone");
  if (SSN_REGEX.test(text)) found.add("ssn");
  if (CARD_REGEX.test(text)) found.add("creditCard");
  if (IP_REGEX.test(text)) found.add("ip");
  if (/\b\d{4}[-\/]\d{2}[-\/]\d{2}\b/.test(text) || /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2},? \d{4}\b/i.test(text))
    found.add("dob");
  if (/\b[A-Z][a-z]+ [A-Z][a-z]+\b/.test(text)) found.add("fullName");
  if (/sk-[a-zA-Z0-9]{20,}/.test(text) || /Bearer\s+[a-zA-Z0-9._-]+/i.test(text)) found.add("apiKey");
  if (/\d+\s+[\w\s]+(?:Street|St|Ave|Avenue|Rd|Road|Blvd|Drive|Ln)\b/i.test(text)) found.add("address");
  return Array.from(found);
}

function replaceEmail(str: string, strategy: Strategy): string {
  if (str === "") return str;
  if (strategy === "redact") return "[REDACTED]";
  if (strategy === "random") return `user_${Math.random().toString(36).slice(2, 10)}@example.com`;
  try {
    const { faker } = require("@faker-js/faker");
    return faker.internet.email();
  } catch {
    return "fake@example.com";
  }
}

function replacePhone(str: string, strategy: Strategy): string {
  if (strategy === "redact") return "[PHONE]";
  if (strategy === "random") return `1-555-${Math.floor(100 + Math.random() * 900)}-${Math.floor(1000 + Math.random() * 9000)}`;
  return "1-555-XXX-XXXX";
}

function replaceSsn(str: string, strategy: Strategy): string {
  if (strategy === "redact") return "[SSN REDACTED]";
  return "XXX-XX-XXXX";
}

function replaceCard(str: string, strategy: Strategy): string {
  if (strategy === "redact") return "[CARD REDACTED]";
  return "4111-XXXX-XXXX-1111";
}

function replaceIp(str: string, strategy: Strategy): string {
  if (strategy === "redact") return "[IP REDACTED]";
  if (strategy === "random") return `10.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
  return "0.0.0.0";
}

function replaceName(str: string, strategy: Strategy): string {
  if (strategy === "redact") return "[NAME]";
  try {
    const { faker } = require("@faker-js/faker");
    return faker.person.fullName();
  } catch {
    return "John Doe";
  }
}

function replaceDob(str: string, strategy: Strategy): string {
  if (strategy === "redact") return "[DOB]";
  return "01/01/1900";
}

function replaceApiKey(str: string, strategy: Strategy): string {
  if (strategy === "redact") return "[API_KEY]";
  if (str.length > 20) return `sk-xxxx...${str.slice(-4)}`;
  return "[API_KEY]";
}

function replaceAddress(str: string, strategy: Strategy): string {
  if (strategy === "redact") return "[ADDRESS]";
  try {
    const { faker } = require("@faker-js/faker");
    return faker.location.streetAddress();
  } catch {
    return "123 Example St";
  }
}

export function scrubText(
  input: string,
  rules: Record<PiiType, PiiRule>
): ScrubResult {
  const start = performance.now();
  const format = detectFormat(input);
  let output = input;
  let valuesReplaced = 0;
  const activeTypes = (Object.keys(rules) as PiiType[]).filter(
    (k) => rules[k].enabled
  );

  if (rules.email.enabled) {
    output = output.replace(EMAIL_REGEX, () => {
      valuesReplaced++;
      return replaceEmail("", rules.email.strategy);
    });
  }
  if (rules.phone.enabled) {
    output = output.replace(PHONE_REGEX, (m) => {
      valuesReplaced++;
      return replacePhone(m, rules.phone.strategy);
    });
  }
  if (rules.ssn.enabled) {
    output = output.replace(SSN_REGEX, (m) => {
      valuesReplaced++;
      return replaceSsn(m, rules.ssn.strategy);
    });
  }
  if (rules.creditCard.enabled) {
    output = output.replace(CARD_REGEX, (m) => {
      valuesReplaced++;
      return replaceCard(m, rules.creditCard.strategy);
    });
  }
  if (rules.ip.enabled) {
    output = output.replace(IP_REGEX, (m) => {
      valuesReplaced++;
      return replaceIp(m, rules.ip.strategy);
    });
  }
  if (rules.apiKey.enabled) {
    output = output.replace(/sk-[a-zA-Z0-9._-]{20,}/g, (m) => {
      valuesReplaced++;
      return replaceApiKey(m, rules.apiKey.strategy);
    });
  }
  if (rules.fullName.enabled) {
    output = output.replace(/\b([A-Z][a-z]+ [A-Z][a-z]+)\b/g, (m) => {
      valuesReplaced++;
      return replaceName(m, rules.fullName.strategy);
    });
  }
  if (rules.dob.enabled) {
    output = output.replace(/\b\d{4}[-\/]\d{2}[-\/]\d{2}\b/g, () => {
      valuesReplaced++;
      return replaceDob("", rules.dob.strategy);
    });
  }
  if (rules.address.enabled) {
    output = output.replace(/\d+\s+[\w\s]+(?:Street|St|Ave|Avenue|Rd|Road|Blvd|Drive|Ln)[^,\n]*/gi, (m) => {
      valuesReplaced++;
      return replaceAddress(m, rules.address.strategy);
    });
  }

  const durationMs = Math.round(performance.now() - start);
  return {
    output,
    format,
    valuesReplaced,
    fieldTypesUsed: activeTypes.length,
    durationMs,
  };
}

export const DEFAULT_RULES: Record<PiiType, PiiRule> = {
  email: { type: "email", enabled: true, strategy: "fake" },
  phone: { type: "phone", enabled: true, strategy: "placeholder" },
  ssn: { type: "ssn", enabled: true, strategy: "redact" },
  creditCard: { type: "creditCard", enabled: true, strategy: "placeholder" },
  address: { type: "address", enabled: true, strategy: "fake" },
  fullName: { type: "fullName", enabled: true, strategy: "fake" },
  dob: { type: "dob", enabled: true, strategy: "redact" },
  apiKey: { type: "apiKey", enabled: true, strategy: "redact" },
  ip: { type: "ip", enabled: true, strategy: "redact" },
};

export const PII_TYPE_LABELS: Record<PiiType, string> = {
  email: "Email Addresses",
  phone: "Phone Numbers",
  ssn: "SSN / Tax IDs",
  creditCard: "Credit Cards",
  address: "Addresses",
  fullName: "Full Names",
  dob: "Dates of Birth",
  apiKey: "API Keys/Tokens",
  ip: "IP Addresses",
};
