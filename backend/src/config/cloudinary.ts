import { v2 as cloudinary } from 'cloudinary';
import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { encryptUrl } from '../config/encryption';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Multer — stockage en mémoire (buffer)
const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'application/pdf'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Format non supporté. Utilisez JPEG, PNG, WebP ou PDF.'));
    }
  },
});

export interface UploadResult {
  url: string;
  encryptedUrl: string;
  publicId: string;
}

// Upload vers Cloudinary depuis buffer
export const uploadToCloudinary = (
  buffer: Buffer,
  folder: string,
  publicId?: string,
  mimetype?: string
): Promise<UploadResult> => {
  return new Promise((resolve, reject) => {
    const options: any = {
      folder: `tontinechain/${folder}`,
      resource_type: 'auto',
      timeout: 60000,
    };
    if (mimetype !== 'application/pdf') {
      options.transformation = [{ quality: 'auto', fetch_format: 'auto' }];
    }
    if (publicId) options.public_id = publicId;

    cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error || !result) {
        reject(error || new Error('Upload échoué'));
        return;
      }
      resolve({
        url: result.secure_url,
        encryptedUrl: encryptUrl(result.secure_url),
        publicId: result.public_id,
      });
    }).end(buffer);
  });
};

// Supprimer une image Cloudinary
export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  await cloudinary.uploader.destroy(publicId);
};

// Middleware: upload single file puis push vers Cloudinary
export const uploadMiddleware = (fieldName: string, folder: string) => {
  return [
    upload.single(fieldName),
    async (req: Request & { uploadResult?: UploadResult }, res: Response, next: NextFunction) => {
      if (!req.file) return next();
      try {
        const result = await uploadToCloudinary(req.file.buffer, folder);
        req.uploadResult = result;
        next();
      } catch (err: any) {
        res.status(400).json({ message: err.message || 'Erreur upload' });
      }
    },
  ];
};
