import {Router} from 'express';import Notification from '../models/Notification.js';import {protect} from '../middleware/auth.js';import {asyncHandler} from '../utils.js';
const r=Router();r.get('/',protect,asyncHandler(async(req,res)=>res.json({items:await Notification.find({user:req.user._id}).sort({createdAt:-1}).limit(50),unread:await Notification.countDocuments({user:req.user._id,read:false})})));
r.patch('/:id/read',protect,asyncHandler(async(req,res)=>{const n=await Notification.findOneAndUpdate({_id:req.params.id,user:req.user._id},{read:true},{new:true});if(!n)return res.status(404).json({message:'Notification not found'});res.json(n);}));
r.patch('/read-all',protect,asyncHandler(async(req,res)=>{await Notification.updateMany({user:req.user._id,read:false},{read:true});res.json({message:'All marked as read'});}));
export default r;
