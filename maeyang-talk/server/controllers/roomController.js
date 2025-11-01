const supabase = require("../services/supabaseService");
const QRCode = require("qrcode");

/** 방 생성 */
async function createRoom(req, res) {
  try {
    const { name, description, icon } = req.body;
    const owner_id = req.user.id;

    const { data, error } = await supabase
      .from("rooms")
      .insert([{ name, description, icon, owner_id }])
      .select()
      .single();

    if (error) throw error;

    res.json({ message: "방 생성 완료", room: data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "방 생성 실패" });
  }
}

/** 방 목록 조회 */
async function getRooms(req, res) {
  try {
    const { data, error } = await supabase
      .from("rooms")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "조회 실패" });
  }
}

/** 특정 방 조회 */
async function getRoom(req, res) {
  const { id } = req.params;
  try {
    const { data, error } = await supabase
      .from("rooms")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    res.json(data);
  } catch {
    res.status(404).json({ error: "방을 찾을 수 없습니다" });
  }
}

/** 방 수정 (방장만 가능) */
async function updateRoom(req, res) {
  const { id } = req.params;
  const { name, description, icon } = req.body;
  const userId = req.user.id;

  const { data: room } = await supabase
    .from("rooms")
    .select("*")
    .eq("id", id)
    .single();
  if (!room) return res.status(404).json({ error: "방 없음" });
  if (room.owner_id !== userId)
    return res.status(403).json({ error: "권한 없음" });

  const { data, error } = await supabase
    .from("rooms")
    .update({ name, description, icon })
    .eq("id", id)
    .select()
    .single();

  if (error) return res.status(500).json({ error });
  res.json({ message: "수정 완료", room: data });
}

/** 방 삭제 */
async function deleteRoom(req, res) {
  const { id } = req.params;
  const userId = req.user.id;

  const { data: room } = await supabase
    .from("rooms")
    .select("*")
    .eq("id", id)
    .single();
  if (!room) return res.status(404).json({ error: "방 없음" });
  if (room.owner_id !== userId)
    return res.status(403).json({ error: "권한 없음" });

  await supabase.from("rooms").delete().eq("id", id);
  res.json({ message: "삭제 완료" });
}

/** 방 초대 QR 코드 생성 */
async function generateRoomQRCode(req, res) {
  const { id } = req.params;
  try {
    const inviteUrl = `https://maeyang-talk.netlify.app/join-room/${id}`;
    const qr = await QRCode.toDataURL(inviteUrl);
    res.json({ inviteUrl, qr });
  } catch (err) {
    res.status(500).json({ error: "QR 코드 생성 실패" });
  }
}

module.exports = {
  createRoom,
  getRooms,
  getRoom,
  updateRoom,
  deleteRoom,
  generateRoomQRCode,
};

/** 포스틱 잠금/해제 */
async function togglePostick(req, res) {
  const { room_id } = req.params;
  const userId = req.user.id;

  const { data: room } = await supabase
    .from("rooms")
    .select("*")
    .eq("id", room_id)
    .single();
  if (!room) return res.status(404).json({ error: "방 없음" });
  if (room.owner_id !== userId)
    return res.status(403).json({ error: "권한 없음" });

  const { data: postick } = await supabase
    .from("posticks")
    .select("*")
    .eq("room_id", room_id)
    .single();

  if (postick) {
    const updated = await supabase
      .from("posticks")
      .update({ is_locked: !postick.is_locked })
      .eq("room_id", room_id)
      .select()
      .single();
    res.json({ message: "포스틱 상태 변경", postick: updated.data });
  } else {
    const { data, error } = await supabase
      .from("posticks")
      .insert([{ room_id, is_locked: true }])
      .select()
      .single();
    if (error) return res.status(500).json({ error });
    res.json({ message: "포스틱 생성됨", postick: data });
  }
}
module.exports.togglePostick = togglePostick;
