const supabase = require("../services/supabaseService");

async function getMessages(req, res) {
  const { room_id } = req.params;
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("room_id", room_id)
    .order("created_at", { ascending: true });
  if (error) return res.status(500).json({ error });
  res.json(data);
}

module.exports = { getMessages };
