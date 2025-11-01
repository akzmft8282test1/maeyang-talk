// /server/services/phoneService.js
const supabase = require("./supabaseService");
const crypto = require("crypto");

function generatePhoneForIP(ip) {
  const hash = crypto.createHash("sha256").update(ip).digest("hex");
  const num = parseInt(hash.slice(0, 8), 16) % 100000000;
  const s = num.toString().padStart(8, "0");
  return `103-${s.slice(0, 4)}-${s.slice(4)}`;
}

async function getOrCreatePhoneByIP(ip) {
  const { data: existing } = await supabase
    .from("ip_phone_map")
    .select("*")
    .eq("ip", ip)
    .single();

  if (existing) return existing.phone;

  const phone = generatePhoneForIP(ip);
  await supabase.from("ip_phone_map").insert({ ip, phone });
  return phone;
}

module.exports = { getOrCreatePhoneByIP };
