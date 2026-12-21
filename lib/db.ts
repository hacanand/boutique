import mongoose from 'mongoose';
let pending: Promise<typeof mongoose> | undefined;
export async function db(){ if(!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing'); if(mongoose.connection.readyState===1)return mongoose; pending ??= mongoose.connect(process.env.MONGODB_URI).catch(e=>{pending=undefined;throw e}); return pending; }
const schema=new mongoose.Schema({name:{type:String,required:true},category:{type:String,required:true},work:String,workHi:String,nameHi:String,sharedName:Boolean,categoryHi:String,neckHi:String,back:String,backHi:String,sleeveHi:String,fabricHi:String,descriptionHi:String,extraImages:[String],extraImageIds:[String],backImage:String,sleeveImage:String,backImageId:String,sleeveImageId:String,neck:String,sleeve:String,fabric:String,description:String,image:{type:String,required:true},imageId:String},{timestamps:true});
export const Design=mongoose.models.Design || mongoose.model('Design',schema);
