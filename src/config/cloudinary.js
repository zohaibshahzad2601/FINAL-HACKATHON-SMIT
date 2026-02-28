import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

// Environment variables ko load karna zaroori hai agar ye file independent use ho rahi ho
dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

export default cloudinary;