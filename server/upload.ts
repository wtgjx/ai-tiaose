import express from "express";
import multer from "multer";
import { nanoid } from "nanoid";

const router = express.Router();

// 配置multer存储
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./uploads");
  },
  filename: function (req, file, cb) {
    const uniqueId = nanoid();
    const extension = file.originalname.split(".").pop();
    cb(null, `${uniqueId}.${extension}`);
  },
});

// 创建上传中间件
const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
});

// 处理两个文件的上传端点
router.post("/upload", upload.fields([
  { name: "overexposedImage", maxCount: 1 },
  { name: "referenceImage", maxCount: 1 }
]), (req, res) => {
  if (!req.files || !req.files.overexposedImage || !req.files.referenceImage) {
    return res.status(400).json({ error: "两个文件都必须上传" });
  }

  const overexposedFile = req.files.overexposedImage[0];
  const referenceFile = req.files.referenceImage[0];

  res.json({
    success: true,
    overexposedUrl: `/uploads/${overexposedFile.filename}`,
    referenceUrl: `/uploads/${referenceFile.filename}`,
    files: {
      overexposedImage: {
        filename: overexposedFile.filename,
        path: overexposedFile.path,
        size: overexposedFile.size,
        mimetype: overexposedFile.mimetype,
      },
      referenceImage: {
        filename: referenceFile.filename,
        path: referenceFile.path,
        size: referenceFile.size,
        mimetype: referenceFile.mimetype,
      }
    }
  });
});

export { router as uploadRouter };