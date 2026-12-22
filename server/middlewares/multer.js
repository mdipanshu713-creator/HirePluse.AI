import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";

const storage = multer.diskStorage({
    destination: function (req, file, callback) {
        callback(null, "public");
    },
    filename: function (req, file, callback) {
        const ext = path.extname(file.originalname);   
        const filename = `${randomUUID()}${ext}`;      
        callback(null, filename);
    },
});

export const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit

    fileFilter: function (req, file, callback) {
        // ✅ UPDATED: Added MS Word MIME types and extensions
        const allowedMimeTypes = [
            "image/jpeg", 
            "image/png", 
            "image/webp", 
            "application/pdf",
            "application/msword", // .doc
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document" // .docx
        ];
        
        // Check extension as a fallback (good for older browsers/OS inconsistencies)
        const allowedExtensions = /pdf|jpeg|jpg|png|webp|doc|docx/;
        
        const extname = allowedExtensions.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedMimeTypes.includes(file.mimetype);

        if (mimetype && extname) {
            return callback(null, true);
        } else {
            callback(new Error("Only PDF, DOC, DOCX, JPEG, PNG, and WEBP files are allowed"));
        }
    },
});