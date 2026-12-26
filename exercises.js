// คลังท่า: id | ชื่อไทย | English | กล้ามเนื้อหลัก | กล้ามเนื้อรอง | อุปกรณ์ (ตัวแรก = ชนิดหลัก) | flags
// flags: 1 = ดัมเบลลูกเดียว (ไม่คูณสอง), s = นับเป็นวินาที, a = เครื่องช่วยพยุง (น้ำหนักน้อยลง = เก่งขึ้น)
const MUSCLES={chest:'อก',back:'หลัง (ปีก/กลางหลัง)',trap:'บ่า',lowb:'หลังล่าง',fd:'ไหล่หน้า',sd:'ไหล่ข้าง',rd:'ไหล่หลัง',bi:'หน้าแขน (ไบเซ็ป)',tri:'หลังแขน (ไตรเซ็ป)',fore:'แขนท่อนล่าง',quad:'ต้นขาหน้า',ham:'ต้นขาหลัง',glute:'ก้น',add:'ขาหนีบ',calf:'น่อง',abs:'หน้าท้อง'};
const EQUIP={db:'ดัมเบล',bb:'บาร์เบล',bw:'น้ำหนักตัว',mc:'เครื่อง',cb:'เคเบิล',sm:'สมิธแมชชีน',kb:'เคตเทิลเบล',ez:'บาร์ EZ',tb:'แทรปบาร์',lm:'แลนด์ไมน์',bn:'ม้านั่ง',rk:'แร็ควางบาร์',pu:'บาร์โหน',dp:'บาร์ดิป',ph:'ม้าพรีเชอร์',wh:'ล้อบริหารท้อง'};
const LIB=`
bb-bench|เบนช์เพรส บาร์เบล|Barbell Bench Press|chest|tri,fd|bb,bn,rk
bb-incline|อินไคลน์เบนช์เพรส บาร์เบล|Incline Barbell Bench Press|chest|fd,tri|bb,bn,rk
bb-decline|ดีไคลน์เบนช์เพรส บาร์เบล|Decline Barbell Bench Press|chest|tri|bb,bn,rk
bb-floor|ฟลอร์เพรส บาร์เบล|Barbell Floor Press|chest|tri|bb
db-bench|เบนช์เพรส ดัมเบล|Dumbbell Bench Press|chest|tri,fd|db,bn
db-incline|อินไคลน์เพรส ดัมเบล|Incline Dumbbell Press|chest|fd,tri|db,bn
db-decline|ดีไคลน์เพรส ดัมเบล|Decline Dumbbell Press|chest|tri|db,bn
db-floor|ฟลอร์เพรส ดัมเบล|Dumbbell Floor Press|chest|tri|db
db-squeeze|สควีซเพรส ดัมเบล|Dumbbell Squeeze Press|chest|tri|db,bn
db-fly|ฟลาย ดัมเบล|Dumbbell Fly|chest|fd|db,bn
db-incfly|อินไคลน์ฟลาย ดัมเบล|Incline Dumbbell Fly|chest|fd|db,bn
db-pullover|พูลโอเวอร์ ดัมเบล|Dumbbell Pullover|chest|back|db,bn|1
pushup|วิดพื้น|Push-up|chest|tri,fd|bw
inc-pushup|วิดพื้นมือวางสูง|Incline Push-up|chest|tri|bw,bn
dec-pushup|วิดพื้นเท้าวางสูง|Decline Push-up|chest|fd,tri|bw,bn
wide-pushup|วิดพื้นมือกว้าง|Wide Push-up|chest|tri|bw
db-pushup|วิดพื้นบนดัมเบล|Deficit Dumbbell Push-up|chest|tri|bw,db
dip-chest|ดิป เน้นอก|Chest Dip|chest|tri,fd|bw,dp
mc-chest|เครื่องเชสต์เพรส|Machine Chest Press|chest|tri,fd|mc
mc-incchest|เครื่องอินไคลน์เชสต์เพรส|Machine Incline Chest Press|chest|fd,tri|mc
mc-decchest|เครื่องดีไคลน์เชสต์เพรส|Machine Decline Chest Press|chest|tri|mc
mc-pec|เครื่องเพคเด็ค|Pec Deck Fly|chest||mc
cb-cross|เคเบิลครอสโอเวอร์|Cable Crossover|chest|fd|cb
cb-lowfly|เคเบิลฟลาย ล่างขึ้นบน|Low-to-High Cable Fly|chest|fd|cb
cb-highfly|เคเบิลฟลาย บนลงล่าง|High-to-Low Cable Fly|chest||cb
cb-press|เคเบิลเชสต์เพรส|Cable Chest Press|chest|tri,fd|cb
sm-bench|เบนช์เพรส สมิธแมชชีน|Smith Machine Bench Press|chest|tri,fd|sm
sm-incline|อินไคลน์เพรส สมิธแมชชีน|Smith Machine Incline Press|chest|fd,tri|sm
bb-row|เบนท์โอเวอร์โรว์ บาร์เบล|Barbell Bent-over Row|back|bi,rd,lowb|bb
bb-pendlay|เพนด์เลย์โรว์|Pendlay Row|back|bi,rd|bb
bb-urow|โรว์จับหงาย บาร์เบล|Underhand Barbell Row|back|bi|bb
bb-seal|ซีลโรว์ บาร์เบล|Barbell Seal Row|back|rd,bi|bb,bn
bb-pullover|พูลโอเวอร์ บาร์เบล|Barbell Pullover|back|chest|bb,bn
db-row|โรว์แขนเดียว ดัมเบล|One-arm Dumbbell Row|back|bi,rd|db,bn
db-brow|เบนท์โอเวอร์โรว์ ดัมเบล|Dumbbell Bent-over Row|back|bi,rd|db
db-csrow|โรว์พาดอกบนม้านั่ง ดัมเบล|Chest-supported Dumbbell Row|back|rd,bi|db,bn
db-renegade|เรเนเกดโรว์|Renegade Row|back|abs,bi|db
db-kroc|ครอคโรว์|Kroc Row|back|fore,trap|db
db-lpull|พูลโอเวอร์เน้นปีก ดัมเบล|Dumbbell Lat Pullover|back|chest|db,bn|1
pullup|พูลอัพ|Pull-up|back|bi|bw,pu
chinup|ชินอัพ|Chin-up|back|bi|bw,pu
neutral-pull|พูลอัพจับขนาน|Neutral-grip Pull-up|back|bi|bw,pu
inv-row|อินเวิร์ตโรว์|Inverted Row|back|bi,rd|bw,bb,rk
mc-apull|เครื่องช่วยพูลอัพ|Assisted Pull-up Machine|back|bi|mc|a
mc-row|เครื่องซีตเต็ดโรว์|Seated Row Machine|back|bi,rd|mc
mc-high|เครื่องไฮโรว์|High Row Machine|back|bi|mc
mc-pullover|เครื่องพูลโอเวอร์|Pullover Machine|back||mc
mc-tbar|ทีบาร์โรว์|T-bar Row|back|bi,rd,lowb|mc
lm-row|แลนด์ไมน์โรว์|Landmine Row|back|bi,rd|lm
cb-lat|แลทพูลดาวน์|Lat Pulldown|back|bi|cb
cb-clat|แลทพูลดาวน์จับแคบ|Close-grip Lat Pulldown|back|bi|cb
cb-ulat|แลทพูลดาวน์จับหงาย|Underhand Lat Pulldown|back|bi|cb
cb-1lat|แลทพูลดาวน์แขนเดียว|Single-arm Lat Pulldown|back|bi|cb
cb-row|เคเบิลโรว์|Seated Cable Row|back|bi,rd|cb
cb-wrow|เคเบิลโรว์จับกว้าง|Wide-grip Cable Row|back|rd|cb
cb-straight|พูลดาวน์แขนตรง|Straight-arm Pulldown|back||cb
sm-row|โรว์ สมิธแมชชีน|Smith Machine Row|back|bi,rd|sm
bb-shrug|ชรัก บาร์เบล|Barbell Shrug|trap|fore|bb
db-shrug|ชรัก ดัมเบล|Dumbbell Shrug|trap|fore|db
db-incshrug|ชรักพาดม้านั่ง ดัมเบล|Incline Dumbbell Shrug|trap|back|db,bn
cb-shrug|ชรัก เคเบิล|Cable Shrug|trap||cb
sm-shrug|ชรัก สมิธแมชชีน|Smith Machine Shrug|trap||sm
mc-shrug|เครื่องชรัก|Shrug Machine|trap||mc
farmer|ฟาร์เมอร์วอล์ก|Farmer's Walk|trap|fore,abs|db|s
bb-dead|เดดลิฟท์|Deadlift|lowb|glute,ham,back,trap|bb
bb-rack|แร็คพูล|Rack Pull|lowb|trap,glute|bb,rk
bb-gm|กู๊ดมอร์นิ่ง|Good Morning|lowb|ham,glute|bb,rk
tb-dead|เดดลิฟท์ แทรปบาร์|Trap Bar Deadlift|quad|glute,ham,trap,lowb|tb
db-dead|เดดลิฟท์ ดัมเบล|Dumbbell Deadlift|lowb|glute,ham|db
superman|ซูเปอร์แมน|Superman|lowb|glute|bw
birddog|เบิร์ดด็อก|Bird Dog|lowb|abs,glute|bw
mc-backext|แบ็คเอ็กซ์เทนชัน|Back Extension (Roman Chair)|lowb|glute,ham|mc
mc-lowback|เครื่องหลังล่าง|Lower Back Machine|lowb||mc
bb-ohp|โอเวอร์เฮดเพรส บาร์เบล|Barbell Overhead Press|fd|tri,sd|bb,rk
bb-sohp|โอเวอร์เฮดเพรสนั่ง บาร์เบล|Seated Barbell Press|fd|tri,sd|bb,bn,rk
bb-push|พุชเพรส|Push Press|fd|tri,quad|bb,rk
bb-front|ฟรอนต์เรส บาร์เบล|Barbell Front Raise|fd||bb
db-ohp|โชว์เดอร์เพรสนั่ง ดัมเบล|Seated Dumbbell Shoulder Press|fd|tri,sd|db,bn
db-sohp|โชว์เดอร์เพรสยืน ดัมเบล|Standing Dumbbell Press|fd|tri,sd|db
db-arnold|อาร์โนลด์เพรส|Arnold Press|fd|sd,tri|db,bn
db-front|ฟรอนต์เรส ดัมเบล|Dumbbell Front Raise|fd||db
pike|ไพค์พุชอัพ|Pike Push-up|fd|tri|bw
mc-ohp|เครื่องโชว์เดอร์เพรส|Machine Shoulder Press|fd|tri,sd|mc
sm-ohp|โชว์เดอร์เพรส สมิธแมชชีน|Smith Machine Shoulder Press|fd|tri,sd|sm
cb-front|ฟรอนต์เรส เคเบิล|Cable Front Raise|fd||cb
lm-press|แลนด์ไมน์เพรส|Landmine Press|fd|chest,tri|lm
db-lat|แลเทอรัลเรส ดัมเบล|Dumbbell Lateral Raise|sd||db
db-slat|แลเทอรัลเรสนั่ง ดัมเบล|Seated Dumbbell Lateral Raise|sd||db,bn
db-llat|แลเทอรัลเรสเอนข้าง ดัมเบล|Leaning Dumbbell Lateral Raise|sd||db
db-upright|อัพไรท์โรว์ ดัมเบล|Dumbbell Upright Row|sd|trap|db
bb-upright|อัพไรท์โรว์ บาร์เบล|Barbell Upright Row|sd|trap|bb
cb-latr|แลเทอรัลเรส เคเบิล|Cable Lateral Raise|sd||cb
cb-upright|อัพไรท์โรว์ เคเบิล|Cable Upright Row|sd|trap|cb
mc-latr|เครื่องแลเทอรัลเรส|Lateral Raise Machine|sd||mc
db-rear|เรียร์เดลท์ฟลาย ดัมเบล|Dumbbell Rear Delt Fly|rd|back|db
db-crear|เรียร์เดลท์ฟลายพาดม้านั่ง|Chest-supported Rear Delt Fly|rd|back|db,bn
db-rrow|เรียร์เดลท์โรว์ ดัมเบล|Dumbbell Rear Delt Row|rd|back|db
bb-rrow|เรียร์เดลท์โรว์ บาร์เบล|Barbell Rear Delt Row|rd|back|bb
cb-face|เฟซพูล|Face Pull|rd|trap,back|cb
cb-rear|เรียร์เดลท์ฟลาย เคเบิล|Cable Rear Delt Fly|rd||cb
mc-rear|เครื่องเรียร์เดลท์|Reverse Pec Deck|rd|back|mc
bb-curl|เคิร์ล บาร์เบล|Barbell Curl|bi|fore|bb
bb-drag|แดร็กเคิร์ล บาร์เบล|Barbell Drag Curl|bi||bb
db-curl|เคิร์ล ดัมเบล|Dumbbell Curl|bi|fore|db
db-altcurl|เคิร์ลสลับข้าง ดัมเบล|Alternating Dumbbell Curl|bi|fore|db
db-hammer|แฮมเมอร์เคิร์ล|Hammer Curl|bi|fore|db
db-inccurl|อินไคลน์เคิร์ล ดัมเบล|Incline Dumbbell Curl|bi||db,bn
db-conc|คอนเซนเทรชันเคิร์ล|Concentration Curl|bi||db,bn
db-spider|สไปเดอร์เคิร์ล ดัมเบล|Dumbbell Spider Curl|bi||db,bn
db-zott|ซอตต์แมนเคิร์ล|Zottman Curl|bi|fore|db
db-cross|ครอสบอดี้แฮมเมอร์เคิร์ล|Cross-body Hammer Curl|bi|fore|db
ez-curl|เคิร์ล บาร์ EZ|EZ-bar Curl|bi|fore|ez
ez-preach|พรีเชอร์เคิร์ล บาร์ EZ|EZ-bar Preacher Curl|bi||ez,ph
db-preach|พรีเชอร์เคิร์ล ดัมเบล|Dumbbell Preacher Curl|bi||db,ph
mc-preach|เครื่องพรีเชอร์เคิร์ล|Machine Preacher Curl|bi||mc
cb-curl|เคิร์ล เคเบิล|Cable Curl|bi|fore|cb
cb-rope|แฮมเมอร์เคิร์ลเชือก เคเบิล|Cable Rope Hammer Curl|bi|fore|cb
cb-bay|เบย์เซียนเคิร์ล เคเบิล|Bayesian Cable Curl|bi||cb
bb-cgbench|เบนช์เพรสจับแคบ|Close-grip Bench Press|tri|chest|bb,bn,rk
bb-skull|สกัลครัชเชอร์ บาร์เบล|Barbell Skull Crusher|tri||bb,bn
bb-ohtri|โอเวอร์เฮดเอ็กซ์เทนชัน บาร์เบล|Barbell Overhead Triceps Extension|tri||bb
db-ohtri|โอเวอร์เฮดเอ็กซ์เทนชัน ดัมเบล|Dumbbell Overhead Triceps Extension|tri||db|1
db-1ohtri|โอเวอร์เฮดเอ็กซ์เทนชันแขนเดียว|One-arm Overhead Extension|tri||db
db-skull|สกัลครัชเชอร์ ดัมเบล|Dumbbell Skull Crusher|tri||db,bn
db-kick|คิกแบ็ค ดัมเบล|Dumbbell Kickback|tri||db
db-tate|เทตเพรส|Tate Press|tri|chest|db,bn
diamond|วิดพื้นมือชิด|Diamond Push-up|tri|chest|bw
bench-dip|เบนช์ดิป|Bench Dip|tri|chest|bw,bn
dip-tri|ดิป เน้นหลังแขน|Triceps Dip|tri|chest|bw,dp
mc-adip|เครื่องช่วยดิป|Assisted Dip Machine|tri|chest|mc|a
mc-tri|เครื่องไตรเซ็ปเอ็กซ์เทนชัน|Triceps Extension Machine|tri||mc
mc-dip|เครื่องดิป|Seated Dip Machine|tri|chest|mc
ez-skull|สกัลครัชเชอร์ บาร์ EZ|EZ-bar Skull Crusher|tri||ez,bn
cb-push|พุชดาวน์ เคเบิล|Cable Pushdown|tri||cb
cb-rpush|พุชดาวน์เชือก|Rope Pushdown|tri||cb
cb-ohtri|โอเวอร์เฮดเอ็กซ์เทนชัน เคเบิล|Cable Overhead Extension|tri||cb
cb-1push|พุชดาวน์แขนเดียว|Single-arm Pushdown|tri||cb
bb-wrist|ริสต์เคิร์ล บาร์เบล|Barbell Wrist Curl|fore||bb
bb-rwrist|รีเวิร์สริสต์เคิร์ล บาร์เบล|Reverse Wrist Curl|fore||bb
bb-revcurl|รีเวิร์สเคิร์ล บาร์เบล|Barbell Reverse Curl|fore|bi|bb
db-wrist|ริสต์เคิร์ล ดัมเบล|Dumbbell Wrist Curl|fore||db
deadhang|เดดแฮงก์|Dead Hang|fore|back|bw,pu|s
bb-squat|แบ็คสควอท|Barbell Back Squat|quad|glute,ham,add|bb,rk
bb-fsquat|ฟรอนต์สควอท|Barbell Front Squat|quad|glute,abs|bb,rk
bb-box|บ็อกซ์สควอท|Barbell Box Squat|quad|glute|bb,bn,rk
bb-hack|แฮ็คสควอท บาร์เบล|Barbell Hack Squat|quad|glute|bb
bb-lunge|ลันจ์ บาร์เบล|Barbell Lunge|quad|glute,ham|bb,rk
bb-bulg|บัลแกเรียนสปลิตสควอท บาร์เบล|Barbell Bulgarian Split Squat|quad|glute|bb,bn,rk
db-goblet|กอบเล็ตสควอท|Goblet Squat|quad|glute|db|1
db-squat|สควอท ดัมเบล|Dumbbell Squat|quad|glute|db
db-fsquat|ฟรอนต์สควอท ดัมเบล|Dumbbell Front Squat|quad|glute|db
db-bulg|บัลแกเรียนสปลิตสควอท ดัมเบล|Dumbbell Bulgarian Split Squat|quad|glute|db,bn
db-lunge|ลันจ์ ดัมเบล|Dumbbell Lunge|quad|glute,ham|db
db-rlunge|รีเวิร์สลันจ์ ดัมเบล|Dumbbell Reverse Lunge|quad|glute,ham|db
db-wlunge|วอล์กกิ้งลันจ์ ดัมเบล|Dumbbell Walking Lunge|quad|glute,ham|db
db-split|สปลิตสควอท ดัมเบล|Dumbbell Split Squat|quad|glute|db
db-step|สเต็ปอัพ ดัมเบล|Dumbbell Step-up|quad|glute|db,bn
db-thrust|ทรัสเตอร์ ดัมเบล|Dumbbell Thruster|quad|fd,glute|db
bw-squat|สควอทตัวเปล่า|Bodyweight Squat|quad|glute|bw
bw-jump|จัมพ์สควอท|Jump Squat|quad|glute,calf|bw
bw-sissy|ซิสซี่สควอท|Sissy Squat|quad||bw
bw-pistol|พิสทอลสควอท|Pistol Squat|quad|glute|bw
wallsit|วอลล์ซิท|Wall Sit|quad|glute|bw|s
mc-press|เลกเพรส|Leg Press|quad|glute,ham|mc
mc-ext|เลกเอ็กซ์เทนชัน|Leg Extension|quad||mc
mc-hack|เครื่องแฮ็คสควอท|Hack Squat Machine|quad|glute|mc
mc-pend|เพนดูลัมสควอท|Pendulum Squat|quad|glute|mc
mc-belt|เบลท์สควอท|Belt Squat|quad|glute|mc
sm-squat|สควอท สมิธแมชชีน|Smith Machine Squat|quad|glute|sm
sm-bulg|สปลิตสควอท สมิธแมชชีน|Smith Machine Split Squat|quad|glute|sm
kb-goblet|กอบเล็ตสควอท เคตเทิลเบล|Kettlebell Goblet Squat|quad|glute|kb
bb-rdl|โรมาเนียนเดดลิฟท์ บาร์เบล|Barbell Romanian Deadlift|ham|glute,lowb|bb
bb-stiff|เดดลิฟท์ขาตึง บาร์เบล|Stiff-leg Deadlift|ham|glute,lowb|bb
db-rdl|โรมาเนียนเดดลิฟท์ ดัมเบล|Dumbbell Romanian Deadlift|ham|glute,lowb|db
db-1rdl|โรมาเนียนเดดลิฟท์ขาเดียว|Single-leg Dumbbell RDL|ham|glute|db
db-legcurl|เลกเคิร์ลหนีบดัมเบล|Dumbbell Leg Curl|ham||db,bn|1
nordic|นอร์ดิกเคิร์ล|Nordic Curl|ham||bw
bw-slide|เลกเคิร์ลสไลด์|Sliding Leg Curl|ham|glute|bw
mc-lcurl|เลกเคิร์ลนอน|Lying Leg Curl|ham|calf|mc
mc-scurl|เลกเคิร์ลนั่ง|Seated Leg Curl|ham|calf|mc
mc-stcurl|เลกเคิร์ลยืน|Standing Leg Curl|ham||mc
kb-swing|เคตเทิลเบลสวิง|Kettlebell Swing|ham|glute,lowb|kb
bb-hip|ฮิปทรัสต์ บาร์เบล|Barbell Hip Thrust|glute|ham|bb,bn
bb-bridge|กลูทบริดจ์ บาร์เบล|Barbell Glute Bridge|glute|ham|bb
bb-sumo|ซูโม่เดดลิฟท์|Sumo Deadlift|glute|add,ham,quad,lowb|bb
db-hip|ฮิปทรัสต์ ดัมเบล|Dumbbell Hip Thrust|glute|ham|db,bn|1
db-sumo|ซูโม่สควอท ดัมเบล|Dumbbell Sumo Squat|glute|add,quad|db|1
db-curtsy|เคิร์ตซี่ลันจ์ ดัมเบล|Dumbbell Curtsy Lunge|glute|quad|db
bw-bridge|กลูทบริดจ์|Glute Bridge|glute|ham|bw
bw-1bridge|กลูทบริดจ์ขาเดียว|Single-leg Glute Bridge|glute|ham|bw
bw-donkey|ดองกี้คิก|Donkey Kick|glute||bw
bw-hydrant|ไฟร์ไฮแดรนต์|Fire Hydrant|glute||bw
mc-hip|เครื่องฮิปทรัสต์|Hip Thrust Machine|glute|ham|mc
mc-abd|เครื่องกางขา|Hip Abduction Machine|glute||mc
mc-gkick|เครื่องกลูทคิกแบ็ค|Glute Kickback Machine|glute||mc
cb-kick|เคเบิลคิกแบ็ค|Cable Kickback|glute|ham|cb
cb-pullth|เคเบิลพูลทรู|Cable Pull-through|glute|ham|cb
sm-hip|ฮิปทรัสต์ สมิธแมชชีน|Smith Machine Hip Thrust|glute|ham|sm
mc-add|เครื่องหุบขา|Hip Adduction Machine|add||mc
cb-add|หุบขา เคเบิล|Cable Hip Adduction|add||cb
db-cossack|คอสแซคสควอท|Dumbbell Cossack Squat|add|quad,glute|db|1
copen|โคเปนเฮเกนแพลงก์|Copenhagen Plank|add|abs|bw,bn|s
bb-calf|คาล์ฟเรส บาร์เบล|Barbell Calf Raise|calf||bb,rk
bb-scalf|คาล์ฟเรสนั่ง บาร์เบล|Seated Barbell Calf Raise|calf||bb,bn
db-calf|คาล์ฟเรส ดัมเบล|Dumbbell Calf Raise|calf||db
db-scalf|คาล์ฟเรสนั่ง ดัมเบล|Seated Dumbbell Calf Raise|calf||db,bn
bw-1calf|คาล์ฟเรสขาเดียว|Single-leg Calf Raise|calf||bw
mc-calf|เครื่องคาล์ฟเรสยืน|Standing Calf Raise Machine|calf||mc
mc-scalf|เครื่องคาล์ฟเรสนั่ง|Seated Calf Raise Machine|calf||mc
mc-pcalf|คาล์ฟเพรสบนเลกเพรส|Leg Press Calf Raise|calf||mc
sm-calf|คาล์ฟเรส สมิธแมชชีน|Smith Machine Calf Raise|calf||sm
crunch|ครันช์|Crunch|abs||bw
db-crunch|ครันช์ถือดัมเบล|Weighted Crunch|abs||db|1
situp|ซิทอัพ|Sit-up|abs||bw
dec-situp|ซิทอัพม้าเอียง|Decline Sit-up|abs||bw,bn
legraise|ยกขานอน|Lying Leg Raise|abs||bw
revcrunch|รีเวิร์สครันช์|Reverse Crunch|abs||bw
bicycle|ไบซิเคิลครันช์|Bicycle Crunch|abs||bw
vup|วีอัพ|V-up|abs||bw
deadbug|เดดบั๊ก|Dead Bug|abs||bw
plank|แพลงก์|Plank|abs|lowb|bw|s
sideplank|ไซด์แพลงก์|Side Plank|abs||bw|s
hollow|ฮอลโลว์โฮลด์|Hollow Hold|abs||bw|s
climber|เมาน์เทนไคลม์เบอร์|Mountain Climber|abs|fd|bw
db-twist|รัสเซียนทวิสต์ถือดัมเบล|Dumbbell Russian Twist|abs||db|1
db-sideb|ไซด์เบนด์ ดัมเบล|Dumbbell Side Bend|abs||db|1
bb-roll|โรลเอาท์ บาร์เบล|Barbell Rollout|abs|back|bb
wheel|แอ็บวีลโรลเอาท์|Ab Wheel Rollout|abs|back|bw,wh
hang-leg|แขวนตัวยกขา|Hanging Leg Raise|abs|fore|bw,pu
hang-knee|แขวนตัวยกเข่า|Hanging Knee Raise|abs|fore|bw,pu
mc-abs|เครื่องแอ็บครันช์|Ab Crunch Machine|abs||mc
mc-captain|ยกขาบนเก้าอี้กัปตัน|Captain's Chair Leg Raise|abs||mc
mc-rot|เครื่องบิดลำตัว|Torso Rotation Machine|abs||mc
cb-crunch|เคเบิลครันช์|Cable Crunch|abs||cb
cb-wood|วูดช็อปเปอร์ เคเบิล|Cable Woodchopper|abs||cb
cb-pallof|พัลลอฟเพรส|Pallof Press|abs||cb
bb-clean|พาวเวอร์คลีน|Power Clean|trap|glute,ham,quad|bb
`.trim().split('\n').map(l=>{const[id,th,en,m,m2,eq,f]=l.split('|');return{id,th,en,m,m2:m2?m2.split(','):[],eq:eq.split(','),f:f||''}});

// ท่า:เซ็ต:rep ต่ำสุด:rep สูงสุด
const TEMPLATES=[
{key:'ul',name:'Upper / Lower',place:'home',days:[
 ['Upper A','bb-bench:4:6:10 bb-row:4:6:10 db-ohp:3:8:12 db-row:3:8:12 db-lat:3:12:15 bb-curl:3:8:12 db-ohtri:3:10:15'],
 ['Lower A','bb-squat:4:6:10 bb-rdl:3:8:12 db-bulg:3:8:12 db-calf:4:12:20 legraise:3:10:15'],
 ['Upper B','db-incline:4:8:12 db-csrow:4:8:12 bb-ohp:3:6:10 db-fly:3:10:15 db-crear:3:12:15 db-hammer:3:10:12 bb-skull:3:8:12'],
 ['Lower B','bb-dead:3:5:8 bb-hip:3:8:12 db-goblet:3:10:15 db-rlunge:3:10:12 db-scalf:4:12:20 plank:3:30:60']]},
{key:'fb',name:'Full Body',place:'home',days:[
 ['Full Body A','bb-squat:3:6:10 bb-bench:3:6:10 bb-row:3:6:10 db-lat:3:12:15 db-curl:2:10:12 plank:3:30:60'],
 ['Full Body B','bb-rdl:3:8:12 db-ohp:3:8:12 db-row:3:8:12 db-goblet:3:10:15 db-ohtri:2:10:15 db-calf:3:12:20'],
 ['Full Body C','db-bulg:3:8:12 db-incline:3:8:12 db-csrow:3:8:12 bb-hip:3:8:12 db-crear:3:12:15 legraise:3:10:15']]},
{key:'ulg',name:'Upper / Lower (ยิม)',place:'gym',days:[
 ['Upper A','mc-chest:4:6:10 cb-lat:4:8:12 mc-ohp:3:8:12 cb-row:3:8:12 cb-latr:3:12:15 cb-curl:3:10:12 cb-rpush:3:10:15'],
 ['Lower A','mc-press:4:8:12 mc-lcurl:3:10:15 mc-ext:3:10:15 mc-calf:4:10:15 cb-crunch:3:10:15'],
 ['Upper B','sm-incline:4:8:12 mc-row:4:8:12 mc-pec:3:10:15 cb-face:3:12:15 mc-preach:3:10:12 cb-ohtri:3:10:15'],
 ['Lower B','mc-hack:4:8:12 bb-rdl:3:8:12 mc-hip:3:8:12 mc-scurl:3:10:15 mc-scalf:4:12:20 hang-knee:3:10:15']]},
{key:'ppl',name:'Push / Pull / Legs (ยิม)',place:'gym',days:[
 ['Push','bb-bench:4:6:10 mc-incchest:3:8:12 mc-ohp:3:8:12 mc-latr:4:12:15 cb-rpush:3:10:15'],
 ['Pull','cb-lat:4:8:12 cb-row:3:8:12 mc-high:3:8:12 mc-rear:3:12:15 cb-curl:3:10:12'],
 ['Legs','bb-squat:4:6:10 mc-press:3:10:15 mc-scurl:3:10:15 mc-hip:3:8:12 mc-calf:4:10:15']]}
];
// compound = ใช้หลายข้อต่อ, isolation = ข้อต่อเดียวหรือเกร็งแกนกลาง
// ท่าที่ไม่มีกล้ามเนื้อรองถือเป็น isolation ส่วนรายการนี้มีกล้ามเนื้อช่วยแต่ยังเป็น isolation
const ISO=new Set('db-fly db-incfly db-pullover db-lpull bb-pullover cb-cross cb-lowfly bb-shrug db-shrug db-incshrug superman mc-backext db-rear db-crear mc-rear bb-curl db-curl db-altcurl db-hammer db-zott db-cross ez-curl cb-curl cb-rope bb-revcurl db-tate deadhang bw-slide mc-lcurl mc-scurl cb-kick copen plank hang-leg hang-knee'.split(' '));
LIB.forEach(e=>{e.t=!e.m2.length||ISO.has(e.id)?'i':'c'});
