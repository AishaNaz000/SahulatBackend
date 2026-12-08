import {Router} from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import {fileURLToPath} from 'url';
import {protect,allow} from '../middleware/auth.js';
import User from '../models/User.js';
const r=Router();
const dir=process.env.VERCEL
  ? '/tmp/uploads'
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../uploads');
try{fs.mkdirSync(dir,{recursive:true});}catch(e){console.warn('Upload folder not created:',e.message);}
const storage=multer.diskStorage({destination:(req,file,cb)=>cb(null,dir),filename:(req,file,cb)=>cb(null,`${req.user._id}-${Date.now()}${path.extname(file.originalname).toLowerCase()}`)});
const upload=multer({storage,limits:{fileSize:5*1024*1024},fileFilter:(req,file,cb)=>{const ok=['application/pdf','image/jpeg','image/png'].includes(file.mimetype);cb(ok?null:new Error('Only PDF, JPG and PNG documents are allowed'),ok);}});
r.post('/provider-document',protect,allow('Provider'),upload.single('document'),async(req,res)=>{if(!req.file)return res.status(400).json({message:'Document is required'});const url=`/uploads/${req.file.filename}`;const user=await User.findById(req.user._id);user.documents=[...(user.documents||[]),url];user.providerStatus='Pending';await user.save();res.status(201).json({message:'Document uploaded for review',url,providerStatus:user.providerStatus});});
export default r;