import Notification from './models/Notification.js';
export const asyncHandler=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
export async function notify(user,title,message,booking=null){if(user) await Notification.create({user,title,message,booking});}
export function trackingCode(){return `SH-${new Date().getFullYear()}-${Math.random().toString(10).slice(2,6)}`;}
