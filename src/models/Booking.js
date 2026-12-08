import mongoose from 'mongoose';
const schema=new mongoose.Schema({
 trackingNumber:{type:String,unique:true},customer:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
 provider:{type:mongoose.Schema.Types.ObjectId,ref:'User'},service:{type:mongoose.Schema.Types.ObjectId,ref:'Service',required:true},
 serviceName:String,amount:Number,address:{type:String,required:true},area:String,scheduledAt:Date,notes:String,
 status:{type:String,enum:['Requested','Accepted','On the way','In Progress','Completed','Cancelled'],default:'Requested'},
 statusHistory:[{status:String,by:{type:mongoose.Schema.Types.ObjectId,ref:'User'},note:String,at:{type:Date,default:Date.now}}],
 paymentStatus:{type:String,enum:['Unpaid','Paid','Refunded'],default:'Unpaid'},paymentKey:String
},{timestamps:true});
export default mongoose.model('Booking',schema);
