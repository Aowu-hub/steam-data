
window.IotaArenaWords = (() => {
const TH = `
Ferrio ▸ เฟอร์ริโอ
Cuprio ▸ คูปริโอ
Aquio ▸ อาควิโอ
Carbio ▸ คาร์บิโอ
Neonio ▸ นีโอนิโอ
Salio ▸ ซาลิโอ
The Spoon Crater ▸ หลุมช้อนเหิน
Three against three ▸ สนามประลองแม่เหล็ก สามต่อสาม
Choose a pet ▸ เลือกเพื่อนที่จะลงสนาม
Surprise ▸ สุ่มเลย
Easy ▸ เบา ๆ
Normal ▸ เข้มข้น
Walk in ▸ ลงสนาม
How does {0} feel today? ▸ วันนี้{0}รู้สึกยังไงนะ
{0} picks a surprise. ▸ เดี๋ยว{0}เลือกให้เอง
Other pet ▸ เปลี่ยนเพื่อน
Again ▸ เล่นอีกครั้ง
A short stop ▸ พักหายใจก่อน
Go on ▸ เล่นต่อ
Back to the pets ▸ กลับไปเลือกเพื่อน
My keys ▸ ปุ่มของฉัน
Stop for a moment ▸ หยุดพักก่อน
Later ▸ ไว้ก่อน
But: {0} ▸ แลกกับ: {0}

Tanker ▸ แนวหน้า
Long life. Walks in first and holds the rivals. ▸ อึดที่สุดในทีม เดินนำเข้าไปก่อน แล้วตรึงคู่แข่งไว้
Defender ▸ ผู้คุ้มกัน
Guards friends, the road and the tower. ▸ คอยบังให้เพื่อน เฝ้าทาง และเฝ้าป้อม
Controller ▸ จอมตรึง
Slows rivals and holds them in place. ▸ ทำให้คู่แข่งเดินช้าและติดอยู่กับที่
Supporter ▸ เพื่อนคู่ใจ
Heals friends and helpers. ▸ เติมพลังชีวิตให้เพื่อนและเจ้าช้อนน้อย
Shooter ▸ มือยิงไกล
Hurts most, from far away. Short life. ▸ แรงที่สุดในทีม ยิงจากไกล ๆ แต่บอบบาง
Breaker ▸ ผู้ทะลวง
Every 3 seconds a normal hit does 140 to all rivals within 2 steps. ▸ ทุก 3 วินาที การโจมตีธรรมดาจะแรง 140 ใส่คู่แข่งทุกตัวในระยะ 2 ก้าว
Anchor ▸ หลักปักแน่น
Every 3 seconds a normal hit holds the rival 0.8 s, and you take 35 % less damage for 2.5 s. ▸ ทุก 3 วินาที การโจมตีธรรมดาจะตรึงคู่แข่ง 0.8 วิ และเจ็บน้อยลง 35 % นาน 2.5 วิ
Spiker ▸ เกราะหนาม
Who hits a friend near you gets 60 back. Friends near you take 10 % less damage. ▸ ใครตีเพื่อนใกล้ ๆ จะโดนสะท้อนกลับ 60 เพื่อนใกล้ ๆ เจ็บน้อยลง 10 %
Wall ▸ ปราการ
Friends near you take 25 % less damage. ▸ เพื่อนที่อยู่ใกล้เจ็บน้อยลง 25 %
Zapper ▸ มือช็อต
Normal hits do 50 % more on rivals who are stuck or slow. ▸ โจมตีธรรมดาแรงขึ้น 50 % ใส่คู่แข่งที่ติดอยู่หรือเดินช้า
Catcher ▸ จอมดัก
Your stuck and slow last 40 % longer. ▸ ตรึงและทำให้ช้าได้นานขึ้น 40 %
Booster ▸ ผู้ปลุกพลัง
When you hit, the weakest friend near you hits 20 % harder for 3 s and gets 15 % of your hit as life. ▸ ทุกครั้งที่โจมตี เพื่อนใกล้ ๆ ที่เหนื่อยสุดจะแรงขึ้น 20 % นาน 3 วิ และได้พลังชีวิต 15 % ของแรงโจมตี
Healer ▸ ผู้เยียวยา
The weakest friend near you gets 50 % of your normal hit back as life. ▸ เพื่อนใกล้ ๆ ที่เหนื่อยสุด ได้พลังชีวิต 50 % ของแรงโจมตีธรรมดา
Sniper ▸ มือแม่นไกล
Normal hits do 45 % more from 3.5 steps or farther, 10 % less up close. ▸ โจมตีธรรมดาแรงขึ้น 45 % เมื่อห่าง 3.5 ก้าวขึ้นไป แต่เบาลง 10 % เมื่ออยู่ใกล้
Trapper ▸ นักวางกับดัก
Normal hits do 40 % more on rivals who were in your trap in the last 4 s. ▸ โจมตีธรรมดาแรงขึ้น 40 % ใส่คู่แข่งที่เพิ่งติดกับดักใน 4 วิ
You are a {0} now. {1} ▸ ตอนนี้เป็น{0}แล้ว! {1}
You are an {0} now. {1} ▸ ตอนนี้เป็น{0}แล้ว! {1}

Full ▸ อิ่มแปล้
The first time your life falls under 30 %, you get a shield for 4 seconds. ▸ ครั้งแรกที่พลังชีวิตต่ำกว่า 30 % จะมีโล่คุ้มกัน 4 วินาที
I feel full today! ▸ วันนี้อิ่มแปล้เลย!
Bouncy ▸ ตัวเด้ง
Right after your first slingshot landing, tap S again: one more hop. That pole rests 4 seconds, not 8. ▸ ดีดตัวลงพื้นครั้งแรก กด S ซ้ำทันที จะเด้งได้อีกหนึ่งที เสานั้นพักแค่ 4 วินาที ไม่ใช่ 8
I feel bouncy today! ▸ วันนี้ตัวเด้งดึ๋งเลย!
Warm ▸ อุ่นใจ
Your first sleep lasts 5 seconds, not 10. ▸ หลับครั้งแรกแค่ 5 วินาที ไม่ใช่ 10
I feel warm today! ▸ วันนี้อุ่นใจจัง!
Curious ▸ ช่างสงสัย
You see where Magnet Power comes 5 seconds before the others, the first two times. ▸ สองครั้งแรก จะเห็นก่อนใคร 5 วินาทีว่าพลังแม่เหล็กจะโผล่ตรงไหน
I feel curious today! ▸ วันนี้อยากรู้ไปหมดเลย!
Together ▸ ใจเดียวกัน
The first time you are under half life near a friend, both get life back. ▸ ครั้งแรกที่พลังชีวิตเหลือไม่ถึงครึ่งและมีเพื่อนอยู่ใกล้ จะฟื้นพลังทั้งคู่
I feel close to you today! ▸ วันนี้รู้สึกว่าเราใจตรงกัน!

Nails come back ▸ ตะปูหวนคืน
nails stay on the road. N pull calls them all back, and they hit again. ▸ ตะปูค้างอยู่บนทาง กด N ดูดเรียกกลับมาได้หมด แล้วโดนคู่แข่งซ้ำอีกรอบ
Iron near a magnet becomes a magnet too. Take the magnet away and it loses most of it. ▸ เหล็กที่อยู่ใกล้แม่เหล็กจะกลายเป็นแม่เหล็กไปด้วย พอเอาแม่เหล็กออก แรงดูดก็หายไปเกือบหมด
Two coils make a wire ▸ สองขด หนึ่งสายไฟ
two coils on the road make a live wire between them. ▸ วางขดลวดสองขดบนทาง แล้วสายไฟจะแล่นเชื่อมถึงกัน
Copper lets electric current through very well, only silver is better. That is why wires are copper. Never touch a real one. ▸ ทองแดงนำไฟฟ้าได้ดีมาก แพ้แค่เงินเท่านั้น สายไฟจึงทำจากทองแดง ของจริงห้ามจับเด็ดขาดนะ
Run and the wave grows ▸ ยิ่งวิ่ง คลื่นยิ่งโต
keep walking and a wave grows. The biggest one carries you over the hole. ▸ เดินไปเรื่อย ๆ แล้วคลื่นจะโตขึ้น ลูกใหญ่สุดพาข้ามหลุมได้เลย
The longer the way wind blows over the sea, the bigger the waves. And magnets push water away, but only a tiny bit. ▸ ยิ่งลมพัดผ่านทะเลเป็นทางยาว คลื่นก็ยิ่งใหญ่ ส่วนแม่เหล็กก็ผลักน้ำได้ด้วย แต่แค่นิดเดียวจริง ๆ
Press me into diamond ▸ ยิ่งบีบ ยิ่งเป็นเพชร
dash into a wall and the pressure turns you into diamond. ▸ พุ่งชนกำแพง แรงบีบจะเปลี่ยนตัวเราให้กลายเป็นเพชร
The graphite in a pencil and a diamond are both carbon. Deep in the Earth, huge pressure and heat make diamond. But real diamonds did not come from coal. ▸ ไส้ดินสอกับเพชรเป็นคาร์บอนเหมือนกัน ลึกลงไปใต้โลก แรงดันกับความร้อนมหาศาลทำให้เกิดเพชร แต่เพชรจริงไม่ได้มาจากถ่านหินนะ
Jump to my light ▸ กระโจนหาแสง
leave a lamp on the road and jump back to its light. ▸ วางโคมไว้บนทาง แล้วกระโจนกลับไปหาแสงของมัน
Real neon glows orange-red when electricity runs through it. Signs in other colours use other gases or coloured glass. ▸ นีออนแท้เรืองแสงสีส้มแดงเมื่อมีไฟฟ้าไหลผ่าน ป้ายสีอื่นใช้แก๊สชนิดอื่นหรือแก้วสี
Leave cubes, kick cubes ▸ วางก้อน เตะก้อน
leave salt cubes as a wall, or send them off with S push. ▸ วางก้อนเกลือเป็นกำแพง หรือกด S ผลักให้มันพุ่งออกไป
Salt crystals grow as little cubes. In water they dissolve: the salt is still there, in bits too small to see. ▸ ผลึกเกลือโตเป็นลูกบาศก์เล็ก ๆ พออยู่ในน้ำก็ละลาย เกลือยังอยู่ครบ แค่เล็กจนมองไม่เห็น

Far Nails ▸ ตะปูสุดทาง
Nails fly 7 steps, not 4.6. N calls them from 12 steps, not 9. ▸ ตะปูพุ่งไกล 7 ก้าว ไม่ใช่ 4.6 และ N เรียกกลับได้จาก 12 ก้าว ไม่ใช่ 9
Magnet for 4 s, not 5 ▸ เป็นแม่เหล็ก 4 วิ ไม่ใช่ 5
A compass needle is a thin magnet made of steel. ▸ เข็มทิศคือแม่เหล็กบาง ๆ ที่ทำจากเหล็กกล้า
Strong Magnet ▸ ตะปูตรึงแน่น
Nails that come back hold a rival for a moment. Magnet for 8 s, not 5. ▸ ตะปูที่บินกลับจะตรึงคู่แข่งไว้ครู่หนึ่ง เป็นแม่เหล็กนาน 8 วิ ไม่ใช่ 5
3 nails, not 5 ▸ ตะปู 3 ตัว ไม่ใช่ 5
Stroke a steel nail with a magnet, many times the same way, and it becomes a magnet too. ▸ เอาแม่เหล็กลูบตะปูเหล็กไปทางเดียวกันหลาย ๆ ครั้ง ตะปูก็จะกลายเป็นแม่เหล็กด้วย
Meteor Slam ▸ อุกกาบาตถล่มลาน
Leap up to 5 steps, you choose where: 440 to every rival round you. ▸ กระโจนไกลได้ 5 ก้าว เลือกจุดลงเอง แรง 440 ใส่คู่แข่งทุกตัวรอบตัว
Nobody is held ▸ ตรึงใครไม่ได้
Some meteorites are almost all iron and nickel. ▸ อุกกาบาตบางก้อนเป็นเหล็กกับนิกเกิลเกือบทั้งก้อน
Grand Magnet ▸ จ้าวแม่เหล็ก
Pulls in all rivals near you and holds them 1.2 s. You take half damage for 3 s. ▸ ดูดคู่แข่งใกล้ ๆ เข้ามาทั้งหมดแล้วตรึงไว้ 1.2 วิ ตัวเองเจ็บแค่ครึ่งเดียวนาน 3 วิ
Hits 200 each, not 300 ▸ แรงตัวละ 200 ไม่ใช่ 300
The closer iron is to a magnet, the stronger the pull. ▸ ยิ่งเหล็กอยู่ใกล้แม่เหล็ก แรงดูดก็ยิ่งแรง
Iron Rain ▸ ห่าฝนเหล็ก
3 iron stones fall on every rival your Nail Fan hits, 45 each. ▸ คู่แข่งทุกตัวที่โดนตะปู จะมีหินเหล็ก 3 ก้อนหล่นใส่ ก้อนละ 45
An iron meteorite as big as a football weighs more than 40 kg. ▸ อุกกาบาตเหล็กขนาดเท่าลูกฟุตบอล หนักเกิน 40 กิโลกรัม
Living Magnet ▸ หัวใจแม่เหล็ก
The closer a rival is, the slower: 20 % at 4 steps, 65 % right beside you. ▸ ยิ่งคู่แข่งเข้าใกล้ก็ยิ่งเดินช้า ห่าง 4 ก้าวช้าลง 20 % ติดตัวช้าลง 65 %
Liquid iron that moves deep inside the Earth makes Earth's magnetic field. ▸ เหล็กเหลวที่ไหลวนอยู่ลึกในใจโลก ทำให้โลกมีสนามแม่เหล็ก
Comet Magnet ▸ แม่เหล็กดาวหาง

Hot Wire ▸ ลวดแดงเดือด
The wire zaps 160, not 110. ▸ สายไฟช็อตแรง 160 ไม่ใช่ 110
Wire for 3.5 s, not 5 ▸ สายไฟอยู่ 3.5 วิ ไม่ใช่ 5
Too much current makes a wire hot. A fuse melts first and stops it. Never touch a real wire. ▸ ไฟฟ้าไหลมากไปทำให้สายไฟร้อน ฟิวส์จะละลายก่อนเพื่อตัดไฟ สายไฟจริงห้ามจับเด็ดขาดนะ
Long Wire ▸ ลวดพาดไกล
Coils up to 7 steps apart, not 5.2. Wire for 7 s, not 5. ▸ วางขดลวดห่างกันได้ 7 ก้าว ไม่ใช่ 5.2 สายไฟอยู่ 7 วิ ไม่ใช่ 5
Zaps 70, not 110 ▸ ช็อตแรง 70 ไม่ใช่ 110
Copper is so soft that it can be pulled into very long, thin wire. ▸ ทองแดงนิ่มจนดึงเป็นเส้นลวดยาวและบางมาก ๆ ได้
Chain Lightning ▸ อสุนีลูกโซ่
Jumps from rival to rival, 4 steps each time: 460, 350, 230. ▸ สายฟ้ากระโดดจากตัวหนึ่งไปอีกตัว ทีละ 4 ก้าว แรง 460, 350, 230
Only 3 rivals, nobody is held, and helpers can catch one ▸ โดนแค่ 3 ตัว ตรึงใครไม่ได้ และเจ้าช้อนน้อยอาจรับแทน
A lightning rod leads lightning safely into the ground. Its thick cable is often copper. ▸ สายล่อฟ้าพาฟ้าผ่าลงดินอย่างปลอดภัย สายเส้นหนาของมันมักทำจากทองแดง
Magnet Brake ▸ เบรกแม่เหล็ก
For 4 s rivals near you walk at half speed and can't use poles. ▸ นาน 4 วิ คู่แข่งใกล้ ๆ เดินเร็วแค่ครึ่งเดียวและใช้เสาไม่ได้
Hits 150, not 250, nobody is held ▸ แรง 150 ไม่ใช่ 250 และตรึงใครไม่ได้
A magnet that moves past copper is slowed down, without touching it. ▸ แม่เหล็กที่เคลื่อนผ่านทองแดงจะช้าลงเอง ทั้งที่ไม่ได้แตะกันเลย
Jumping Spark ▸ ประกายไฟกระโดด
When you make a rival stuck, a spark jumps on, 3 steps each time: up to 3 more rivals, 40 each. Your coils pass it on. ▸ พอตรึงคู่แข่งได้ ประกายไฟจะกระโดดต่อทีละ 3 ก้าว ไปได้อีก 3 ตัว ตัวละ 40 ขดลวดช่วยส่งต่อได้ด้วย
Air stops a small current. But a strong one can jump over the gap: lightning is a giant spark. ▸ อากาศกั้นไฟฟ้าอ่อน ๆ ได้ แต่ไฟฟ้าแรง ๆ กระโดดข้ามได้ ฟ้าแลบก็คือประกายไฟยักษ์นั่นเอง
Walking Coil ▸ ขดลวดตามติด
The Coil Field comes along with you and lasts 6 s, not 3. ▸ สนามขดลวดเดินตามเราไปด้วย และอยู่นาน 6 วิ ไม่ใช่ 3
More turns of wire make a stronger electromagnet. ▸ ยิ่งพันลวดหลายรอบ แม่เหล็กไฟฟ้าก็ยิ่งแรง
Thunder Coil ▸ ขดลวดอสุนีบาต

Fast Wave ▸ คลื่นใจร้อน
A wave grows in 0.9 s, not 1.25, and gives the dash 60 more, not 40. ▸ คลื่นโตทุก 0.9 วิ ไม่ใช่ 1.25 และเพิ่มแรงพุ่งลูกละ 60 ไม่ใช่ 40
Friends you pass run 25 % faster for 3 s, but get no life ▸ เพื่อนที่เราพุ่งผ่านวิ่งเร็วขึ้น 25 % นาน 3 วิ แต่ไม่ได้พลังชีวิต
Waves grow taller when they reach shallow water near the beach. ▸ พอคลื่นเข้าใกล้หาดตรงน้ำตื้น มันจะยกตัวสูงขึ้น
Spring Water ▸ ตาน้ำใส
The dash leaves water for 4 s. Friends in it get 30 life a second. ▸ พุ่งไปทางไหน น้ำจะค้างอยู่ 4 วิ เพื่อนที่ยืนในน้ำได้พลังชีวิตวินาทีละ 30
A wave gives the dash 20, not 40 ▸ คลื่นเพิ่มแรงพุ่งลูกละ 20 ไม่ใช่ 40
Rain sinks into the ground and can come out again as a spring. ▸ น้ำฝนซึมลงดิน แล้วผุดกลับขึ้นมาเป็นน้ำพุได้
High Tide ▸ จันทร์เรียกน้ำ
A wall of water rolls 8 steps, hits 240 and carries rivals along, even into the hole. Friends near you hit 25 % faster for 5 s. ▸ กำแพงน้ำซัดไกล 8 ก้าว แรง 240 พัดคู่แข่งไปด้วย ลงหลุมก็ได้ เพื่อนใกล้ ๆ โจมตีเร็วขึ้น 25 % นาน 5 วิ
Friends get 120 life, not 300 ▸ เพื่อนได้พลังชีวิต 120 ไม่ใช่ 300
The Moon's pull, with some help from the Sun, makes the sea rise and fall. ▸ แรงดึงของดวงจันทร์ มีดวงอาทิตย์ช่วยนิดหน่อย ทำให้น้ำทะเลขึ้นและลง
Water Bubble ▸ หยดน้ำคุ้มกาย
Every friend gets a bubble that takes 350 damage and washes off stuck and slow. ▸ เพื่อนทุกตัวได้หยดน้ำห่อตัว รับแรงแทนได้ 350 และล้างอาการติดกับเดินช้าออก
No damage, 150 life, not 300 ▸ ไม่ทำให้ใครเจ็บ ได้พลังชีวิต 150 ไม่ใช่ 300
Water holds itself together. That is why small drops are round. ▸ น้ำชอบเกาะตัวกันเอง หยดเล็ก ๆ จึงกลม
Storm Wave ▸ คลื่นพายุ
Surf Dash with wave 3: all friends near you run and hit 20 % faster for 3 s. ▸ โต้คลื่นลูกที่ 3 แล้วเพื่อนใกล้ ๆ ทุกตัวจะวิ่งและโจมตีเร็วขึ้น 20 % นาน 3 วิ
Waves from a big storm can travel across a whole ocean. ▸ คลื่นจากพายุลูกใหญ่เดินทางข้ามมหาสมุทรได้ทั้งผืน
Deep Spring ▸ ธารใต้พิภพ
Surf Dash gives your spring drop to the friend you pass or who is closest. He would fall asleep? He keeps 30 % life. New drop after 35 s. ▸ โต้คลื่นแล้วฝากหยดน้ำไว้กับเพื่อนที่ผ่านหรือที่ใกล้สุด ถ้าเพื่อนกำลังจะหลับ จะเหลือพลังชีวิต 30 % แทน หยดใหม่มาใน 35 วิ
Most of the fresh water on Earth that is not ice lies under the ground. ▸ น้ำจืดของโลกที่ไม่ได้เป็นน้ำแข็ง ส่วนใหญ่ซ่อนอยู่ใต้ดิน
Ocean Wave ▸ คลื่นมหาสมุทร

Sharp Diamond ▸ เพชรคมกริบ
As a diamond your next 3 hits do 80 more each, not 1 hit 100 more. The first one breaks a shield. ▸ ตอนเป็นเพชร โจมตี 3 ครั้งถัดไปแรงขึ้นครั้งละ 80 ไม่ใช่ครั้งเดียว 100 ครั้งแรกทุบโล่แตก
Diamond for 2.5 s, not 4 ▸ เป็นเพชร 2.5 วิ ไม่ใช่ 4
Diamond is the hardest stuff found in nature. ▸ เพชรเป็นของที่แข็งที่สุดที่พบในธรรมชาติ
Pencil Slide ▸ รอยดินสอลื่นปรื๊ด
The dash leaves a pencil line for 4 s: friends run 40 % faster on it, rivals slip. ▸ พุ่งแล้วทิ้งรอยดินสอไว้ 4 วิ เพื่อนวิ่งบนรอยเร็วขึ้น 40 % ส่วนคู่แข่งลื่น
No extra hit as a diamond ▸ ตอนเป็นเพชรไม่แรงเพิ่ม
A pencil writes because thin sheets of graphite slide off onto the paper. ▸ ดินสอเขียนได้ เพราะแกรไฟต์แผ่นบาง ๆ เลื่อนหลุดไปติดกระดาษ
Diamond Drill ▸ สว่านเพชร
Aim, then drill up to 8 steps: 320 to every rival on the way, shields break. ▸ เล็ง แล้วเจาะพุ่งไกลได้ 8 ก้าว แรง 320 ใส่ทุกตัวที่ขวาง โล่แตกหมด
Not 300 on everybody round you, and you are diamond only on the way ▸ ไม่ใช่ 300 ใส่ทุกตัวรอบตัว และเป็นเพชรแค่ตอนเจาะ
Drills for hard rock have many small diamonds in the tip. ▸ หัวสว่านเจาะหินแข็งมีเพชรเม็ดเล็ก ๆ ฝังอยู่เต็ม
Diamond Press ▸ เพชรประกบ
You point at one rival: two diamonds hold him 1.5 s, and he takes 30 % more damage. Then they crack: 120 to rivals within 2.5 steps of him. ▸ ชี้คู่แข่งหนึ่งตัว เพชรสองเม็ดจะหนีบไว้ 1.5 วิ และตัวนั้นเจ็บขึ้น 30 % จากนั้นเพชรแตก แรง 120 ใส่คู่แข่งรอบ ๆ 2.5 ก้าว
Hits 250, and only one rival ▸ แรง 250 และโดนแค่ตัวเดียว
Scientists squeeze tiny things between two diamonds, as hard as deep inside the Earth. ▸ นักวิทยาศาสตร์บีบของจิ๋ว ๆ ไว้ระหว่างเพชรสองเม็ด แรงเท่ากับลึกลงไปในใจโลก
Diamond Splinters ▸ สะเก็ดเพชร
When you turn into diamond, splinters fly out: 80 to all rivals within 2.5 steps. ▸ พอกลายเป็นเพชร สะเก็ดจะกระเด็นออกรอบตัว แรง 80 ใส่คู่แข่งในระยะ 2.5 ก้าว
Saws that cut stone have tiny diamond grains on the edge. ▸ เลื่อยตัดหินมีเม็ดเพชรจิ๋วติดอยู่ตามขอบ
Honeycomb Net ▸ ข่ายรังผึ้ง
Rivals you hit with your dash stick in a honeycomb for 0.7 s. ▸ คู่แข่งที่โดนเราพุ่งใส่จะติดอยู่ในรังผึ้ง 0.7 วิ
One layer of graphite is a honeycomb, just one atom thick. For its size it is much stronger than steel. ▸ แกรไฟต์ชั้นเดียวเรียงกันเหมือนรังผึ้ง หนาแค่อะตอมเดียว แต่ถ้าเทียบขนาดกัน แข็งแรงกว่าเหล็กกล้ามาก
Diamond Fist ▸ หมัดวัชระ

There and Back ▸ วาบไปวาบกลับ
Jump to your lamp. Press again within 3 s and you are back where you came from. ▸ กระโจนไปที่โคม กดอีกครั้งภายใน 3 วิ จะกลับมาที่เดิม
Each flash 110, not 140, rest 9 s, not 7 ▸ แสงวาบแรง 110 ไม่ใช่ 140 และพัก 9 วิ ไม่ใช่ 7
Light is so fast, it could go round the Earth 7 times in one second. ▸ แสงเร็วมาก หนึ่งวินาทีวิ่งรอบโลกได้ราว 7 รอบ
Night Light ▸ โคมเฝ้ายาม
The lamp stands 20 s. A rival within 1.5 steps sets it off: 140 and stuck for 0.5 s. Then it is gone. ▸ โคมตั้งอยู่ 20 วิ คู่แข่งเข้าใกล้ 1.5 ก้าวเมื่อไหร่ โคมจะวาบ แรง 140 และตรึง 0.5 วิ แล้วโคมก็หายไป
The jump flash does 60, not 140 ▸ แสงวาบตอนกระโจนแรง 60 ไม่ใช่ 140
In a neon lamp the gas itself glows. Its atoms take in energy and give it out again as light. ▸ ในหลอดนีออน ตัวแก๊สเองที่เรืองแสง อะตอมรับพลังงานเข้าไป แล้วปล่อยออกมาเป็นแสง
Red Laser ▸ ลำแสงสีชาด
Aim one thin beam, 10 steps long: 480 to the first rival, 300 to all others on it. ▸ เล็งลำแสงบาง ๆ ยาว 10 ก้าว ตัวแรกโดน 480 ตัวอื่นในแนวเดียวกันโดน 300
You can miss ▸ อาจยิงพลาดได้
Helium and neon together can make a red laser. Never look into a real laser. ▸ ฮีเลียมกับนีออนรวมกันทำเลเซอร์สีแดงได้ ห้ามมองเข้าไปในเลเซอร์จริงเด็ดขาดนะ
Lights Out ▸ ราตรีดับแสง
For 4 s rivals near you reach only 2 steps, and a rival tower there stops shooting. Each of your lamps flashes for 250. ▸ นาน 4 วิ คู่แข่งใกล้ ๆ โจมตีได้แค่ 2 ก้าว ป้อมคู่แข่งแถวนั้นหยุดยิง และโคมของเราวาบดวงละ 250
Hits 200 each, not 620 on one ▸ แรงตัวละ 200 ไม่ใช่ 620 ใส่ตัวเดียว
No electricity, no glow: switch a neon sign off and it goes dark. ▸ ไม่มีไฟฟ้าก็ไม่มีแสง พอปิดสวิตช์ ป้ายนีออนก็มืด
Long Light ▸ แสงทะลุแถว
Every third normal hit is one long light, 7 steps: it hits everybody in its line, 30 % harder. Line them up! ▸ โจมตีธรรมดาทุกครั้งที่ 3 เป็นลำแสงยาว 7 ก้าว โดนทุกตัวในแนว แรงขึ้น 30 % รอให้เข้าแถวก่อนนะ!
Light needs about 1.3 seconds from the Moon to us. ▸ แสงเดินทางจากดวงจันทร์มาถึงเราใช้เวลาราว 1.3 วินาที
Light Street ▸ ถนนแสงสี
3 lamps at once. Walking between two of them hurts 220. Tap = next lamp, drag towards a lamp = jump. ▸ วางโคมได้ 3 ดวง คู่แข่งเดินผ่านระหว่างสองดวงเจ็บ 220 แตะ = วางดวงต่อไป ลากไปทางโคม = กระโจน
The first big neon lamps were shown in Paris in 1910. ▸ หลอดนีออนขนาดใหญ่รุ่นแรกเปิดตัวที่กรุงปารีสเมื่อ ค.ศ. 1910
City of Light ▸ นครเรืองแสง

Cube Breaker ▸ เกลือแตกกระจาย
A kicked cube that hits something breaks into 4 small cubes. They fly on, 60 each. ▸ ก้อนที่เตะไปชนอะไรเข้า จะแตกเป็น 4 ก้อนเล็กพุ่งต่อ ก้อนละ 60
Cubes stand 5 s, not 7 ▸ ก้อนเกลือตั้งอยู่ 5 วิ ไม่ใช่ 7
Break a salt crystal and you get smaller blocks with straight sides. ▸ ทุบผลึกเกลือ จะได้ก้อนเล็กลงที่ขอบยังตรงเหมือนเดิม
Salt Wall ▸ กำแพงเกลือ
5 cubes, not 3. They stand 10 s, not 7. ▸ วางได้ 5 ก้อน ไม่ใช่ 3 ตั้งอยู่ 10 วิ ไม่ใช่ 7
A kick hits 50, not 120, no crash hit ▸ เตะโดนแรง 50 ไม่ใช่ 120 และไม่มีแรงตอนชน
When a sea dries up, its salt stays behind. Under the Mediterranean it is more than 2 km thick in places. ▸ พอทะเลแห้ง เกลือจะเหลืออยู่ ใต้ทะเลเมดิเตอร์เรเนียนบางแห่ง ชั้นเกลือหนากว่า 2 กิโลเมตร
Giant Cube ▸ เกลือก้อนยักษ์
Drop one huge cube up to 5 steps away: 260. Then kick it with S: it rolls and hits 260 again. ▸ ทิ้งก้อนยักษ์ลงมาไกลได้ 5 ก้าว แรง 260 แล้วกด S เตะให้กลิ้งไปโดนอีก 260
Not 250 on everybody round you, one cube, not 3 ▸ ไม่ใช่ 250 ใส่ทุกตัวรอบตัว และได้ก้อนเดียว ไม่ใช่ 3
The slower salt water dries, the bigger the crystals grow. ▸ ยิ่งน้ำเกลือแห้งช้า ผลึกก็ยิ่งโต
Salty Sea ▸ ทะเลลอยตัว
A salt lake for 5 s. Friends in it float: nobody can push, pull or stick them. ▸ ทะเลสาบเกลือนาน 5 วิ เพื่อนที่อยู่ในนั้นจะลอยตัว ใครก็ผลัก ดูด หรือตรึงไม่ได้
Hits 100, not 250, and leaves no cubes ▸ แรง 100 ไม่ใช่ 250 และไม่ทิ้งก้อนเกลือไว้
The Dead Sea is so salty that people float on it. ▸ ทะเลเดดซีเค็มจัดจนคนลอยตัวได้สบาย
Crystal Crown ▸ มงกุฎผลึก
Every 100 damage you take grows a crystal on your crown, up to 6. S push sets them free all round you: 15 each, a full crown 140. ▸ ทุกครั้งที่เจ็บครบ 100 จะมีผลึกงอกบนมงกุฎ มากสุด 6 กด S ผลักให้กระจายรอบตัว เม็ดละ 15 ครบมงกุฎแรง 140
Salt crystals are cubes because their tiny parts sit in a square pattern. ▸ ผลึกเกลือเป็นลูกบาศก์ เพราะส่วนเล็ก ๆ ข้างในเรียงกันเป็นตารางสี่เหลี่ยม
Salt Castle ▸ ปราสาทเกลือ
Friends within 3 steps of one of your cubes take 30 % less damage. ▸ เพื่อนที่อยู่ห่างก้อนเกลือไม่เกิน 3 ก้าว เจ็บน้อยลง 30 %
Deep under the ground, salt slowly pushes up through the rock in giant domes. ▸ ลึกลงไปใต้ดิน เกลือค่อย ๆ ดันตัวขึ้นมาผ่านหิน เป็นโดมยักษ์
Crystal Rain ▸ พิรุณผลึก

Rust ▸ สนิม
Iron, water and air slowly make rust, which is weak and flaky. ▸ เหล็ก น้ำ และอากาศ ค่อย ๆ ทำให้เกิดสนิม ซึ่งเปราะและร่วนเป็นแผ่น
Steel ▸ เหล็กกล้า
A little carbon in hot iron makes steel, much stronger than iron. ▸ ผสมคาร์บอนนิดหน่อยในเหล็กร้อน ๆ จะได้เหล็กกล้าที่แข็งแรงกว่าเหล็กมาก
Battery ▸ แบตเตอรี่
Two different metals with salty water between them make a battery. ▸ โลหะสองชนิดที่ต่างกัน มีน้ำเกลือคั่นกลาง ก็กลายเป็นแบตเตอรี่
Green Coat ▸ เสื้อคลุมเขียว
Salty, wet air turns copper green. That is why old statues are green. ▸ อากาศชื้น ๆ เค็ม ๆ ทำให้ทองแดงกลายเป็นสีเขียว รูปปั้นเก่า ๆ จึงเขียว
Salt Water ▸ น้ำเกลือ
Salt water lets electric current through much better than clean water. ▸ น้ำเกลือนำไฟฟ้าได้ดีกว่าน้ำสะอาดมาก
Clean Water ▸ น้ำใสแจ๋ว
Charcoal cleans water. Filters use it. ▸ ถ่านช่วยกรองน้ำให้สะอาด เครื่องกรองน้ำก็ใช้

Attack ▸ โจมตี
Ultimate ▸ ไม้ตาย
{0} of 3 ▸ {0} ใน 3
Pull! ▸ ดึง!
Hop! ▸ เด้ง!
Swing ▸ เหวี่ยง
Sling ▸ ดีดตัว
S push ▸ S ผลัก
N pull ▸ N ดูด
Dust ▸ ผงเหล็ก
Nails ▸ ตะปู
Coil ▸ ขดลวด
Field ▸ สนาม
Splash ▸ สาดน้ำ
Surf ▸ โต้คลื่น
Coal ▸ ถ่าน
Dash ▸ พุ่ง
Flash ▸ วาบ
Ring ▸ วงแสง
Salt ▸ โปรยเกลือ
Cubes ▸ ก้อนเกลือ
Wire! ▸ ต่อไฟ!
Back! ▸ กลับ!
Jump! ▸ กระโจน!
Ready to morph! ▸ พร้อมแปลงร่าง!
Level {0}: choose your form ▸ เลเวล {0}: เลือกร่างใหม่
Level {0}: choose a new skill ▸ เลเวล {0}: เลือกวิชาใหม่
Level {0}: Titan! Choose your ultimate ▸ เลเวล {0}: ร่างไททัน! เลือกไม้ตาย

A Spark falls! ▸ ประกายดาวตก!
Spark: run! {0} ▸ วิ่งไปคว้า! {0}
Pull the Spark! {0} ▸ ดึงประกายดาว! {0}
Get Magnet Power! ▸ ไปเอาพลังแม่เหล็ก!
Magnet Power in {0} ▸ พลังแม่เหล็กมาใน {0}
Bridge joined {0} ▸ สะพานเชื่อม {0}
Spark in {0} ▸ ประกายดาวมาใน {0}
The last Spark is gone ▸ ประกายดาวหมดแล้ว
shield ▸ มีโล่
core guard {0} ▸ แกนยังถูกคุ้มกัน {0}
core guard ▸ แกนยังถูกคุ้มกัน
stuck ▸ ติดหนึบ
strong {0} ▸ แรงขึ้น {0}
Strong: {0} s ▸ แรงขึ้น: {0} วิ
Your spark flies home: {0} ▸ ประกายกำลังบินกลับบ้าน: {0}
Drag to look around ▸ ลากนิ้วเพื่อมองรอบ ๆ

{0}! ▸ {0}!
Level {0} ▸ เลเวล {0}
One more swing! ▸ เหวี่ยงอีกที!
One more slingshot! ▸ ดีดตัวอีกที!
Sling rush! ▸ ดีดจนติดลม!
Swing shield! +{0} ▸ โล่แรงเหวี่ยง! +{0}
Full circle! +1 charge ▸ ครบวง! +1 ประจุ
Excited! ▸ ฮึกเหิม!
Full! +{0} shield ▸ อิ่มแปล้! โล่ +{0}
Bouncy! Tap S again ▸ เด้งดึ๋ง! กด S อีกที
Bouncy! ▸ เด้งดึ๋ง!
Warm! Only {0} seconds ▸ อุ่นใจ! แค่ {0} วินาที
Magnet Power comes there! ▸ พลังแม่เหล็กจะโผล่ตรงนั้น!
I see something! ▸ เห็นอะไรบางอย่าง!
Together! ▸ ใจเดียวกัน!
Here again! ▸ กลับมาแล้ว!
{0} + {1} crack! ▸ {0} + {1} ร้าวเลย!
Crack! ▸ แกร๊ก ร้าวแล้ว!
Needs helpers! ▸ ต้องมีเจ้าช้อนน้อยช่วย!
ULTIMATE ready! ▸ ไม้ตายพร้อม!
+1 charge ▸ +1 ประจุ
+1 each ▸ ได้ตัวละ +1
+1 charge for all ▸ ทุกตัวได้ +1 ประจุ
Too magnetic for poles! ▸ แรงแม่เหล็กเยอะไป ใช้เสาไม่ได้!
Too smelly! ▸ เหม็นเกินไป!
Splonk! ▸ จ๋อม!
Oops! ▸ อุ๊ย!
Magnet Power! ▸ พลังแม่เหล็ก!
Critical! ▸ เข้าเป้าเต็ม ๆ!
Pushed away! ▸ ผลักกระเด็น!
Jumping spark! ▸ ประกายกระโดด!
{0} in one light! ▸ แสงเดียวโดน {0} ตัว!
Crystal crown! ▸ มงกุฎผลึก!
Spring drop! ▸ หยดน้ำคุ้มใจ!
Diamond splinters! ▸ สะเก็ดเพชร!
Honeycomb! ▸ ติดรังผึ้ง!
Storm wave! ▸ คลื่นพายุ!
Flash! ▸ วาบ!
Deep spring: still awake! ▸ ธารใต้พิภพ: ยังไม่หลับ!
Strong nails! ▸ ตะปูพลังแรง!
Nails, come back! ▸ ตะปูจ๋า กลับมา!
You are a magnet! ▸ กลายเป็นแม่เหล็กแล้ว!
Tower power! {0} ▸ พลังป้อม! {0}
Live wire! ▸ ไฟแล่นแล้ว!
Hot wire! ▸ ลวดแดงเดือด!
Long wire! ▸ ลวดพาดไกล!
Too far for a wire ▸ ไกลไป ต่อไฟไม่ถึง
Big wave! ▸ คลื่นลูกใหญ่!
Over the hole! ▸ ข้ามหลุมแล้ว!
Splash! ▸ ซ่า!
Big splash! ▸ ซ่าลูกใหญ่!
Giant wave! ▸ คลื่นยักษ์!
Diamond! ▸ กลายเป็นเพชร!
Shield broken! ▸ โล่แตก!
Lamp on! ▸ โคมติดแล้ว!
Home! ▸ ถึงบ้าน!
At my lamp! ▸ ถึงโคมแล้ว!
{0} cubes slide! ▸ {0} ก้อนพุ่งเลย!
Off it goes! ▸ ไปเลย!
Dissolved! ▸ ละลายแล้ว!
Squeezed! ▸ โดนหนีบ!
Slipped! ▸ ลื่นปรื๊ด!
No road there ▸ ตรงนั้นไม่มีทาง
Hold on! ▸ อยู่ตรงนี้ก่อน!
Bodyguard ▸ มีเราอยู่!
Got you! ▸ จับได้แล้ว!
Kind hits ▸ แบ่งพลังให้!
Far hit ▸ แม่นจากไกล!
Magnetic surge! ▸ แม่เหล็กปะทุ!
Ring throw ▸ เหวี่ยงห่วงเหล็ก
Horn rush ▸ เขาเหล็กพุ่งชน
Jump kick ▸ ลูกเตะลอยฟ้า
Ground shock ▸ ธรณีสะท้าน
Drop throw ▸ ขว้างหยาดน้ำ
Belly splash ▸ พุงตูมน้ำกระจาย
Flying plates ▸ แผ่นถ่านเหินเวหา
Hot tail ▸ หางร้อนแดง
Flying lights ▸ ดวงไฟร่อน
Light burst ▸ แสงแตกกระจาย
Salt sneeze ▸ ฮัดชิ้ว จามเกลือ
Salt shake ▸ สะบัดเกลือฟุ้ง

Magnet Power is here! ▸ พลังแม่เหล็กมาแล้ว!
The rivals broke your shield! ▸ คู่แข่งทำลายโล่ของเรา!
Shield broken, hit it now! ▸ โล่แตกแล้ว ลุยเลย!
Shield up! Get Magnet Power. ▸ ป้อมกางโล่! ไปเอาพลังแม่เหล็กมา
Your tower raised its shield. ▸ ป้อมของเรากางโล่แล้ว
Rival {0} sleeps! ▸ {0}ฝั่งคู่แข่งหลับแล้ว!
Your spark flies home ▸ ประกายกำลังบินกลับบ้าน
{0} sleeps. Back soon. ▸ {0}หลับไปแล้ว เดี๋ยวก็กลับมา
Magnet Power fell down. Grab it! ▸ พลังแม่เหล็กหล่น รีบเก็บเร็ว!
One red tower down, one to go! ▸ ป้อมแดงล้มไปหนึ่ง เหลืออีกหนึ่ง!
You lost a tower, guard the other! ▸ เสียไปหนึ่งป้อม เฝ้าอีกป้อมไว้!
No current: their gate lets go! ▸ ไฟฟ้าดับ ประตูคู่แข่งเปิดแล้ว!
Both towers fell, your gate is open! ▸ ป้อมล้มทั้งคู่ ประตูของเราเปิดแล้ว!
The rivals got the Spark ▸ คู่แข่งได้ประกายดาวไป
You grabbed it on the bridge! ▸ คว้าได้กลางสะพานเลย!
You pulled it out! ▸ ดึงขึ้นมาได้แล้ว!
Your team got the Spark! ▸ ทีมเราได้ประกายดาว!
Rival {0}! ▸ คู่แข่งใช้{0}!
The coils get hot: towers crack faster! ▸ ขดลวดเริ่มร้อน ป้อมร้าวง่ายขึ้น!
Coils too hot, all shields are out! ▸ ขดลวดร้อนจัด โล่ดับหมดแล้ว!
A rival has Magnet Power! ▸ คู่แข่งได้พลังแม่เหล็ก!
Magnet Power! N and S are stronger. ▸ ได้พลังแม่เหล็ก! N กับ S แรงขึ้นแล้ว
Your friend has Magnet Power! ▸ เพื่อนได้พลังแม่เหล็ก!
A rival picked up Magnet Power! ▸ คู่แข่งเก็บพลังแม่เหล็กไป!
You picked it up! N and S are stronger. ▸ เก็บได้แล้ว! N กับ S แรงขึ้น
Your friend picked it up! ▸ เพื่อนเก็บได้แล้ว!
Their core overloads: hold on! ▸ แกนคู่แข่งระเบิดพลัง ตั้งรับไว้!
Core overload! Your team is stronger for 20 s ▸ แกนระเบิดพลัง! ทีมเราแรงขึ้น 20 วิ
Their shield is gone and the gate is open. They are stronger for 20 seconds, be careful! ▸ โล่ของเขาหายไปและประตูเปิดแล้ว แต่เขาจะแรงขึ้น 20 วินาที ระวังนะ!
The blast pushes the rivals away. Now fight back! ▸ แรงระเบิดผลักคู่แข่งออกไปแล้ว ได้เวลาสู้กลับ!
You win! ▸ ชนะแล้ว!
The rivals win ▸ คู่แข่งชนะ
A draw! ▸ เสมอกัน!

Ready to morph! Go to your start place or one of your towers when it is safe. ▸ พร้อมแปลงร่าง! ตอนปลอดภัยให้กลับไปที่จุดเริ่มหรือป้อมของเรา
Level up! More life and harder hits, for this match. ▸ เลเวลอัป! พลังชีวิตเพิ่ม โจมตีแรงขึ้น ตลอดรอบนี้
Two swings in a row make a shield! ▸ เหวี่ยงติดกันสองครั้ง ได้โล่!
Three slingshots in a row make you faster! ▸ ดีดตัวติดกันสามครั้ง วิ่งเร็วขึ้น!
Titan! Your ultimate is ready, and you get one charge every {0} seconds. ▸ ร่างไททัน! ไม้ตายพร้อมแล้ว และได้หนึ่งประจุทุก {0} วินาที
Magnet Power comes soon. Look for the bright circle! ▸ พลังแม่เหล็กใกล้มาแล้ว มองหาวงแสงนะ!
Three charges make an ultimate. Sparks bring them! ▸ ครบสามประจุใช้ไม้ตายได้ ไปเก็บประกายดาวกัน!
Tap Pull, again and again! ▸ กดดึงรัว ๆ เลย!
The bridge joins soon. Get ready to run! ▸ สะพานใกล้เชื่อมแล้ว เตรียมวิ่ง!
You carry Magnet Power. One hit breaks a shield! ▸ มีพลังแม่เหล็กอยู่กับตัว โจมตีทีเดียวโล่แตก!
Magnet Power lies on the road. Who is there first? ▸ พลังแม่เหล็กตกอยู่บนทาง ใครจะไปถึงก่อน?
The tower has a shield. Fetch Magnet Power! ▸ ป้อมมีโล่ ไปเอาพลังแม่เหล็กมาก่อน!
This pole shows {0}. {1} swings you round it. Hold {0}, pull back, let go: slingshot! ▸ เสานี้เป็นขั้ว {0} กด {1} จะเหวี่ยงรอบเสา กด {0} ค้าง ดึงถอยหลังแล้วปล่อย ดีดตัวได้เลย!
This tower shows {0}. Ring {1}, it cracks the tower! ▸ ป้อมนี้เป็นขั้ว {0} กดกริ่ง {1} ป้อมจะร้าว!
Their gate is open. Make the core dark! ▸ ประตูเขาเปิดแล้ว ไปดับแกนเลย!
Follow the gold arrow to your helpers. ▸ ตามลูกศรทองไปหาเจ้าช้อนน้อยกัน
Hold Attack: 1, 2, 3! ▸ กดโจมตีค้างไว้ 1, 2, 3!
Stay with your helpers. The towers hit them first. ▸ เดินไปกับเจ้าช้อนน้อยนะ ป้อมจะยิงพวกเขาก่อน
Nails lie on the road. Ring N: they fly back and hit again! ▸ ตะปูอยู่บนทางแล้ว กดกริ่ง N ให้บินกลับมาโดนอีกรอบ!
Your trick: ring Nails and leave them on the road. ▸ ท่าเด็ดของเรา: กดกริ่งตะปู แล้วทิ้งไว้บนทาง
Now ring Wire: a second coil makes a live wire! ▸ กดกริ่งต่อไฟเลย ขดที่สองจะทำให้ไฟแล่น!
Your trick: ring Field and drop the first coil. ▸ ท่าเด็ดของเรา: กดกริ่งสนาม วางขดลวดขดแรก
Your trick: drag Dash into a wall. You turn into diamond at the gold ring! ▸ ท่าเด็ดของเรา: ลากปุ่มพุ่งเข้าหากำแพง ตรงวงทองจะกลายเป็นเพชร!
Your lamp is on. Ring Jump and you are there! ▸ โคมติดแล้ว กดกริ่งกระโจน แล้วไปโผล่ตรงนั้นเลย!
Your trick: ring Ring, it leaves a lamp on the road. ▸ ท่าเด็ดของเรา: กดกริ่งวงแสง จะมีโคมทิ้งไว้บนทาง
Cubes in front of you! Ring S and they slide. ▸ มีก้อนเกลืออยู่ข้างหน้า! กดกริ่ง S ให้พุ่งไปเลย
Your trick: ring Cubes and leave salt on the road. ▸ ท่าเด็ดของเรา: กดกริ่งก้อนเกลือ วางเกลือไว้บนทาง
Big wave! Drag Surf over a corner of the hole. ▸ คลื่นลูกใหญ่แล้ว! ลากโต้คลื่นข้ามมุมหลุมเลย
Your trick: keep walking, your wave grows. ▸ ท่าเด็ดของเรา: เดินไปเรื่อย ๆ คลื่นจะโตขึ้น

Their core went dark ▸ แกนของคู่แข่งดับแล้ว
Your core went dark ▸ แกนของเราดับแล้ว
Time is up ▸ หมดเวลา
Level {0}. You used your trick {1} time, and the magnetic surge came up {2} time. ▸ เลเวล {0} ใช้ท่าเด็ด {1} ครั้ง แม่เหล็กปะทุ {2} ครั้ง
Level {0}. You used your trick {1} times, and the magnetic surge came up {2} time. ▸ เลเวล {0} ใช้ท่าเด็ด {1} ครั้ง แม่เหล็กปะทุ {2} ครั้ง
Level {0}. You used your trick {1} time, and the magnetic surge came up {2} times. ▸ เลเวล {0} ใช้ท่าเด็ด {1} ครั้ง แม่เหล็กปะทุ {2} ครั้ง
Level {0}. You used your trick {1} times, and the magnetic surge came up {2} times. ▸ เลเวล {0} ใช้ท่าเด็ด {1} ครั้ง แม่เหล็กปะทุ {2} ครั้ง
True ▸ เรื่องจริง
You ▸ เรา
Rivals ▸ คู่แข่ง
Knock-outs ▸ ทำให้หลับ
Sparks ▸ ประกายดาว
Shields broken ▸ ทำลายโล่
Strength left ▸ พลังที่เหลือ
We did it together! ▸ เราทำได้ด้วยกัน!
A good day in the crater ▸ วันดี ๆ ที่หลุมช้อนเหิน
`;
const MAP = new Map(), HOLE = [], seen = new Map(), missing = new Set(); let on = false;
for(const l of TH.split('\n')){ const i = l.indexOf(' ▸ '); if(i < 1) continue; const a = l.slice(0, i), b = l.slice(i + 3).replace(/แม่เหล็ก/g, 'แม่\u2060เหล็ก');   /* one word: no line break inside */ if(!/\{\d\}/.test(a)){ MAP.set(a, b); continue; } const N = []; HOLE.push({a, b, n: a.replace(/\{\d\}/g, '').length, N, r: new RegExp('^' + a.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\d)\}/g, (_, d) => { const k = N.indexOf(d); if(k >= 0) return '\\' + (k + 1); N.push(d); return '(.+?)'; }) + '$')}); }
HOLE.sort((p, q) => q.n - p.n);   /* the line with the most words of its own goes first, "{0}!" last */
const th = s => { const v = MAP.get(s); if(v != null) return v; if(!/[A-Za-z]{2}/.test(s)) return s; for(const h of HOLE){ const m = h.r.exec(s); if(!m) continue; const P = {}; let ok = 1; h.N.forEach((d, i) => { const q = th(m[i + 1]); if(q == null) ok = 0; P[d] = q; }); if(ok) return h.b.replace(/\{(\d)\}/g, (_, d) => P[d]); } return null; };
const t = s => { if(!on) return s; s = String(s); let v = seen.get(s); if(v == null){ v = th(s); if(v == null){ missing.add(s); v = s; } if(seen.size > 900) seen.clear(); seen.set(s, v); } return v; };
return {t, th, missing, map: MAP, holes: HOLE, get on(){ return on; }, set(v){ on = !!v; try { if(on && document.fonts) document.fonts.load('700 16px SPThai', 'กขคฟ้'); } catch(e){} }, first: () => { try { return /^th/i.test(navigator.language || ''); } catch(e){ return false; } }};
})();
