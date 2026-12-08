import mongoose from 'mongoose';
const schema=new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User'},booking:{type:mongoose.Schema.Types.ObjectId,ref:'Booking'},type:{type:String,enum:['TopUp','BookingPayment']},amount:Number,idempotencyKey:{type:String,unique:true},status:{type:String,default:'Success'}},{timestamps:true});
export default mongoose.model('Payment',schema);
