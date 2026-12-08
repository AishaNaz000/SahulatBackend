import {Router} from 'express';import Booking from '../models/Booking.js';import Payment from '../models/Payment.js';import User from '../models/User.js';import {protect,allow} from '../middleware/auth.js';import {asyncHandler} from '../utils.js';
const r=Router();r.get('/stats',protect,allow('Admin'),asyncHandler(async(req,res)=>{const [total,byStatus,revenue,byCategory,byArea]=await Promise.all([Booking.countDocuments(),Booking.aggregate([{$group:{_id:'$status',count:{$sum:1}}}]),Payment.aggregate([{$match:{type:'BookingPayment'}},{$group:{_id:null,total:{$sum:'$amount'}}}]),Booking.aggregate([{$group:{_id:'$serviceName',count:{$sum:1}}}]),Booking.aggregate([{$group:{_id:'$area',count:{$sum:1}}}])]);res.json({total,byStatus,revenue:revenue[0]?.total||0,byCategory,byArea});}));
r.get('/export',protect,allow('Admin'),asyncHandler(async(req,res)=>{const rows=await Booking.find().lean();const csv=['trackingNumber,serviceName,status,amount,area,createdAt',...rows.map(x=>[x.trackingNumber,x.serviceName,x.status,x.amount,x.area,x.createdAt].map(v=>`"${String(v??'').replaceAll('"','""')}"`).join(','))].join('\n');res.header('Content-Type','text/csv').attachment('sahulat-bookings.csv').send(csv);}));
r.get('/users',protect,allow('Admin'),asyncHandler(async(req,res)=>{
 const users=await User.find().select('name email role providerStatus city createdAt').sort({createdAt:-1}).lean();
 res.json(users);
}));
export default r;
