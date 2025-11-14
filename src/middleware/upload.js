// src/middleware/upload.js
import multer from "multer";
import path from "path";
import fs from "fs";

const uploadsDir = path.join(process.cwd(), "uploads", "invoices");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/\s+/g, "_");
    const timestamp = Date.now();
    cb(null, `${base}_${timestamp}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  // allow pdf, png, jpg, jpeg
  const allowed = /pdf|png|jpg|jpeg/;
  const ext = path.extname(file.originalname).slice(1).toLowerCase();
  if (allowed.test(ext)) cb(null, true);
  else cb(new Error("Only PDF/PNG/JPG allowed"));
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});
