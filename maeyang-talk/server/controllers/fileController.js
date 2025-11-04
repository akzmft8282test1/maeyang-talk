const multer = require("multer");
const path = require("path");
const fs = require("fs");
const supabaseAdmin = require("../services/supabaseAdmin");

const uploadDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const upload = multer({ dest: uploadDir });

// 파일 확장자 허용 리스트
const allowedExt = [
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".pdf",
  ".txt",
  ".docx",
  ".webp",
];

async function uploadFile(req, res) {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "파일이 없습니다." });

    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExt.includes(ext)) {
      fs.unlinkSync(file.path);
      return res.status(400).json({ error: "허용되지 않은 파일 형식입니다." });
    }

    if (file.size > 20 * 1024 * 1024) {
      fs.unlinkSync(file.path);
      return res
        .status(400)
        .json({ error: "파일 크기는 20MB 이하만 가능합니다." });
    }

    const filename = `${Date.now()}_${file.originalname}`;
    const bucket = "chat-files";

    // Supabase Storage 업로드
    const fileStream = fs.createReadStream(file.path);
    const { data, error } = await supabaseAdmin.storage
      .from(bucket)
      .upload(filename, fileStream, {
        contentType: file.mimetype,
      });

    fs.unlinkSync(file.path); // 임시파일 삭제

    if (error) {
      console.error("Supabase 업로드 실패:", error);
      return res.status(500).json({ error: "스토리지 업로드 실패" });
    }

    // 공개 URL 가져오기
    const { publicUrl } = supabaseAdmin.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return res.json({
      message: "업로드 성공",
      fileUrl: publicUrl,
      path: data.path,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "파일 업로드 오류" });
  }
}

module.exports = { upload, uploadFile };
