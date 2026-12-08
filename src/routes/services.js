import {Router} from 'express'; import Service from '../models/Service.js'; import {protect,allow} from '../middleware/auth.js'; import {asyncHandler} from '../utils.js';
const r=Router();
// First-run catalogue bootstrap: an empty Atlas collection should never make the
// Services page look blank. Existing records and the user's connection settings
// are left untouched; defaults are inserted only when the collection is empty.
const starterServices = [
 ['Home Cleaning','Home Services',1800,'Sparkles','A fresh, spotless home without the hassle.'],
 ['AC Repair','Home Services',2500,'Wind','Cool comfort, handled by trusted pros.'],
 ['Electrician','Home Services',1200,'Zap','Safe fixes for everyday electrical needs.'],
 ['Plumbing','Home Services',1500,'Wrench','Quick solutions for leaks and repairs.'],
 ['Doctor Consultation','Health',2000,'Heart','Healthcare appointments made simpler.'],
 ['Lab Test Collection','Health',900,'FlaskConical','Convenient sample collection at home.'],
 ['Math Tutor','Tutoring',1600,'BookOpen','Personal learning support that fits you.'],
 ['English Tutor','Tutoring',1400,'GraduationCap','Build confidence with guided lessons.'],
 ['Car Wash & Detailing','Auto Services',2200,'CarFront','A showroom finish without leaving home.'],
 ['Salon at Home','Beauty & Wellness',1800,'Scissors','Self-care appointments on your schedule.'],
 ['Appliance Repair','Home Services',1700,'Settings','Get your everyday appliances working again.'],
 ['Pest Control','Home Services',3000,'Bug','A safer, more comfortable home.'],
 ['Deep Kitchen Cleaning','Home Services',2400,'CookingPot','A sparkling kitchen from top to bottom.'],
 ['Moving & Packing','Moving',4500,'Package','Careful hands for your next move.'],
 ['Computer & Laptop Repair','Tech Support',1800,'Laptop','Friendly tech support for your devices.'],
 ['Photography','Creative Services',5000,'Camera','Capture the moments that matter.'],
 ['Event Decoration','Events',6500,'PartyPopper','Thoughtful details for special days.'],
 ['Grocery Delivery','Daily Essentials',350,'ShoppingBasket','Everyday essentials brought to you.'],
 ['Elderly Care Visit','Care Services',2500,'HandHeart','Compassionate help for loved ones.'],
 ['Laundry & Ironing','Daily Essentials',700,'Shirt','Fresh clothes, folded and ready.'],
 ['Bill Assistance','Bills',300,'Receipt','Simple help with everyday bill payments.'],
 ['Fitness Trainer','Fitness',2000,'Dumbbell','Personal training that fits your goals.'],
 ['Gardening & Lawn Care','Home Services',1600,'Flower2','Bring a little more green into your space.'],
 ['Water Tank Cleaning','Home Services',2800,'Droplets','A cleaner tank for peace of mind.'],
 ['Carpenter','Home Services',1800,'Wrench','Furniture fixes and custom woodwork.'],
 ['Water Delivery','Daily Essentials',250,'Droplets','Convenient drinking water delivery.'],
 ['Makeup Artist','Beauty & Wellness',3500,'Scissors','Get ready for your special occasion.'],
 ['Home Cook','Daily Essentials',2200,'CookingPot','Fresh home-style meals made easy.']
];
let catalogueReady = false;
async function ensureCatalogue(){
 if(catalogueReady) return;
 const count = await Service.countDocuments();
 if(count === 0){
  await Service.insertMany(starterServices.map(([name,category,price,icon,description])=>({name,category,price,icon,description,duration:'1–2 hours',active:true})),{ordered:false});
 }
 catalogueReady = true;
}
r.get('/admin/all',protect,allow('Admin'),asyncHandler(async(req,res)=>{
 await ensureCatalogue();
 res.json(await Service.find().sort({category:1,name:1}));
}));
r.get('/',asyncHandler(async(req,res)=>{await ensureCatalogue();const q={active:true};if(req.query.search)q.name={$regex:req.query.search,$options:'i'};if(req.query.category)q.category=req.query.category;res.json(await Service.find(q).sort({category:1,name:1}));}));
r.post('/',protect,allow('Admin'),asyncHandler(async(req,res)=>res.status(201).json(await Service.create(req.body))));
r.patch('/:id',protect,allow('Admin'),asyncHandler(async(req,res)=>res.json(await Service.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true}))));
export default r;
