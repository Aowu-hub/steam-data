/* WisWorld — STEAM Playground data (steam-source remote/WisWorld.html) */

/* 🌍 WisWorld — plain JS (node tests load it too). Outlines live in WisWorldShapes.html (window.WisWorldShapes); the old 40 WisTerri ones are kept as they were. */
window.WisWorld = (function(){
  const META = {"continents": [{"k": "asia", "icon": "🌏", "en": "Asia", "th": "เอเชีย", "color": "#E5484D", "stop": "Lantern Market", "stopTh": "ตลาดโคมไฟ", "subs": [{"k": "se", "en": "Southeast Asia", "th": "เอเชียตะวันออกเฉียงใต้"}, {"k": "east", "en": "East Asia", "th": "เอเชียตะวันออก"}, {"k": "south", "en": "South Asia", "th": "เอเชียใต้"}, {"k": "central", "en": "Central Asia", "th": "เอเชียกลาง"}, {"k": "west", "en": "West Asia", "th": "เอเชียตะวันตก"}]}, {"k": "europe", "icon": "🌍", "en": "Europe", "th": "ยุโรป", "color": "#2F8CFF", "stop": "Castle Railway", "stopTh": "รถไฟปราสาท", "subs": [{"k": "north", "en": "Northern Europe", "th": "ยุโรปเหนือ"}, {"k": "west", "en": "Western Europe", "th": "ยุโรปตะวันตก"}, {"k": "central", "en": "Central Europe", "th": "ยุโรปกลาง"}, {"k": "south", "en": "Southern Europe", "th": "ยุโรปใต้"}, {"k": "east", "en": "Eastern Europe + Balkans", "th": "ยุโรปตะวันออกและคาบสมุทรบอลข่าน"}]}, {"k": "africa", "icon": "🌍", "en": "Africa", "th": "แอฟริกา", "color": "#E8A23A", "stop": "Savanna Drum Road", "stopTh": "ถนนกลองสะวันนา", "subs": [{"k": "north", "en": "North Africa", "th": "แอฟริกาเหนือ"}, {"k": "west", "en": "West Africa", "th": "แอฟริกาตะวันตก"}, {"k": "middle", "en": "Central Africa", "th": "แอฟริกากลาง"}, {"k": "east", "en": "East Africa", "th": "แอฟริกาตะวันออก"}, {"k": "south", "en": "Southern Africa", "th": "แอฟริกาใต้ตอนล่าง"}]}, {"k": "namerica", "icon": "🌎", "en": "North America", "th": "อเมริกาเหนือ", "color": "#7B4DFF", "stop": "Canyon Highway", "stopTh": "ทางหลวงหุบผา", "subs": [{"k": "north", "en": "North America", "th": "อเมริกาเหนือตอนบน"}, {"k": "central", "en": "Central America", "th": "อเมริกากลาง"}, {"k": "carib", "en": "Caribbean", "th": "แคริบเบียน"}]}, {"k": "samerica", "icon": "🌎", "en": "South America", "th": "อเมริกาใต้", "color": "#22A867", "stop": "Rainforest River", "stopTh": "แม่น้ำป่าฝน", "subs": [{"k": "all", "en": "South America", "th": "อเมริกาใต้"}]}, {"k": "oceania", "icon": "🌏", "en": "Oceania", "th": "โอเชียเนีย", "color": "#14A3B8", "stop": "Island Hop", "stopTh": "กระโดดเกาะ", "subs": [{"k": "anz", "en": "Australia + New Zealand", "th": "ออสเตรเลียและนิวซีแลนด์"}, {"k": "mel", "en": "Melanesia", "th": "เมลานีเซีย"}, {"k": "mic", "en": "Micronesia", "th": "ไมโครนีเซีย"}, {"k": "pol", "en": "Polynesia", "th": "พอลินีเซีย"}]}], "basic": {"asia": ["TH", "LA", "MM", "KH", "MY", "VN", "SG", "JP", "CN", "KR"]}, "src": {"names": "mledoze/countries (github.com/mledoze/countries) · Thai: Unicode CLDR th + i18n-iso-countries 7.14 (cross-check)", "capital": "mledoze/countries + countries-list 3.4.1 (cross-check) · Thai capitals ⏳ Aowu review", "area": "mledoze/countries (km²)", "people": "World Bank SP.POP.TOTL (github.com/datasets/population), newest year", "neighbours": "mledoze/countries borders (land borders only)", "outlines": "Natural Earth 1:50m admin-0 (public domain) · 40 old WisTerri outlines kept"}};
  const LEARN = {"TH":{"landmark":["Wat Arun","วัดอรุณราชวราราม"],"food":["Pad Thai","ผัดไทย"],"animal":["Asian elephant","ช้างไทย"],"hello":["Sawasdee","สวัสดี","Thai"],"flag":["Red for the nation, white for religion, blue for the King.","แดงคือชาติ ขาวคือศาสนา น้ำเงินคือพระมหากษัตริย์"],"fact":["Thailand is the only country in Southeast Asia that was never ruled by a European country.","ไทยเป็นประเทศเดียวในเอเชียตะวันออกเฉียงใต้ที่ไม่เคยเป็นอาณานิคมของชาติยุโรป"],"post":["Sawasdee! Here people wai with their hands together to say hello.","สวัสดี! ที่นี่เราไหว้ทักทายกันด้วยการพนมมือ"],"src":["https://en.wikipedia.org/wiki/Thailand","https://www.britannica.com/place/Thailand"]},"LA":{"landmark":["Pha That Luang","พระธาตุหลวง"],"food":["Sticky rice","ข้าวเหนียว"],"animal":["Asian elephant","ช้าง"],"hello":["Sabaidee","สบายดี","Lao"],"flag":["The white circle is the full moon over the Mekong River.","วงกลมสีขาวคือพระจันทร์เต็มดวงเหนือแม่น้ำโขง"],"fact":["Laos is the only country in Southeast Asia with no sea coast.","ลาวเป็นประเทศเดียวในเอเชียตะวันออกเฉียงใต้ที่ไม่มีทางออกทะเล"],"post":["Sabaidee! Here people eat sticky rice by hand from little bamboo baskets.","สบายดี! ที่นี่คนกินข้าวเหนียวด้วยมือจากกระติบไม้ไผ่"],"src":["https://en.wikipedia.org/wiki/Laos","https://www.britannica.com/place/Laos"]},"MM":{"landmark":["Shwedagon Pagoda","พระมหาเจดีย์ชเวดากอง"],"food":["Mohinga (fish noodle soup)","โมฮิงกา (ขนมจีนน้ำยาปลา)"],"animal":["Burmese python","งูหลามพม่า"],"hello":["Mingalaba","มิงกะลาบา","Burmese"],"flag":["The big white star stands for the country staying together as one.","ดาวสีขาวดวงใหญ่หมายถึงความเป็นหนึ่งเดียวของประเทศ"],"fact":["The Shwedagon Pagoda is covered in real gold, with thousands of diamonds at its top.","เจดีย์ชเวดากองหุ้มด้วยทองคำจริง และมีเพชรหลายพันเม็ดอยู่บนยอด"],"post":["Mingalaba! Here people paint thanaka paste on their cheeks to keep cool.","มิงกะลาบา! ที่นี่คนทาแป้งทานาคาบนแก้มให้เย็นสบาย"],"src":["https://en.wikipedia.org/wiki/Myanmar","https://www.britannica.com/place/Shwedagon-Pagoda"]},"KH":{"landmark":["Angkor Wat","นครวัด"],"food":["Fish amok","อาม็อกปลา (ห่อหมกเขมร)"],"animal":["Irrawaddy dolphin","โลมาอิรวดี"],"hello":["Suosdei","ซัวสเดย","Khmer"],"flag":["A famous temple, Angkor Wat, sits right in the middle of the flag.","ตรงกลางธงมีรูปนครวัด ปราสาทที่มีชื่อเสียงที่สุดของกัมพูชา"],"fact":["Angkor Wat is the biggest religious building in the world.","นครวัดเป็นศาสนสถานที่ใหญ่ที่สุดในโลก"],"post":["Suosdei! Here you can watch the sun rise behind the towers of Angkor Wat.","ซัวสเดย! ที่นี่ดูพระอาทิตย์ขึ้นหลังยอดปราสาทนครวัดได้"],"src":["https://en.wikipedia.org/wiki/Angkor_Wat","https://www.britannica.com/place/Cambodia"]},"MY":{"landmark":["Petronas Twin Towers","ตึกแฝดปิโตรนาส"],"food":["Nasi lemak","นาซิเลอมัก"],"animal":["Malayan tiger","เสือโคร่งมลายู"],"hello":["Selamat pagi","สลามัตปากี","Malay"],"flag":["14 red and white stripes for the 13 states and the federal government.","แถบแดงขาว 14 แถบ หมายถึง 13 รัฐและรัฐบาลกลาง"],"fact":["The Petronas Twin Towers are joined by a sky bridge 170 metres above the ground.","ตึกแฝดปิโตรนาสมีสะพานลอยฟ้าเชื่อมกันที่ความสูง 170 เมตร"],"post":["Selamat pagi! Here you can walk on a sky bridge between twin towers.","สลามัตปากี! ที่นี่เดินบนสะพานลอยฟ้าระหว่างตึกแฝดได้"],"src":["https://en.wikipedia.org/wiki/Petronas_Towers","https://www.britannica.com/place/Malaysia"]},"VN":{"landmark":["Ha Long Bay","อ่าวฮาลอง"],"food":["Pho (noodle soup)","เฝอ"],"animal":["Saola","ซาวลา"],"hello":["Xin chào","ซินจ่าว","Vietnamese"],"flag":["A yellow star on red: the five points are workers, farmers, soldiers, thinkers and young people.","ดาวเหลืองบนพื้นแดง ห้าแฉกคือคนงาน ชาวนา ทหาร ปัญญาชน และเยาวชน"],"fact":["Ha Long Bay has almost 2,000 limestone islands rising out of the sea.","อ่าวฮาลองมีเกาะหินปูนเกือบ 2,000 เกาะโผล่ขึ้นจากทะเล"],"post":["Xin chào! Here people ride bikes everywhere and eat pho for breakfast.","ซินจ่าว! ที่นี่คนขี่มอเตอร์ไซค์ไปทุกที่ และกินเฝอเป็นอาหารเช้า"],"src":["https://en.wikipedia.org/wiki/H%E1%BA%A1_Long_Bay","https://www.britannica.com/place/Vietnam"]},"SG":{"landmark":["Merlion","เมอร์ไลออน"],"food":["Chicken rice","ข้าวมันไก่"],"animal":["Smooth-coated otter","นากใหญ่ขนเรียบ"],"hello":["Hello · Ni hao · Selamat · Vanakkam","ฮัลโหล · หนีห่าว · สลามัต · วณักกัม","4 languages"],"flag":["The moon is a young nation; the five stars are peace, fairness and growth.","พระจันทร์เสี้ยวคือชาติที่ยังใหม่ ดาวห้าดวงคือสันติ ความยุติธรรม และความก้าวหน้า"],"fact":["Singapore is a city, an island and a country, all at the same time.","สิงคโปร์เป็นทั้งเมือง เกาะ และประเทศในเวลาเดียวกัน"],"post":["Hello! Here you can see giant metal 'supertrees' light up at night.","ฮัลโหล! ที่นี่มีต้นไม้ยักษ์เหล็กที่เปิดไฟสวยตอนกลางคืน"],"src":["https://en.wikipedia.org/wiki/Singapore","https://www.britannica.com/place/Singapore"]},"ID":{"landmark":["Borobudur","บุโรพุทโธ"],"food":["Nasi goreng (fried rice)","นาซิโกเร็ง (ข้าวผัด)"],"animal":["Komodo dragon","มังกรโคโมโด"],"hello":["Selamat pagi","สลามัตปากี","Indonesian"],"flag":["Red is courage and white is purity.","สีแดงคือความกล้าหาญ สีขาวคือความบริสุทธิ์"],"fact":["Indonesia is the biggest island country in the world, with more than 17,000 islands.","อินโดนีเซียเป็นประเทศหมู่เกาะที่ใหญ่ที่สุดในโลก มีเกาะมากกว่า 17,000 เกาะ"],"post":["Selamat pagi! Here you can meet the Komodo dragon, the biggest lizard on Earth.","สลามัตปากี! ที่นี่มีมังกรโคโมโด กิ้งก่าที่ใหญ่ที่สุดในโลก"],"src":["https://en.wikipedia.org/wiki/Indonesia","https://www.britannica.com/animal/Komodo-dragon"]},"PH":{"landmark":["Chocolate Hills","เนินช็อกโกแลต"],"food":["Adobo","อะโดโบ"],"animal":["Philippine tarsier","ทาร์เซียร์ฟิลิปปินส์"],"hello":["Kumusta","กูมุสตา","Filipino"],"flag":["Turn it upside down (red on top) and it means the country is at war!","ถ้ากลับหัวให้สีแดงอยู่ข้างบน หมายถึงประเทศกำลังอยู่ในสงคราม!"],"fact":["The Chocolate Hills turn brown like chocolate in the dry season.","เนินช็อกโกแลตจะเปลี่ยนเป็นสีน้ำตาลเหมือนช็อกโกแลตในหน้าแล้ง"],"post":["Kumusta! Here you can spot the tiny tarsier with huge round eyes.","กูมุสตา! ที่นี่มีทาร์เซียร์ตัวจิ๋วตาโตกลมโต"],"src":["https://en.wikipedia.org/wiki/Chocolate_Hills","https://www.britannica.com/place/Philippines"]},"BN":{"landmark":["Omar Ali Saifuddien Mosque","มัสยิดโอมาร์อาลีไซฟุดดิน"],"food":["Ambuyat","อัมบูยัต"],"animal":["Proboscis monkey","ลิงจมูกยาว"],"hello":["Selamat pagi","สลามัตปากี","Malay"],"flag":["The hands under the crest mean the government cares for its people.","มือใต้ตราแผ่นดินหมายถึงรัฐบาลดูแลประชาชน"],"fact":["Brunei has a whole village built on stilts over the water, called Kampong Ayer.","บรูไนมีหมู่บ้านทั้งหมู่บ้านสร้างบนเสาเหนือน้ำ ชื่อกัมปงไอเยอร์"],"post":["Selamat pagi! Here you take a water taxi to visit houses on stilts.","สลามัตปากี! ที่นี่นั่งเรือแท็กซี่ไปเที่ยวบ้านบนเสาเหนือน้ำ"],"src":["https://en.wikipedia.org/wiki/Kampong_Ayer","https://www.britannica.com/place/Brunei"]},"TL":{"landmark":["Cristo Rei of Dili","รูปปั้นพระคริสต์แห่งดิลี"],"food":["Ikan sabuko (grilled fish)","อีกันซาบูโก (ปลาย่าง)"],"animal":["Saltwater crocodile","จระเข้น้ำเค็ม"],"hello":["Bondia","บอนเดีย","Tetum"],"flag":["The white star is a guiding light of hope.","ดาวสีขาวคือแสงนำทางแห่งความหวัง"],"fact":["Timor-Leste became a country in 2002, one of the newest in the world.","ติมอร์-เลสเตเป็นประเทศในปี 2002 เป็นหนึ่งในประเทศใหม่ล่าสุดของโลก"],"post":["Bondia! Here a legend says the island was once a giant crocodile.","บอนเดีย! ที่นี่มีตำนานว่าเกาะนี้เคยเป็นจระเข้ยักษ์"],"src":["https://en.wikipedia.org/wiki/Timor-Leste","https://www.britannica.com/place/East-Timor"]}};   // 🟡 learn-only: landmark · food · animal · hello [word, Thai sound, language] · flag · fact · post — [EN, TH] · src (2 refs)
  const RAW = `AF	AFG	Afghanistan	อัฟกานิสถาน	asia	south	Kabul	คาบูล	652230	43844111	CN IR PK TJ TM UZ	33	65	r
AL	ALB	Albania	แอลเบเนีย	europe	east	Tirana	ติรานา	28748	2349580	GR ME MK	41	20	r
DZ	DZA	Algeria	แอลจีเรีย	africa	north	Algiers	แอลเจียร์	2381741	47435312	LY MA ML MR NE TN	28	3	r
AD	AND	Andorra	อันดอร์รา	europe	south	Andorra la Vella	อันดอร์ราลาเวลลา	468	82904	ES FR	42.5	1.5	r
AO	AGO	Angola	แองโกลา	africa	middle	Luanda	ลูอันดา	1246700	39040039	CD CG NA ZM	-12.5	18.5	r
AG	ATG	Antigua and Barbuda	แอนติกาและบาร์บูดา	namerica	carib	Saint John's	เซนต์จอห์นส์	442	94209		17.1	-61.8	r
AR	ARG	Argentina	อาร์เจนตินา	samerica	all	Buenos Aires	บัวโนสไอเรส	2780400	45851378	BO BR CL PY UY	-34	-64	
AM	ARM	Armenia	อาร์เมเนีย	asia	west	Yerevan	เยเรวาน	29743	3086700	AZ GE IR TR	40	45	r
AU	AUS	Australia	ออสเตรเลีย	oceania	anz	Canberra	แคนเบอร์รา	7692024	27614411		-27	133	
AT	AUT	Austria	ออสเตรีย	europe	central	Vienna	เวียนนา	83871	9208163	CH CZ DE HU IT LI SI SK	47.3	13.3	r
AZ	AZE	Azerbaijan	อาเซอร์ไบจาน	asia	west	Baku	บากู	86600	10246996	AM GE IR RU TR	40.5	47.5	r
BS	BHS	Bahamas	บาฮามาส	namerica	carib	Nassau	แนสซอ	13943	403033		24.2	-76	r
BH	BHR	Bahrain	บาห์เรน	asia	west	Manama	มานามา	765	1600366		26	50.5	r
BD	BGD	Bangladesh	บังกลาเทศ	asia	south	Dhaka	ธากา	147570	175686899	IN MM	24	90	r
BB	BRB	Barbados	บาร์เบโดส	namerica	carib	Bridgetown	บริดจ์ทาวน์	430	282623		13.2	-59.5	r
BY	BLR	Belarus	เบลารุส	europe	east	Minsk	มินสค์	207600	9085991	LT LV PL RU UA	53	28	r
BE	BEL	Belgium	เบลเยียม	europe	west	Brussels	บรัสเซลส์	30528	11941781	DE FR LU NL	50.8	4	r
BZ	BLZ	Belize	เบลีซ	namerica	central	Belmopan	เบลโมแพน	22966	422924	GT MX	17.2	-88.8	r
BJ	BEN	Benin	เบนิน	africa	west	Porto-Novo	ปอร์โตโนโว	112622	14814460	BF NE NG TG	9.5	2.2	r
BT	BTN	Bhutan	ภูฏาน	asia	south	Thimphu	ทิมพู	38394	796682	CN IN	27.5	90.5	
BO	BOL	Bolivia	โบลิเวีย	samerica	all	Sucre	ซูเกร	1098581	12581843	AR BR CL PE PY	-17	-65	r
BA	BIH	Bosnia and Herzegovina	บอสเนียและเฮอร์เซโกวีนา	europe	east	Sarajevo	ซาราเยโว	51209	3140095	HR ME RS	44	18	r
BW	BWA	Botswana	บอตสวานา	africa	south	Gaborone	กาโบโรเน	582000	2562122	NA ZA ZM ZW	-22	24	r
BR	BRA	Brazil	บราซิล	samerica	all	Brasilia	บราซีเลีย	8515767	212812405	AR BO CO GY PE PY SR UY VE	-10	-55	
BN	BRN	Brunei	บรูไน	asia	se	Bandar Seri Begawan	บันดาร์เสรีเบกาวัน	5765	466330	MY	4.5	114.7	r
BG	BGR	Bulgaria	บัลแกเรีย	europe	east	Sofia	โซเฟีย	110879	6433302	GR MK RO RS TR	43	25	r
BF	BFA	Burkina Faso	บูร์กินาฟาโซ	africa	west	Ouagadougou	วากาดูกู	272967	24074580	BJ CI GH ML NE TG	13	-2	r
BI	BDI	Burundi	บุรุนดี	africa	east	Gitega	กีเตกา	27834	14390003	CD RW TZ	-3.5	30	r
KH	KHM	Cambodia	กัมพูชา	asia	se	Phnom Penh	พนมเปญ	181035	17847982	LA TH VN	13	105	
CM	CMR	Cameroon	แคเมอรูน	africa	middle	Yaoundé	ยาอุนเด	475442	29879337	CF CG GA GQ NG TD	6	12	r
CA	CAN	Canada	แคนาดา	namerica	north	Ottawa	ออตตาวา	9984670	41651653	US	60	-95	
CV	CPV	Cape Verde	เคปเวิร์ด	africa	west	Praia	ปราเอีย	4033	527326		16	-24	r
CF	CAF	Central African Republic	สาธารณรัฐแอฟริกากลาง	africa	middle	Bangui	บังกี	622984	5513282	CD CG CM SD SS TD	7	21	r
TD	TCD	Chad	ชาด	africa	middle	N'Djamena	อึนจาเมนา	1284000	21003705	CF CM LY NE NG SD	15	19	r
CL	CHL	Chile	ชิลี	samerica	all	Santiago	ซานติอาโก	756102	19859921	AR BO PE	-30	-71	r
CN	CHN	China	จีน	asia	east	Beijing	ปักกิ่ง	9706961	1406585000	AF BT IN KG KP KZ LA MM MN NP PK RU TJ VN	35	105	
CO	COL	Colombia	โคลอมเบีย	samerica	all	Bogotá	โบโกตา	1141748	53425635	BR EC PA PE VE	4	-72	r
KM	COM	Comoros	คอโมโรส	africa	east	Moroni	โมโรนี	1862	882847		-12.2	44.2	r
CG	COG	Republic of the Congo	สาธารณรัฐคองโก	africa	middle	Brazzaville	บราซซาวิล	342000	6484437	AO CD CF CM GA	-1	15	r
CR	CRI	Costa Rica	คอสตาริกา	namerica	central	San José	ซานโฮเซ	51100	5152950	NI PA	10	-84	r
HR	HRV	Croatia	โครเอเชีย	europe	east	Zagreb	ซาเกร็บ	56594	3876200	BA HU ME RS SI	45.2	15.5	r
CU	CUB	Cuba	คิวบา	namerica	carib	Havana	ฮาวานา	109884	10937203		21.5	-80	
CY	CYP	Cyprus	ไซปรัส	asia	west	Nicosia	นิโคเซีย	9251	1370754		35	33	r
CZ	CZE	Czechia	เช็ก	europe	central	Prague	ปราก	78865	10886878	AT DE PL SK	49.8	15.5	r
CD	COD	DR Congo	สาธารณรัฐประชาธิปไตยคองโก	africa	middle	Kinshasa	กินชาซา	2344858	112832473	AO BI CF CG RW SS TZ UG ZM	0	25	r
DK	DNK	Denmark	เดนมาร์ก	europe	north	Copenhagen	โคเปนเฮเกน	43094	6009169	DE	56	10	r
DJ	DJI	Djibouti	จิบูตี	africa	east	Djibouti	จิบูตี	23200	1184076	ER ET SO	11.5	43	r
DM	DMA	Dominica	โดมินิกา	namerica	carib	Roseau	โรโซ	751	65871		15.4	-61.3	r
DO	DOM	Dominican Republic	สาธารณรัฐโดมินิกัน	namerica	carib	Santo Domingo	ซานโตโดมิงโก	48671	11520487	HT	19	-70.7	r
EC	ECU	Ecuador	เอกวาดอร์	samerica	all	Quito	กีโต	276841	18289896	CO PE	-2	-77.5	r
EG	EGY	Egypt	อียิปต์	africa	north	Cairo	ไคโร	1002450	118365995	IL LY PS SD	27	30	
SV	SLV	El Salvador	เอลซัลวาดอร์	namerica	central	San Salvador	ซานซัลวาดอร์	21041	6365503	GT HN	13.8	-88.9	r
GQ	GNQ	Equatorial Guinea	อิเควทอเรียลกินี	africa	middle	Ciudad de la Paz	ซิวดัดเดลาปาซ	28051	1938431	CM GA	2	10	r
ER	ERI	Eritrea	เอริเทรีย	africa	east	Asmara	แอสมารา	117600	3607003	DJ ET SD	15	39	r
EE	EST	Estonia	เอสโตเนีย	europe	north	Tallinn	ทาลลินน์	45227	1366475	LV RU	59	26	r
SZ	SWZ	Eswatini	เอสวาตีนี	africa	south	Mbabane	อึมบาบาเน	17364	1256174	MZ ZA	-26.5	31.5	r
ET	ETH	Ethiopia	เอธิโอเปีย	africa	east	Addis Ababa	แอดดิสอาบาบา	1104300	135472051	DJ ER KE SD SO SS	8	38	r
FJ	FJI	Fiji	ฟิจิ	oceania	mel	Suva	ซูวา	18272	933154		-18	175	r
FI	FIN	Finland	ฟินแลนด์	europe	north	Helsinki	เฮลซิงกิ	338424	5646436	NO RU SE	64	26	r
FR	FRA	France	ฝรั่งเศส	europe	west	Paris	ปารีส	551695	68720337	AD BE CH DE ES IT LU MC	46	2	
GA	GAB	Gabon	กาบอง	africa	middle	Libreville	ลีเบรอวิล	267668	2593130	CG CM GQ	-1	11.8	r
GM	GMB	Gambia	แกมเบีย	africa	west	Banjul	บันจูล	10689	2822093	SN	13.5	-16.6	r
GE	GEO	Georgia	จอร์เจีย	asia	west	Tbilisi	ทบิลิซี	69700	3935766	AM AZ RU TR	42	43.5	r
DE	DEU	Germany	เยอรมนี	europe	west	Berlin	เบอร์ลิน	357114	83491249	AT BE CH CZ DK FR LU NL PL	51	9	
GH	GHA	Ghana	กานา	africa	west	Accra	อักกรา	238533	35064272	BF CI TG	8	-2	r
GR	GRC	Greece	กรีซ	europe	south	Athens	เอเธนส์	131990	10413962	AL BG MK TR	39	22	
GD	GRD	Grenada	เกรเนดา	namerica	carib	St. George's	เซนต์จอร์จส์	344	117303		12.1	-61.7	r
GT	GTM	Guatemala	กัวเตมาลา	namerica	central	Guatemala City	กัวเตมาลาซิตี	108889	18687881	BZ HN MX SV	15.5	-90.2	r
GN	GIN	Guinea	กินี	africa	west	Conakry	โกนากรี	245857	15099727	CI GW LR ML SL SN	11	-10	r
GW	GNB	Guinea-Bissau	กินี-บิสเซา	africa	west	Bissau	บิสเซา	36125	2249515	GN SN	12	-15	r
GY	GUY	Guyana	กายอานา	samerica	all	Georgetown	จอร์จทาวน์	214969	835986	BR SR VE	5	-59	r
HT	HTI	Haiti	เฮติ	namerica	carib	Port-au-Prince	ปอร์โตแปรงซ์	27750	11906095	DO	19	-72.4	r
HN	HND	Honduras	ฮอนดูรัส	namerica	central	Tegucigalpa	เตกูซิกัลปา	112492	11005850	GT NI SV	15	-86.5	r
HU	HUN	Hungary	ฮังการี	europe	central	Budapest	บูดาเปสต์	93028	9514251	AT HR RO RS SI SK UA	47	20	r
IS	ISL	Iceland	ไอซ์แลนด์	europe	north	Reykjavik	เรคยาวิก	103000	392404		65	-18	r
IN	IND	India	อินเดีย	asia	south	New Delhi	นิวเดลี	3287590	1463865525	BD BT CN MM NP PK	20	77	
ID	IDN	Indonesia	อินโดนีเซีย	asia	se	Jakarta	จาการ์ตา	1904569	285721236	MY PG TL	-5	120	
IR	IRN	Iran	อิหร่าน	asia	south	Tehran	เตหะราน	1648195	92417681	AF AM AZ IQ PK TM TR	32	53	r
IQ	IRQ	Iraq	อิรัก	asia	west	Baghdad	แบกแดด	438317	47020774	IR JO KW SA SY TR	33	44	r
IE	IRL	Ireland	ไอร์แลนด์	europe	north	Dublin	ดับลิน	70273	5484367	GB	53	-8	
IL	ISR	Israel	อิสราเอล	asia	west	Jerusalem	เยรูซาเลม	20770	10122800	EG JO LB PS SY	31.5	35.1	r q0
IT	ITA	Italy	อิตาลี	europe	south	Rome	โรม	301336	58915656	AT CH FR SI SM VA	42.8	12.8	
CI	CIV	Ivory Coast	โกตดิวัวร์	africa	west	Yamoussoukro	ยามูซูโกร	322463	32711547	BF GH GN LR ML	8	-5	r
JM	JAM	Jamaica	จาเมกา	namerica	carib	Kingston	คิงส์ตัน	10991	2837077		18.2	-77.5	r
JP	JPN	Japan	ญี่ปุ่น	asia	east	Tokyo	โตเกียว	377930	123366734		36	138	
JO	JOR	Jordan	จอร์แดน	asia	west	Amman	อัมมาน	89342	11520684	IL IQ PS SA SY	31	36	r
KZ	KAZ	Kazakhstan	คาซัคสถาน	asia	central	Astana	อัสตานา	2724900	20843754	CN KG RU TM UZ	48	68	r
KE	KEN	Kenya	เคนยา	africa	east	Nairobi	ไนโรบี	580367	57532493	ET SO SS TZ UG	1	38	
KI	KIR	Kiribati	คิริบาส	oceania	mic	South Tarawa	เซาท์ตาระวา	811	136488		1.4	173	r s0
KW	KWT	Kuwait	คูเวต	asia	west	Kuwait City	คูเวตซิตี	17818	4865298	IQ SA	29.5	45.8	r
KG	KGZ	Kyrgyzstan	คีร์กีซสถาน	asia	central	Bishkek	บิชเคก	199951	7343064	CN KZ TJ UZ	41	75	r
LA	LAO	Laos	ลาว	asia	se	Vientiane	เวียงจันทน์	236800	7873046	CN KH MM TH VN	18	105	
LV	LVA	Latvia	ลัตเวีย	europe	north	Riga	ริกา	64559	1847785	BY EE LT RU	57	25	r
LB	LBN	Lebanon	เลบานอน	asia	west	Beirut	เบรุต	10452	5849421	IL SY	33.8	35.8	r
LS	LSO	Lesotho	เลโซโท	africa	south	Maseru	มาเซรู	30355	2363325	ZA	-29.5	28.5	r
LR	LBR	Liberia	ไลบีเรีย	africa	west	Monrovia	มันโรเวีย	111369	5731206	CI GN SL	6.5	-9.5	r
LY	LBY	Libya	ลิเบีย	africa	north	Tripoli	ตริโปลี	1759540	7458555	DZ EG NE SD TD TN	25	17	r
LI	LIE	Liechtenstein	ลิกเตนสไตน์	europe	west	Vaduz	ฟาดุซ	160	41024	AT CH	47.3	9.5	r
LT	LTU	Lithuania	ลิทัวเนีย	europe	north	Vilnius	วิลนีอุส	65300	2888774	BY LV PL RU	56	24	r
LU	LUX	Luxembourg	ลักเซมเบิร์ก	europe	west	Luxembourg	ลักเซมเบิร์ก	2586	686970	BE DE FR	49.8	6.2	r
MG	MDG	Madagascar	มาดากัสการ์	africa	east	Antananarivo	อันตานานาริโว	587041	32740678		-20	47	r
MW	MWI	Malawi	มาลาวี	africa	east	Lilongwe	ลิลองเว	118484	22216120	MZ TZ ZM	-13.5	34	r
MY	MYS	Malaysia	มาเลเซีย	asia	se	Kuala Lumpur	กัวลาลัมเปอร์	330803	35977838	BN ID TH	2.5	112.5	
MV	MDV	Maldives	มัลดีฟส์	asia	south	Malé	มาเล	300	529676		3.2	73	r s0
ML	MLI	Mali	มาลี	africa	west	Bamako	บามาโก	1240192	25198821	BF CI DZ GN MR NE SN	17	-4	r
MT	MLT	Malta	มอลตา	europe	south	Valletta	วัลเลตตา	316	579704		35.8	14.6	r
MH	MHL	Marshall Islands	หมู่เกาะมาร์แชลล์	oceania	mic	Majuro	มาจูโร	181	36282		9	168	r s0
MR	MRT	Mauritania	มอริเตเนีย	africa	west	Nouakchott	นูแอกชอต	1030700	5315065	DZ ML SN	20	-12	r
MU	MUS	Mauritius	มอริเชียส	africa	east	Port Louis	พอร์ตหลุยส์	2040	1243741		-20.3	57.5	r
MX	MEX	Mexico	เม็กซิโก	namerica	north	Mexico City	เม็กซิโกซิตี	1964375	131946900	BZ GT US	23	-102	
FM	FSM	Micronesia	ไมโครนีเซีย	oceania	mic	Palikir	ปาลีกีร์	702	113683		6.9	158.2	r s0
MD	MDA	Moldova	มอลโดวา	europe	east	Chișinău	คีชีเนา	33846	2360527	RO UA	47	29	r
MC	MCO	Monaco	โมนาโก	europe	west	Monaco	โมนาโก	2.02	38341	FR	43.7	7.4	r s0
MN	MNG	Mongolia	มองโกเลีย	asia	east	Ulaanbaatar	อูลานบาตอร์	1564110	3568978	CN RU	46	105	
ME	MNE	Montenegro	มอนเตเนโกร	europe	east	Podgorica	พอดกอรีตซา	13812	623129	AL BA HR RS	42.5	19.3	r
MA	MAR	Morocco	โมร็อกโก	africa	north	Rabat	ราบัต	446550	38430770	DZ ES	32	-5	r
MZ	MOZ	Mozambique	โมซัมบิก	africa	east	Maputo	มาปูโต	801590	35631653	MW SZ TZ ZA ZM ZW	-18.2	35	r
MM	MMR	Myanmar	เมียนมา	asia	se	Naypyidaw	เนปยีดอ	676578	54850648	BD CN IN LA TH	22	98	
NA	NAM	Namibia	นามิเบีย	africa	south	Windhoek	วินด์ฮุก	825615	3092816	AO BW ZA ZM	-22	17	r
NR	NRU	Nauru	นาอูรู	oceania	mic	Yaren	ยาเรน	21	12025		-0.5	166.9	r s0
NP	NPL	Nepal	เนปาล	asia	south	Kathmandu	กาฐมาณฑุ	147181	29618118	CN IN	28	84	
NL	NLD	Netherlands	เนเธอร์แลนด์	europe	west	Amsterdam	อัมสเตอร์ดัม	41850	18087633	BE DE	52.5	5.8	
NZ	NZL	New Zealand	นิวซีแลนด์	oceania	anz	Wellington	เวลลิงตัน	270467	5324700		-41	174	
NI	NIC	Nicaragua	นิการากัว	namerica	central	Managua	มานากัว	130373	7007502	CR HN	13	-85	r
NE	NER	Niger	ไนเจอร์	africa	west	Niamey	นีอาเม	1267000	27917831	BF BJ DZ LY ML NG TD	16	8	r
NG	NGA	Nigeria	ไนจีเรีย	africa	west	Abuja	อาบูจา	923768	237527782	BJ CM NE TD	10	8	r
KP	PRK	North Korea	เกาหลีเหนือ	asia	east	Pyongyang	เปียงยาง	120538	26571036	CN KR RU	40	127	r
MK	MKD	North Macedonia	มาซิโดเนียเหนือ	europe	east	Skopje	สโกเปีย	25713	1820909	AL BG GR RS	41.8	22	r
NO	NOR	Norway	นอร์เวย์	europe	north	Oslo	ออสโล	323802	5610870	FI RU SE	62	10	
OM	OMN	Oman	โอมาน	asia	west	Muscat	มัสกัต	309500	5494691	AE SA YE	21	57	r
PK	PAK	Pakistan	ปากีสถาน	asia	south	Islamabad	อิสลามาบัด	881912	255219554	AF CN IN IR	30	70	r
PW	PLW	Palau	ปาเลา	oceania	mic	Ngerulmud	เงรุลมุด	459	17663		7.5	134.5	r s0
PS	PSE	Palestine	ปาเลสไตน์	asia	west	Ramallah	รอมัลลอฮ์	6220	5413596	EG IL JO	31.9	35.2	r q0
PA	PAN	Panama	ปานามา	namerica	central	Panama City	ปานามาซิตี	75417	4571189	CO CR	9	-80	r
PG	PNG	Papua New Guinea	ปาปัวนิวกินี	oceania	mel	Port Moresby	พอร์ตมอร์สบี	462840	10762817	ID	-6	147	r
PY	PRY	Paraguay	ปารากวัย	samerica	all	Asunción	อะซุนซิออน	406752	7013078	AR BO BR	-23	-58	r
PE	PER	Peru	เปรู	samerica	all	Lima	ลิมา	1285216	34576665	BO BR CL CO EC	-10	-76	r
PH	PHL	Philippines	ฟิลิปปินส์	asia	se	Manila	มะนิลา	342353	116786962		13	122	
PL	POL	Poland	โปแลนด์	europe	central	Warsaw	วอร์ซอ	312679	36435861	BY CZ DE LT RU SK UA	52	20	r
PT	PRT	Portugal	โปรตุเกส	europe	south	Lisbon	ลิสบอน	92090	10804871	ES	39.5	-8	r
QA	QAT	Qatar	กาตาร์	asia	west	Doha	โดฮา	11586	2972215	SA	25.5	51.2	r
RO	ROU	Romania	โรมาเนีย	europe	east	Bucharest	บูคาเรสต์	238391	19020271	BG HU MD RS UA	46	25	r
RU	RUS	Russia	รัสเซีย	europe	east	Moscow	มอสโก	17098242	143513328	AZ BY CN EE FI GE KP KZ LT LV MN NO PL UA	60	100	
RW	RWA	Rwanda	รวันดา	africa	east	Kigali	คิกาลี	26338	14569341	BI CD TZ UG	-2	30	r
KN	KNA	Saint Kitts and Nevis	เซนต์คิตส์และเนวิส	namerica	carib	Basseterre	บาสแตร์	261	46922		17.3	-62.8	r
LC	LCA	Saint Lucia	เซนต์ลูเซีย	namerica	carib	Castries	แคสทรีส์	616	180149		13.9	-61	r
VC	VCT	Saint Vincent and the Grenadines	เซนต์วินเซนต์และเกรนาดีนส์	namerica	carib	Kingstown	คิงส์ทาวน์	389	99924		13.2	-61.2	r
WS	WSM	Samoa	ซามัว	oceania	pol	Apia	อาปีอา	2842	219306		-13.6	-172.3	r
SM	SMR	San Marino	ซานมาริโน	europe	south	San Marino	ซานมารีโน	61	34109	IT	43.8	12.4	r s0
SA	SAU	Saudi Arabia	ซาอุดีอาระเบีย	asia	west	Riyadh	ริยาด	2149690	36973555	AE IQ JO KW OM QA YE	25	45	
SN	SEN	Senegal	เซเนกัล	africa	west	Dakar	ดาการ์	196722	18931966	GM GN GW ML MR	14	-14	r
RS	SRB	Serbia	เซอร์เบีย	europe	east	Belgrade	เบลเกรด	88361	6549143	BA BG HR HU ME MK RO	44	21	r
SC	SYC	Seychelles	เซเชลส์	africa	east	Victoria	วิกตอเรีย	452	122730		-4.6	55.7	r
SL	SLE	Sierra Leone	เซียร์ราลีโอน	africa	west	Freetown	ฟรีทาวน์	71740	8819794	GN LR	8.5	-11.5	r
SG	SGP	Singapore	สิงคโปร์	asia	se	Singapore	สิงคโปร์	710	6111175		1.4	103.8	
SK	SVK	Slovakia	สโลวะเกีย	europe	central	Bratislava	บราติสลาวา	49037	5413813	AT CZ HU PL UA	48.7	19.5	r
SI	SVN	Slovenia	สโลวีเนีย	europe	central	Ljubljana	ลูบลิยานา	20273	2130986	AT HR HU IT	46.1	14.8	r
SB	SLB	Solomon Islands	หมู่เกาะโซโลมอน	oceania	mel	Honiara	โฮนีอารา	28896	838645		-8	159	r
SO	SOM	Somalia	โซมาเลีย	africa	east	Mogadishu	โมกาดิชู	637657	19654739	DJ ET KE	10	49	r
ZA	ZAF	South Africa	แอฟริกาใต้	africa	south	Pretoria	พริทอเรีย	1221037	64747319	BW LS MZ NA SZ ZW	-29	24	r
KR	KOR	South Korea	เกาหลีใต้	asia	east	Seoul	โซล	100210	51684564	KP	37	127.5	
SS	SSD	South Sudan	ซูดานใต้	africa	middle	Juba	จูบา	619745	12188788	CD CF ET KE SD UG	7	30	r
ES	ESP	Spain	สเปน	europe	south	Madrid	มาดริด	505992	49355143	AD FR MA PT	40	-4	
LK	LKA	Sri Lanka	ศรีลังกา	asia	south	Colombo	โคลัมโบ	65610	21756000		7	81	r
SD	SDN	Sudan	ซูดาน	africa	north	Khartoum	คาร์ทูม	1886068	51662147	CF EG ER ET LY SS TD	15	30	r
SR	SUR	Suriname	ซูรินาเม	samerica	all	Paramaribo	ปารามาริโบ	163820	639850	BR GY	4	-56	r
SE	SWE	Sweden	สวีเดน	europe	north	Stockholm	สตอกโฮล์ม	450295	10596620	FI NO	62	15	
CH	CHE	Switzerland	สวิตเซอร์แลนด์	europe	west	Bern	เบิร์น	41284	9092436	AT DE FR IT LI	47	8	
SY	SYR	Syria	ซีเรีย	asia	west	Damascus	ดามัสกัส	185180	25620427	IL IQ JO LB TR	35	38	r
ST	STP	São Tomé and Príncipe	เซาตูเมและปรินซิปี	africa	middle	São Tomé	เซาตูเม	964	240254		1	7	r
TJ	TJK	Tajikistan	ทาจิกิสถาน	asia	central	Dushanbe	ดูชานเบ	143100	10786734	AF CN KG UZ	39	71	r
TZ	TZA	Tanzania	แทนซาเนีย	africa	east	Dodoma	โดโดมา	945087	70545865	BI CD KE MW MZ RW UG ZM	-6	35	r
TH	THA	Thailand	ไทย	asia	se	Bangkok	กรุงเทพฯ	513120	71619863	KH LA MM MY	15	100	
TL	TLS	Timor-Leste	ติมอร์-เลสเต	asia	se	Dili	ดิลี	14874	1418517	ID	-8.8	125.9	r
TG	TGO	Togo	โตโก	africa	west	Lomé	โลเม	56785	8591626	BF BJ GH	8	1.2	r
TO	TON	Tonga	ตองกา	oceania	pol	Nuku'alofa	นูกูอาโลฟา	747	103742		-20	-175	r s0
TT	TTO	Trinidad and Tobago	ตรินิแดดและโตเบโก	namerica	carib	Port of Spain	พอร์ตออฟสเปน	5130	1367764		11	-61	r
TN	TUN	Tunisia	ตูนิเซีย	africa	north	Tunis	ตูนิส	163610	12348573	DZ LY	34	9	r
TM	TKM	Turkmenistan	เติร์กเมนิสถาน	asia	central	Ashgabat	อาชกาบัต	488100	7618847	AF IR KZ UZ	40	60	r
TV	TUV	Tuvalu	ตูวาลู	oceania	pol	Funafuti	ฟูนะฟูตี	26	9492		-8	178	r s0
TR	TUR	Türkiye	ตุรกี	asia	west	Ankara	อังการา	783562	85878556	AM AZ BG GE GR IQ IR SY	39	35	
UG	UGA	Uganda	ยูกันดา	africa	east	Kampala	กัมปาลา	241550	51384894	CD KE RW SS TZ	1	32	r
UA	UKR	Ukraine	ยูเครน	europe	east	Kyiv	เคียฟ	603500	38980376	BY HU MD PL RO RU SK	49	32	r
AE	ARE	United Arab Emirates	สหรัฐอาหรับเอมิเรตส์	asia	west	Abu Dhabi	อาบูดาบี	83600	11513149	OM SA	24	54	r
GB	GBR	United Kingdom	สหราชอาณาจักร	europe	north	London	ลอนดอน	242900	69487000	IE	54	-2	
US	USA	USA	สหรัฐอเมริกา	namerica	north	Washington DC	วอชิงตัน ดี.ซี.	9372610	341784857	CA MX	38	-97	
UY	URY	Uruguay	อุรุกวัย	samerica	all	Montevideo	มอนเตวิเดโอ	181034	3384688	AR BR	-33	-56	r
UZ	UZB	Uzbekistan	อุซเบกิสถาน	asia	central	Tashkent	ทาชเคนต์	447400	37053428	AF KG KZ TJ TM	41	64	r
VU	VUT	Vanuatu	วานูอาตู	oceania	mel	Port Vila	พอร์ตวิลา	12189	335169		-16	167	r
VA	VAT	Vatican City	นครวาติกัน	europe	south	Vatican City	นครวาติกัน	0.44	882	IT	41.9	12.4	r s0
VE	VEN	Venezuela	เวเนซุเอลา	samerica	all	Caracas	การากัส	916445	28516896	BR CO GY	8	-66	r
VN	VNM	Vietnam	เวียดนาม	asia	se	Hanoi	ฮานอย	331212	101598527	CN KH LA	16.2	107.8	
YE	YEM	Yemen	เยเมน	asia	west	Sana'a	ซานา	527968	41773878	OM SA	15	48	r
ZM	ZMB	Zambia	แซมเบีย	africa	east	Lusaka	ลูซากา	752612	21913874	AO BW CD MW MZ NA TZ ZW	-15	30	r
ZW	ZWE	Zimbabwe	ซิมบับเว	africa	east	Harare	ฮาราเร	390757	16950795	BW MZ ZA ZM	-20	30	r`;
  const LIST = [], BY = {};
  RAW.split('\n').forEach(line => { const a = line.split('\t'); if(a.length < 13) return;
    const c = {cc: a[0], c3: a[1], en: a[2], th: a[3], cont: a[4], sub: a[5], cap: a[6], capTh: a[7], area: +a[8], pop: +a[9], nb: a[10] ? a[10].split(' ') : [], lat: +a[11], lng: +a[12], flags: (a[13] || '').split(' ').filter(Boolean)};
    c.capAsk = c.flags.indexOf('q0') < 0; c.shapeAsk = c.flags.indexOf('s0') < 0; c.reviewed = c.flags.indexOf('r') < 0; c.learn = LEARN[c.cc] || null; LIST.push(c); BY[c.cc] = c; });
  const CONT = {}; META.continents.forEach(k => { CONT[k.k] = k; });
  function list(cont, sub){ return LIST.filter(c => (!cont || c.cont === cont) && (!sub || c.sub === sub)); }
  function ringsPath(s){ return String(s || '').split(';').map(r => { const a = r.split(','); return 'M' + a[0] + ',' + a[1] + (a.length > 2 ? 'l' + a.slice(2).join(',') : '') + 'z'; }).join(''); }
  function shape(cc){ const S = window.WisWorldShapes || {}; return S[cc] || ((window.WisCards && window.WisCards.GEO && window.WisCards.GEO.shape) || {})[cc] || ''; }
  function shapeSvg(cc, col){ return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 1080 1080"><path d="' + ringsPath(shape(cc)) + '" fill="' + (col || '#2F8CFF') + '" stroke="#0B2A4A" stroke-width="14" stroke-linejoin="round"/></svg>'; }
  // map spot on the WisCards world map (x 0–1000 = longitude, y 0–420 = 84°N … 61°S) — tiny countries that have no map outline get a ring here
  function spot(cc){ const c = BY[cc]; return c ? [Math.round((c.lng + 180) / 360 * 1000), Math.round((84 - c.lat) * 2.905)] : null; }
  function timesThailand(cc){ const c = BY[cc], t = BY.TH; return c && t ? c.area / t.area : 0; }
  return {META, all: () => LIST.slice(), get: cc => BY[String(cc || '').toUpperCase()] || null, list, continents: () => META.continents.slice(), continent: k => CONT[k] || null,
    neighbours: cc => ((BY[cc] || {}).nb || []).map(n => BY[n]).filter(Boolean), shape, shapeSvg, spot, timesThailand, version: 'wd2-1'};
})();

;(window.SP_DATA = window.SP_DATA || {})["WisWorld"] = 1;
