import mongoose from 'mongoose';
const schema=new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},title:String,message:String,read:{type:Boolean,default:false},booking:{type:mongoose.Schema.Types.ObjectId,ref:'Booking'}},{timestamps:true});
export default mongoose.model('Notification',schema);
