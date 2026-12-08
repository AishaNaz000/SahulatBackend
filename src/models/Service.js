import mongoose from 'mongoose';
const schema=new mongoose.Schema({name:{type:String,required:true},category:{type:String,required:true},description:String,price:{type:Number,required:true},duration:String,icon:String,active:{type:Boolean,default:true}},{timestamps:true});
export default mongoose.model('Service',schema);
