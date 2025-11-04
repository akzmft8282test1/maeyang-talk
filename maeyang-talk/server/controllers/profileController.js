const supabase = require('../services/supabaseService');

async function getMyProfile(req, res) {
  const userId = req.user.id;
  const { data, error } = await supabase.from('users').select('*').eq('id', userId).single();
  if (error) return res.status(500).json({ error });
  res.json(data);
}

async function updateProfile(req, res) {
  const userId = req.user.id;
  const { username, birthday } = req.body;
  const { data, error } = await supabase
    .from('users')
    .update({ username, birthday })
    .eq('id', userId)
    .select()
    .single();

  if (error) return res.status(500).json({ error });
  res.json(data);
}

module.exports = { getMyProfile, updateProfile };
