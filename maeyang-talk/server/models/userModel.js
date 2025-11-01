// /server/models/userModel.js
const supabase = require("../services/supabaseService");

async function findUserByEmail(email) {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("email", email)
    .single();
  if (error) return null;
  return data;
}

async function createUser({
  email,
  password,
  display_name,
  phone,
  birth_date,
}) {
  const { data, error } = await supabase
    .from("users")
    .insert([{ email, password, display_name, phone, birth_date }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

module.exports = { findUserByEmail, createUser };
