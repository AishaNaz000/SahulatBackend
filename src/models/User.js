import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true}, email:{type:String,required:true,unique:true,lowercase:true,trim:true},
  password:{type:String,required:true,select:false}, phone:String, city:{type:String,default:'Karachi'},
  role:{type:String,enum:['Customer','Provider','Admin'],default:'Customer'},
  providerStatus:{type:String,enum:['NotApplied','Pending','Verified','Rejected'],default:'NotApplied'},
  documents:[String], walletBalance:{type:Number,default:2500,min:0}
},{timestamps:true});
export default mongoose.model('User',userSchema);
