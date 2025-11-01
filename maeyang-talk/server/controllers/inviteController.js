const supabase = require("../services/supabaseService");

// 초대 생성
async function createInvite(req, res) {
  const inviter_id = req.user.id;
  const { room_id, invitee_email } = req.body;

  const { data, error } = await supabase
    .from("room_invites")
    .insert([{ room_id, inviter_id, invitee_email }])
    .select()
    .single();

  if (error) return res.status(500).json({ error });
  res.json({ message: "초대 요청 생성", invite: data });
}

// 초대 목록 보기 (방장)
async function getInvites(req, res) {
  const userId = req.user.id;

  const { data: myRooms } = await supabase
    .from("rooms")
    .select("id")
    .eq("owner_id", userId);

  const roomIds = myRooms.map((r) => r.id);

  const { data, error } = await supabase
    .from("room_invites")
    .select("*")
    .in("room_id", roomIds);

  if (error) return res.status(500).json({ error });
  res.json(data);
}

// 초대 승인 / 거절
async function updateInviteStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body; // 'approved' or 'rejected'
  const userId = req.user.id;

  const { data: invite } = await supabase
    .from("room_invites")
    .select("*")
    .eq("id", id)
    .single();
  if (!invite) return res.status(404).json({ error: "초대 없음" });

  // 방장만 승인 가능
  const { data: room } = await supabase
    .from("rooms")
    .select("*")
    .eq("id", invite.room_id)
    .single();
  if (room.owner_id !== userId)
    return res.status(403).json({ error: "권한 없음" });

  const { data, error } = await supabase
    .from("room_invites")
    .update({ status })
    .eq("id", id)
    .select()
    .single();

  if (error) return res.status(500).json({ error });
  res.json({
    message: `초대 ${status === "approved" ? "승인" : "거절"} 완료`,
    invite: data,
  });
}

// 승인된 사용자만 접근 가능한지 확인
async function verifyRoomAccess(req, res, next) {
  const user = req.user;
  const roomId = req.params.room_id;

  const { data: room } = await supabase
    .from("rooms")
    .select("*")
    .eq("id", roomId)
    .single();
  if (!room) return res.status(404).json({ error: "방 없음" });

  // 방장 자신은 통과
  if (room.owner_id === user.id) return next();

  // 초대 승인된 사용자인지 확인
  const { data: invite } = await supabase
    .from("room_invites")
    .select("*")
    .eq("room_id", roomId)
    .eq("invitee_email", user.email)
    .eq("status", "approved")
    .single();

  if (!invite) return res.status(403).json({ error: "초대 승인 필요" });
  next();
}

module.exports = {
  createInvite,
  getInvites,
  updateInviteStatus,
  verifyRoomAccess,
};
