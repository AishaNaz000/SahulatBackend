import dotenv from 'dotenv';dotenv.config();import bcrypt from 'bcryptjs';import {connectDB} from './config.js';import User from './models/User.js';import Service from './models/Service.js';
await connectDB();const password=await bcrypt.hash('Sahulat@123',12);
for(const u of [{name:'Demo Customer',email:'customer@sahulat.pk',role:'Customer'},{name:'Verified Provider',email:'provider@sahulat.pk',role:'Provider',providerStatus:'Verified'},{name:'Demo Admin',email:'admin@sahulat.pk',role:'Admin'}])await User.updateOne({email:u.email},{$setOnInsert:{...u,password,walletBalance:5000}},{upsert:true});
const items=[
['Home Cleaning','Home Services',1800,'Sparkles'],['AC Repair','Home Services',2500,'Wind'],['Electrician','Home Services',1200,'Zap'],['Plumbing','Home Services',1500,'Wrench'],
['Doctor Consultation','Health',2000,'HeartPulse'],['Lab Test Collection','Health',900,'FlaskConical'],['Math Tutor','Tutoring',1600,'BookOpen'],['English Tutor','Tutoring',1400,'GraduationCap'],['Bill Assistance','Bills',300,'Receipt'],
['Car Wash & Detailing','Auto Services',2200,'CarFront'],['Salon at Home','Beauty & Wellness',1800,'Scissors'],['Appliance Repair','Home Services',1700,'Settings'],['Pest Control','Home Services',3000,'Bug'],['Deep Kitchen Cleaning','Home Services',2400,'CookingPot'],
['Moving & Packing','Moving',4500,'Package'],['Computer & Laptop Repair','Tech Support',1800,'Laptop'],['Photography','Creative Services',5000,'Camera'],['Event Decoration','Events',6500,'PartyPopper'],
['Grocery Delivery','Daily Essentials',350,'ShoppingBasket'],['Elderly Care Visit','Care Services',2500,'HandHeart'],['Laundry & Ironing','Daily Essentials',700,'Shirt'],['Fitness Trainer','Fitness',2000,'Dumbbell'],['Gardening & Lawn Care','Home Services',1600,'Flower2'],['Water Tank Cleaning','Home Services',2800,'Droplets']
];
for(const [name,category,price,icon] of items)await Service.updateOne({name},{$setOnInsert:{name,category,price,icon,duration:'1–2 hours',description:`Trusted ${name.toLowerCase()} with clear upfront pricing.`}},{upsert:true});
console.log('Seed complete');process.exit(0);
