import { Router, Response } from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

router.post(
  "/upload",
  upload.single("image"),
  async (req: any, res: Response) => {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ message: "No image file uploaded" });
    }

    try {
      const result = await new Promise<any>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { folder: "current_bazar", resource_type: "image" },
          (error, uploadResult) => {
            if (error) return reject(error);
            resolve(uploadResult);
          }
        );

        uploadStream.end(req.file.buffer);
      });

      if (!result?.secure_url) {
        return res.status(500).json({ message: "Cloudinary upload did not return a URL" });
      }

      return res.json({ url: result.secure_url, publicId: result.public_id });
    } catch (error: any) {
      console.error("Cloudinary upload failed:", error);
      return res.status(500).json({ message: "Cloudinary upload failed", error: error.message || error });
    }
  }
);

export default router;
