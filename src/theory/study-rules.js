// The study lessons on the rules: who goes first, speed, parking, lights, lines, passing, your place on the road, the car and the driver.
// REVIEW: every Kinyarwanda text here. No instructor has approved any card yet. How a card is written is explained in study.js.
import { law, tip } from './cards.js';

export const RULE_LESSONS = {
  priority: { cover: 'ringin', parts: [
    { id: 'junctions', en: ['Junctions', 'First look for signs and lights. If there are none, these rules decide.'], rw: ['Amasangano', 'Banza ushake ibyapa n’amatara. Iyo bidahari, aya mategeko ni yo agena.'],
      cards: [
        law('p-right', 'right', '16(1)', ['From your right', 'No signs and no lights: let the vehicles from your right go first.'], ['Iburyo bwawe', 'Nta byapa n’amatara: reka ibinyabiziga biturutse iburyo bwawe bibanze bitambuke.']),
        law('p-three', 'three', '16(1)', ['Three cars at once', 'Look who has nobody on the right. That one goes first: here the yellow car, then the red one, then you.'], ['Imodoka eshatu icyarimwe', 'Reba uwo iburyo bwe nta muntu uhari. Ni we ubanza: hano ni iy’umuhondo, hagakurikiraho itukura, hanyuma nawe.']),
        law('p-blocked', 'blocked', '15(1)', ['Do not block the junction', 'Even at a green light, wait before the junction when the cars in it stand still.'], ['Ntufunge amasangano', 'N’iyo itara ari icyatsi, tegereza mbere y’amasangano iyo imodoka ziyarimo zihagaze.']),
        law('p-earth', 'earth', '15(3)', ['From earth road to tarred road', 'You wait for everybody on the tarred road, from the left and from the right.'], ['Uva mu gitaka ujya muri kaburimbo', 'Utegereza abari muri kaburimbo bose, abaturuka ibumoso n’iburyo.']),
        law('p-gate', 'gate', '15(5)', ['Out of a yard', 'When you leave a yard, a house or a petrol station, everybody on the road goes first.'], ['Usohoka mu gipangu', 'Iyo uvuye mu gipangu, mu rugo cyangwa kuri sitasiyo, abari mu muhanda bose batambuka mbere.'])
      ],
      tips: [tip('16(1)', 'Having priority is not enough: go only when it is safe.', 'Kugira uburenganzira bwo gutambuka mbere ntibihagije: genda gusa iyo nta byago bihari.')] },
    { id: 'turning', en: ['Roundabouts and turning', 'In a roundabout and in a turn you often have to wait.'], rw: ['Ronpuwe no gukata', 'Muri ronpuwe no mu gukata kenshi biba ngombwa ko utegereza.'],
      cards: [
        law('p-ring-in', 'ringin', '16(2)', ['Going into a roundabout', 'The vehicles already inside go first. They come from your left.'], ['Winjira muri ronpuwe', 'Ibinyabiziga byamaze kwinjiramo ni byo bibanza. Bituruka ibumoso bwawe.']),
        law('p-ring-out', 'ringout', '16(2)', ['Inside a roundabout', 'Now you go first. Those who want to come in must wait for you.'], ['Imbere muri ronpuwe', 'Ubu ni wowe utambuka mbere. Abashaka kwinjira bagomba kugutegereza.']),
        law('p-left', 'leftturn', '25(3)(a)', ['Turning left', 'Let the vehicles that come towards you pass first.'], ['Gukatira ibumoso', 'Reka ibinyabiziga biguturutse imbere bibanze bitambuke.']),
        law('p-right-turn', 'rightturn', '25(3)(b)', ['Turning and pedestrians', 'People who cross the road you turn into go first.'], ['Gukata n’abanyamaguru', 'Abantu bambuka umuhanda ugiye kwinjiramo ni bo babanza.'])
      ],
      tips: [tip('25(3)', 'Turn slowly. Then you can still stop for somebody you did not see before.', 'Kata buhoro. Ni bwo ushobora guhagarara ubonye uwo utari wabonye.')] },
    { id: 'special', en: ['People and special vehicles', 'Here it does not matter who comes from the right.'], rw: ['Abantu n’ibinyabiziga byihariye', 'Hano kuba umuntu aturutse iburyo nta cyo bihindura.'],
      cards: [
        law('p-zebra', 'zebra', '27', ['Somebody on the crossing', 'Come closer slowly, and stop to let the pedestrian cross.'], ['Umuntu uri aho bambukira', 'Egera buhoro, uhagarare umunyamaguru yambuke.']),
        law('p-siren', 'siren', '37(1)', ['Siren and blue light', 'Clear the way at once. Stop if you need to.'], ['Sirene n’itara ry’ubururu', 'Hita uva mu nzira. Uhagarare iyo ari ngombwa.']),
        law('p-bus', 'bus', '18', ['A bus leaves its stop', 'In town, slow down or stop to let a public bus drive off.'], ['Bisi ihaguruka', 'Mu mujyi, gabanya umuvuduko cyangwa uhagarare bisi itwara abagenzi ihaguruke.']),
        law('p-hill', 'hill', '20(5)', ['Steep and narrow', 'The car that drives down pulls over. The one that drives up passes.'], ['Ahacuramye hafunganye', 'Imodoka imanuka ijya ku ruhande. Izamuka igatambuka.']),
        law('p-parked', 'parked', '21(6)', ['Leaving the roadside', 'When you drive off, wait for the vehicles that already move on the road.'], ['Uhaguruka ku ruhande', 'Iyo uhagurutse, tegereza ibinyabiziga bisanzwe bigenda mu muhanda.'])
      ],
      tips: [tip('6(3)', 'An officer who directs the traffic comes before all these rules.', 'Umukozi uyobora ibinyabiziga aruta aya mategeko yose.', 'l2026')] }
  ] },
  speed: { cover: 'follow', parts: [
    { id: 'suit', en: ['The right speed', 'The number on the sign is the highest speed. Often you must drive slower.'], rw: ['Umuvuduko ukwiye', 'Umubare uri ku cyapa ni umuvuduko ntarengwa. Kenshi ugomba kugenda buhoro kurushaho.'],
      cards: [
        law('s-rain', 'rain', '26(1)', ['Rain', 'You see less, and the tyres hold less well. Slow down.'], ['Imvura', 'Ubona gake, kandi amapine ntafata neza. Gabanya umuvuduko.']),
        law('s-night', 'night', '26(1)', ['Night', 'Drive so that you can stop within the part of the road you see.'], ['Nijoro', 'Genda ku buryo ushobora guhagarara mu gice cy’umuhanda ubona.']),
        law('s-bend', 'curve', '26(1)', ['Before a bend', 'Slow down before the bend, not in it.'], ['Mbere y’ikoni', 'Gabanya umuvuduko mbere y’ikoni, atari uri muri ryo.']),
        law('s-top', 'hilltop', '26(1)', ['Near the top of a hill', 'You do not see what is on the other side. Slow down.'], ['Hafi y’impinga', 'Ntubona ibiri ku rundi ruhande. Gabanya umuvuduko.']),
        law('s-crowd', 'crowd', '26(1)', ['Many people', 'Near a market, a school or a bus stop, be ready to stop.'], ['Abantu benshi', 'Hafi y’isoko, ishuri cyangwa aho bisi zihagarara, itegure guhagarara.'])
      ],
      tips: [tip('26(1)', 'You must always be able to stop before something you could expect.', 'Ugomba guhora ushobora guhagarara mbere y’ikintu cyashoboraga guteganywa.')] },
    { id: 'distance', en: ['Distance and care', 'Leave space, also for people and animals.'], rw: ['Intera n’ubwitonzi', 'Siga umwanya, no ku bantu n’amatungo.'],
      cards: [
        law('s-follow', 'follow', '31(1)', ['Behind another car', 'Leave enough space to stop if it brakes suddenly. Leave more in the rain.'], ['Inyuma y’indi modoka', 'Siga umwanya uhagije wo guhagarara iyo ifashe feri bitunguranye. Mu mvura siga munini kurushaho.']),
        law('s-push', 'close', '26(3)', ['Do not push', 'Driving very close to make somebody go faster is forbidden.'], ['Ntusunikire abandi', 'Kwegera cyane undi ngo yihute birabujijwe.']),
        law('s-obstacle', 'obstacle', '14', ['Around an obstacle', 'Leave 1 metre for the pedestrian. If you cannot, drive at 5 km/h at most.'], ['Ahari inkomyi', 'Siga metero 1 ku munyamaguru. Iyo bidashoboka, ntukarenze 5 km/h.']),
        law('s-cows', 'cows', '28', ['Frightened animals', 'Slow down, move aside or stop.'], ['Amatungo afite ubwoba', 'Gabanya umuvuduko, jya ku ruhande cyangwa uhagarare.']),
        law('s-slow', 'empty', '26(2)', ['Not too slow', 'Do not hold up the others without a reason, and do not brake hard without need.'], ['Ntugende buhoro bikabije', 'Ntubangamire abandi nta mpamvu, kandi ntufate feri cyane bitari ngombwa.'])
      ],
      tips: [tip('45', 'When you slow down a lot, your brake lights warn the others. If they are broken, show it with your arm.', 'Iyo ugabanyije umuvuduko cyane, amatara ya feri aburira abandi. Iyo adakora, ubyerekanisha ukuboko.')] },
    { id: 'limits', en: ['Highest speeds', 'The limits for private cars are not here: our two copies of the law give different numbers. Ask your instructor.'], rw: ['Imivuduko ntarengwa', 'Umuvuduko w’imodoka z’abantu ku giti cyabo ntuwuri hano: kopi ebyiri z’itegeko dufite zitanga imibare itandukanye. Baza umwarimu wawe.'],
      cards: [
        law('s-limit', 'limitroad', '98', ['How far a sign counts', 'A speed sign counts up to the next junction.'], ['Aho icyapa kigarukira', 'Icyapa cy’umuvuduko gikurikizwa kugeza ku masangano akurikira.']),
        law('s-coach', 'coach', '30 bis', ['Buses for passengers', '60 km/h at most. A speed governor keeps them below it.'], ['Bisi zitwara abagenzi', 'Ntizirenza 60 km/h. Akagabanyamuvuduko ni ko kazibuza kuyirenza.'], 'o2015'),
        law('s-heavy', 'lorry', '29(2)(d)', ['Heavy lorries', 'More than 12,500 kg: 50 km/h at most.'], ['Amakamyo aremereye', 'Arengeje ibiro 12.500: ntarenza 50 km/h.']),
        law('s-town', 'townlorry', '29(3)(b)', ['Lorries in built-up areas', 'More than 1 tonne of load: 40 km/h at most.'], ['Amakamyo mu nsisiro', 'Atwara arenze toni 1: ntarenza 40 km/h.']),
        law('s-tractor', 'tractor', '29(2)(e)', ['Farm tractors', '25 km/h at most. Keep your distance and be patient.'], ['Imashini zihinga', 'Ntizirenza 25 km/h. Siga intera kandi wihangane.']),
        law('s-plate', 'plate', '29(4)', ['A number on the back', 'This lorry may not go faster than the number. It is not a limit for you.'], ['Umubare uri inyuma', 'Iyi kamyo ntigomba kurenza uwo mubare. Si umupaka wawe.'])
      ],
      tips: [tip('29(1)', 'A sign with a lower number always comes before these limits.', 'Icyapa kiriho umubare muto buri gihe kiruta iyi mipaka.')] }
  ] },
  parking: { cover: 'parkkerb', parts: [
    { id: 'how', en: ['How to stand', 'Stopping is short, for somebody to get in or out. Everything longer is parking.'], rw: ['Uko uhagarara', 'Guhagarara ni akanya gato, umuntu yinjira cyangwa asohoka. Ibirenze ibyo ni uguparika.'],
      cards: [
        law('k-kerb', 'parkkerb', '32(1)(b)', ['Close to the pavement', 'Less than 50 cm between your wheels and the pavement.'], ['Wegereye inzira y’abanyamaguru', 'Hagati y’ibiziga n’inzira y’abanyamaguru ntihagere kuri cm 50.']),
        law('k-narrow', 'parknarrow', '33(3)(m)', ['Leave room to pass', 'At least 3 metres of the road must stay free beside your car.'], ['Siga aho abandi banyura', 'Iruhande rw’imodoka yawe hagomba gusigara nibura metero 3 z’umuhanda.']),
        law('k-block', 'parkblock', '33(3)(f)', ['Do not lock others in', 'Never park so that another car cannot drive away.'], ['Ntufungirane abandi', 'Ntuzigere uparika ku buryo indi modoka itabasha kugenda.']),
        law('k-door', 'parkdoor', '32(5)', ['Opening the door', 'Look back first. A cyclist or a motorcycle may be passing.'], ['Gufungura umuryango', 'Banza urebe inyuma. Hashobora kuba hanyura igare cyangwa moto.']),
        law('k-broken', 'parkbroken', '32(6)', ['A car that broke down', 'Warn the others from a distance: a triangle, all indicators, or a flashing lamp.'], ['Imodoka yapfuye', 'Burira abandi hakiri kure: mpandeshatu, kilinyota zose cyangwa itara ryaka rizima.'])
      ],
      tips: [tip('32(4)', 'Before you leave the car: handbrake, engine off, doors locked.', 'Mbere yo kuva mu modoka: feri y’intoki, kuzimya moteri, gufunga imiryango.')] },
    { id: 'never', en: ['Never stop here', 'Not even for a moment. Local rules can make exceptions for some places.'], rw: ['Ntukahahagarare na rimwe', 'N’iyo yaba akanya gato. Amategeko y’aho hantu ashobora kugira aho yorohereza.'],
      cards: [
        law('k-zebra', 'parkzebra', '33(2)(a)', ['Before a crossing', 'Stay at least 5 metres before it, so that drivers can see who crosses.'], ['Mbere y’aho bambukira', 'Guma nibura kuri metero 5 mbere yaho, abayobozi babone uwambuka.']),
        law('k-pavement', 'parkpavement', '33(2)(b)', ['On the pavement', 'It belongs to people on foot.'], ['Mu nzira y’abanyamaguru', 'Ni iy’abagenda n’amaguru.']),
        law('k-bridge', 'parkbridge', '33(2)(d)', ['Bridges and tunnels', 'Not on them and not under them.'], ['Amateme n’imihanda yo munsi y’ubutaka', 'Si hejuru yabyo, si no munsi yabyo.']),
        law('k-junction', 'parkjunction', '33(2)(e)', ['Near a junction', 'At least 10 metres from the edge of the other road.'], ['Hafi y’amasangano', 'Nibura metero 10 uvuye ku nkombe y’undi muhanda.']),
        law('k-bend', 'parkbend', '33(2)(f)', ['Bends and hilltops', 'Others see you too late.'], ['Amakoni n’impinga', 'Abandi bakubona batinze.']),
        law('k-opposite', 'parkopposite', '33(2)(c)', ['Opposite another car', 'On a road with two directions, at least 6 metres must stay free between you.'], ['Ahateganye n’indi modoka', 'Mu muhanda w’ibyerekezo bibiri, hagati yanyu hagomba gusigara nibura metero 6.']),
        law('k-line', 'parkline', '33(2)(h)', ['Beside an unbroken line', 'Others would have to cross the line to pass you.'], ['Iruhande rw’umurongo udacagaguye', 'Abandi byabasaba kurenga umurongo ngo bakunyureho.'])
      ],
      tips: [tip('33(1)', 'Everywhere else, ask yourself: am I in the way, or a danger?', 'Ahandi hose, ibaze: ndabangamira abandi, cyangwa ndateza ibyago?')] },
    { id: 'no-parking', en: ['Do not park here', 'You may stop here for a moment, but you may not leave the car.'], rw: ['Ntukahaparike', 'Wemerewe kuhahagarara akanya gato, ariko ntusige imodoka.'],
      cards: [
        law('k-bus', 'parkbus', '33(3)(g)', ['Near a bus stop', 'At least 15 metres on both sides of the sign.'], ['Hafi y’aho bisi ihagarara', 'Nibura metero 15 ku mpande zombi z’icyapa.']),
        law('k-gate', 'parkgate', '33(3)(c)', ['In front of a gate', 'Only a car whose number is written there may stand here.'], ['Imbere y’irembo', 'Haparika gusa imodoka ifite nimero ihanditse.']),
        law('k-school', 'parkschool', '33(3)(b)', ['School gates', 'No parking during opening hours.'], ['Ku marembo y’amashuri', 'Ntuhaparike mu masaha ishuri rifunguye.']),
        law('k-hydrant', 'parkhydrant', '33(3)(n)', ['Fire hydrants', 'Leave at least 1 metre on both sides.'], ['Aho bazimya umuriro bavoma', 'Siga nibura metero 1 ku mpande zombi.']),
        law('k-yellow', 'parkyellow', '110(8)', ['Broken yellow line', 'No parking along the line.'], ['Umurongo w’umuhondo ucagaguye', 'Ntuparike iruhande rw’uwo murongo.'])
      ],
      tips: [tip('5(4)', 'If an officer tells you to move the car, move it, even from an allowed place.', 'Iyo umukozi akubwiye kwimura imodoka, yimure, n’iyo waba uri ahemewe.')] }
  ] },
  lights: { cover: 'lightmoto', parts: [
    { id: 'beams', en: ['High beam and low beam', 'High beam reaches far. Low beam does not blind the others.'], rw: ['Amatara maremare n’amagufi', 'Amaremare agera kure. Amagufi ntahuma abandi amaso.'],
      cards: [
        law('l-rain', 'lightrain', '43(1)', ['When to turn them on', 'At night, and also by day when you cannot see clearly for 100 metres.'], ['Igihe uyacana', 'Nijoro, no ku manywa iyo utabona neza kugeza kuri metero 100.']),
        law('l-meet', 'lightmeet', '43(3)(b)', ['Somebody comes towards you', 'Change to low beam early enough.'], ['Hari uguturutse imbere', 'Hindura ushyire ku matara magufi hakiri kare.']),
        law('l-flash', 'lightflash', '43(3)(b)', ['Somebody flashes at you', 'Your light blinds them. Go to low beam at once.'], ['Hari ugucanira akazimya', 'Amatara yawe aramuhuma. Hita ushyira ku magufi.']),
        law('l-follow', 'lightfollow', '43(3)(c)', ['Behind another vehicle', 'Low beam when you are closer than 50 metres.'], ['Inyuma y’ikindi kinyabiziga', 'Koresha amagufi iyo uri munsi ya metero 50.']),
        law('l-street', 'lightstreet', '43(3)(a)', ['Street lamps', 'When they light the road for about 100 metres, high beam stays off.'], ['Amatara yo ku muhanda', 'Iyo amurika umuhanda nka metero 100, amaremare araguma azimye.']),
        law('l-moto', 'lightmoto', '43(4)', ['Motorcycles', 'They always ride with low beam, also by day.'], ['Moto', 'Zihora zigendana amatara magufi, no ku manywa.'])
      ],
      tips: [tip('43(6)', 'Side lights are on together with every other headlight.', 'Amatara ndangambere na ndanganyuma yakana n’andi matara y’imbere yose.')] },
    { id: 'others', en: ['The other lights', 'Each lamp has one job. Used at the wrong time, it confuses the others.'], rw: ['Andi matara', 'Buri tara rifite akazi karyo. Ricanywe mu gihe kitari cyo riyobya abandi.'],
      cards: [
        law('l-fog', 'lightfog', '43(5)', ['Fog lights', 'Only in fog or heavy rain, when you see less than 100 metres.'], ['Amatara y’ibihu', 'Mu gihu cyangwa mu mvura nyinshi gusa, iyo utarenza metero 100 ubona.']),
        law('l-parked', 'lightparked', '42(2)', ['Parked in the dark', 'Side lights on, when others cannot see your car from 100 metres.'], ['Uparitse ahatabona', 'Cana amatara ndangambere na ndanganyuma iyo abandi batabona imodoka yawe kuri metero 100.']),
        law('l-reverse', 'lightreverse', '43(7)', ['White lights at the back', 'They say that the car drives backwards.'], ['Amatara yera inyuma', 'Avuga ko imodoka isubira inyuma.']),
        law('l-bus', 'lightbus', '76(2)(i)', ['School bus with orange lamps', 'It stops here. Children may run onto the road.'], ['Bisi y’ishuri n’amatara asa n’icunga', 'Ihagaze hano. Abana bashobora kwirukira mu muhanda.']),
        law('l-blue', 'lightblue', '41(1)', ['Lamps you may not have', 'Only lamps named in the law are allowed. Blue flashing ones belong to emergency vehicles.'], ['Amatara utemerewe', 'Hemewe gusa amatara avugwa mu mategeko. Ay’ubururu yaka azima ni ay’ibinyabiziga by’ubutabazi.'])
      ],
      tips: [tip('42(4)', 'Rear fog lights are very bright. Turn them off as soon as the fog is gone.', 'Amatara y’ibihu y’inyuma arabagirana cyane. Yazimye igihu kikimara kuvaho.')] },
    { id: 'signals', en: ['Tell the others', 'Signals say what you will do. They give you no priority.'], rw: ['Menyesha abandi', 'Ibimenyetso bivuga icyo ugiye gukora. Ntibiguha gutambuka mbere.'],
      cards: [
        law('l-turn', 'lightturn', '44', ['Signal early', 'At least 50 metres before the turn. Turn it off afterwards.'], ['Erekana hakiri kare', 'Nibura metero 50 mbere yo gukata. Nyuma uyizimye.']),
        law('l-move', 'lightmove', '46', ['First look, then move', 'The indicator does not give you the right to go. Wait for the car that passes you.'], ['Banza urebe, ubone kugenda', 'Kilinyota ntiguha uburenganzira bwo kugenda. Tegereza imodoka ikunyuraho.']),
        law('l-brake', 'lightbrake', '79(4)', ['Brake lights', 'Bright red lights in front of you: the driver brakes. Slow down too.'], ['Amatara ya feri', 'Amatara atukura cyane imbere yawe: umuyobozi afashe feri. Nawe gabanya.'])
      ],
      tips: [tip('44', 'If the indicators do not work, show the turn clearly with your arm.', 'Iyo kilinyota zidakora, erekanisha ukuboko aho ukatira ku buryo bugaragara.')] }
  ] },
  lines: { cover: 'linedash', parts: [
    { id: 'along', en: ['Lines along the road', 'Ask yourself: may I cross this line?'], rw: ['Imirongo igendana n’umuhanda', 'Ibaze: nemerewe kurenga uyu murongo?'],
      cards: [
        law('r-solid', 'linesolid', '110(2)', ['Unbroken white line', 'Nobody may cross it. Do not drive on its left side.'], ['Umurongo wera udacagaguye', 'Nta wemerewe kuwurenga. Ntugendere ibumoso bwawo.']),
        law('r-broken', 'linedash', '110(3)', ['Broken white line', 'You may cross it to pass, to turn left, to turn round or to change lanes.'], ['Umurongo wera ucagaguye', 'Wemerewe kuwurenga unyura ku wundi, ukatira ibumoso, uhindukira cyangwa uhindura igisate.']),
        law('r-short', 'lineshort', '110(3)', ['Short strokes', 'An unbroken line comes soon.'], ['Uduce tugufi', 'Umurongo udacagaguye uregereje.']),
        law('r-mine', 'linemine', '110(4)', ['Two lines: broken on your side', 'You may cross when the road is clear.'], ['Imirongo ibiri: ucagaguye iwawe', 'Wemerewe kurenga iyo umuhanda utarimo inkomyi.']),
        law('r-theirs', 'linetheirs', '110(4)', ['Two lines: unbroken on your side', 'You may not cross. The others may.'], ['Imirongo ibiri: udacagaguye iwawe', 'Ntiwemerewe kurenga. Abandi bo barabyemerewe.']),
        law('r-back', 'lineback', '112(2)', ['Bent arrows', 'Your lane ends. Move over in good time.'], ['Uturangacyerekezo duhese', 'Igisate cyawe kigiye kurangira. Imuka hakiri kare.'])
      ],
      tips: [tip('110(4)', 'After passing, you may cross the double line once more to return to your side.', 'Umaze kunyuranaho, wemerewe kongera kurenga imirongo ibiri usubira mu mwanya wawe.')] },
    { id: 'across', en: ['Marks across the road', 'They show where to stop, and who crosses.'], rw: ['Ibimenyetso byambukiranya umuhanda', 'Byerekana aho uhagarara n’uwambuka.'],
      cards: [
        law('r-stop', 'linestop', '111(1)', ['Wide white line', 'Stop before it at a STOP sign or a red light.'], ['Umurongo mugari wera', 'Hagarara mbere yawo kuri STOP cyangwa ku itara ritukura.']),
        law('r-teeth', 'lineteeth', '111(2)', ['White triangles', 'Give way. Stop before them if you need to.'], ['Mpandeshatu zera', 'Tanga inzira. Hagarara imbere yazo iyo ari ngombwa.']),
        law('r-squares', 'linesquares', '111(4)', ['Rows of white squares', 'Bicycles and mopeds cross here.'], ['Imirongo ya kare zera', 'Hano hambukira amagare na velomoteri.'])
      ],
      tips: [tip('111(3)', 'White lines that run the same way as the road are a crossing for pedestrians.', 'Imirongo yera iteganye n’umuhanda ni aho abanyamaguru bambukira.')] },
    { id: 'areas', en: ['Lanes and areas', 'These marks tell you where to drive, and where not to.'], rw: ['Ibisate n’ahantu hihariye', 'Ibi bimenyetso bikubwira aho ugendera n’aho utagendera.'],
      cards: [
        law('r-arrows', 'linearrows', '112(1)', ['Arrows before a junction', 'Choose your lane early. Then you must follow its arrow.'], ['Uturangacyerekezo mbere y’amasangano', 'Hitamo igisate hakiri kare. Hanyuma ugomba gukurikira akarangacyerekezo kacyo.']),
        law('r-between', 'linebetween', '12(3)', ['Stay in one lane', 'Do not drive on top of the line between two lanes.'], ['Guma mu gisate kimwe', 'Ntugendere hejuru y’umurongo utandukanya ibisate bibiri.']),
        law('r-shoulder', 'lineshoulder', '110(9)', ['Wide line near the edge', 'The part behind it is for stopping and parking.'], ['Umurongo mugari hafi y’inkombe', 'Igice kiri hakurya yawo ni icyo guhagararamo no guparikamo.']),
        law('r-cycle', 'linecycle', '110(6)', ['Narrow lane between two broken lines', 'It is for bicycles.'], ['Agahanda hagati y’imirongo ibiri icagaguye', 'Ni ak’amagare.']),
        law('r-hatch', 'linehatch', '112(7)', ['Slanting white lines', 'Do not drive there.'], ['Imirongo yera iberamye', 'Ntuhanyure.']),
        law('r-studs', 'linestuds', '110(12)', ['Orange studs', 'Temporary marks at road works. They come before the white lines.'], ['Imitemeri isa n’icunga rihishije', 'Ni ibimenyetso by’agateganyo ahari imirimo. Biruta imirongo yera.']),
        law('r-bus', 'linebus', '112(5)', ['White words at a bus stop', 'This place is for buses. Do not park there.'], ['Amagambo yera aho bisi ihagarara', 'Aha hantu ni aha bisi. Ntukahaparike.'])
      ],
      tips: [tip('112(3)', 'Words painted on the road can add to what the signs say. Read them too.', 'Amagambo yanditse mu muhanda ashobora kuzuza ibyo ibyapa bivuga. Na yo yasome.')] }
  ] },
  overtaking: { cover: 'passback', parts: [
    { id: 'steps', en: ['How to pass', 'Mirror, signal, look again, pass, come back. If you are not sure, stay behind.'], rw: ['Uko unyura ku bandi', 'Reba mu karebanyuma, erekana, ongera urebe, nyuraho, garuka. Iyo utabyizeye, guma inyuma.'],
      cards: [
        law('o-behind', 'passbehind', '21(2)(a)', ['First look behind', 'Is somebody already passing you? Then wait.'], ['Banza urebe inyuma', 'Hari uwatangiye kukunyuraho? Tegereza.']),
        law('o-ahead', 'passoncoming', '21(2)(c)', ['Then look far ahead', 'The other lane must be free for long enough.'], ['Hanyuma urebe kure imbere', 'Ikindi gisate kigomba kuba nta nkomyi kirimo mu ntambwe zihagije.']),
        law('o-bike', 'passbike', '21(3)', ['One metre of space', 'Leave at least 1 metre beside bicycles, pedestrians and animals.'], ['Metero imwe', 'Siga nibura metero 1 iruhande rw’amagare, abanyamaguru n’amatungo.']),
        law('o-back', 'passback', '21(2)(d)', ['Come back gently', 'Go back to the right without troubling the one you passed.'], ['Garuka witonze', 'Subira iburyo utabangamiye uwo wanyuzeho.']),
        law('o-right', 'passleftturn', '21(1)', ['When you pass on the right', 'Only when the driver in front has moved left to turn left.'], ['Igihe unyura iburyo', 'Ni iyo umuyobozi uri imbere yagiye ibumoso agiye gukatira ibumoso gusa.']),
        law('o-me', 'passme', '21(6)', ['Somebody passes you', 'Keep right and do not speed up.'], ['Hari ukunyuraho', 'Guma iburyo kandi ntiwongere umuvuduko.'])
      ],
      tips: [tip('47(4)', 'Short flashes of the headlights may tell the driver in front that you will pass.', 'Gucana uzimya amatara akanya gato byamenyesha uri imbere ko ugiye kumunyuraho.')] },
    { id: 'never-pass', en: ['Never pass here', 'You do not see enough, or somebody can come from the side.'], rw: ['Ntuzanyureho abandi hano', 'Ntubona bihagije, cyangwa hari uwaturuka mu ruhande.'],
      cards: [
        law('o-bend', 'passcurve', '22(1)', ['Bends, hilltops, fog', 'When you cannot see who comes, stay behind.'], ['Amakoni, impinga n’igihu', 'Iyo utabona uza, guma inyuma.']),
        law('o-zebra', 'passzebra', '22(3)(f)', ['Near a crossing', 'The car in front can hide a child.'], ['Hafi y’aho bambukira', 'Imodoka iri imbere ishobora gukingiriza umwana.']),
        law('o-bridge', 'passbridge', '22(3)(d)', ['Narrow bridges', 'Wait until you are over the bridge.'], ['Amateme afunganye', 'Tegereza urenze iteme.']),
        law('o-junction', 'passjunction', '22(3)(b)', ['Junctions', 'Not before and not in a junction, unless lights, an officer or a priority road protect you.'], ['Mu masangano', 'Si mbere yayo, si no muri yo, keretse hari amatara, umukozi cyangwa umuhanda utambukirwamo mbere.']),
        law('o-double', 'passdouble', '22(3)(c)', ['Three side by side', 'Do not pass a car that is itself passing a motorcycle.'], ['Batatu babangikanye', 'Ntunyure ku modoka na yo iri kunyura kuri moto.'])
      ],
      tips: [tip('22(3)', 'A sign that forbids passing still lets you pass a vehicle with two wheels.', 'Icyapa kibuza kunyuranaho kirakwemerera kunyura ku kinyabiziga cy’ibiziga bibiri.')] }
  ] },
  place: { cover: 'placeleft', parts: [
    { id: 'side', en: ['Your side of the road', 'In Rwanda we drive on the right.'], rw: ['Uruhande rwawe rw’umuhanda', 'Mu Rwanda tugendera iburyo.'],
      cards: [
        law('w-four', 'placefour', '12(3)', ['Four lanes', 'Use the two on the right. The two on the left belong to the others.'], ['Ibisate bine', 'Koresha bibiri by’iburyo. Bibiri by’ibumoso ni iby’abandi.']),
        law('w-island', 'placeisland', '12(4)', ['Traffic islands', 'They stay on your left.'], ['Ubwikingo mu muhanda', 'Buguma ibumoso bwawe.']),
        law('w-blocked', 'placeblocked', '20(2)', ['Your side is blocked', 'You wait. Those who come towards you pass first.'], ['Uruhande rwawe rurafunze', 'Urategereza. Abaguturutse imbere baratambuka mbere.']),
        law('w-walk', 'placewalk', '48(3)', ['On foot', 'Without a pavement, walk on the left edge and face the traffic.'], ['Uri n’amaguru', 'Iyo nta nzira y’abanyamaguru, gendera ku nkombe y’ibumoso ureba ibinyabiziga biza.'])
      ],
      tips: [tip('12(1)', 'When you do not see far, keep close to the right edge.', 'Iyo utabona kure, egera inkombe y’iburyo.')] },
    { id: 'turns', en: ['Turning', 'Signal, take your place, slow down, look, turn.'], rw: ['Gukata', 'Erekana, jya mu mwanya wawe, gabanya umuvuduko, reba, kata.'],
      cards: [
        law('w-left', 'placeleft', '25(1)(b)', ['Your place for a left turn', 'Close to the middle line, but not on it.'], ['Umwanya wawe ukatira ibumoso', 'Hafi y’umurongo wo hagati, utawugiye hejuru.']),
        law('w-right', 'rightturn', '25(1)(a)', ['Your place for a right turn', 'Close to the right edge. Make the turn small and slow.'], ['Umwanya wawe ukatira iburyo', 'Hafi y’inkombe y’iburyo. Kata ahantu hato kandi buhoro.']),
        law('w-one-way', 'placeoneway', '15(2)', ['Into a one-way road', 'The vehicles already on it go first.'], ['Winjira mu cyerekezo kimwe', 'Ibinyabiziga bisanzwe biwurimo ni byo bibanza.']),
        law('w-children', 'placechildren', '38(2)(b)', ['A line of school children', 'Never cut through it. Wait for the last one.'], ['Umurongo w’abanyeshuri', 'Ntuzawucemo na rimwe. Tegereza uwa nyuma.'])
      ],
      tips: [tip('17(2)', 'The signal goes on during the whole move and stops when you have finished.', 'Ikimenyetso kigumaho mu gihe cyose cy’igikorwa, kikazima urangije.')] }
  ] },
  car: { cover: 'carbelt', parts: [
    { id: 'must-have', en: ['What the car must have', 'Check these before you drive.'], rw: ['Ibyo imodoka igomba kugira', 'Bigenzure mbere yo gutwara.'],
      cards: [
        law('c-belt', 'carbelt', '47 bis', ['Seat belts', 'The driver and the passenger in front fasten them on every drive.'], ['Imikandara', 'Umuyobozi n’umugenzi w’imbere bayambara igihe cyose.']),
        law('c-mirror', 'carmirror', '84', ['Mirrors', 'They must show the road behind and on the left. Set them before you start.'], ['Uturebanyuma', 'Tugomba kwerekana inyuma n’ibumoso. Dutunganye mbere yo guhaguruka.']),
        law('c-tyre', 'cartyre', '87(1)', ['Tyres', 'Grooves of at least 1 mm everywhere, no threads to be seen, no deep cuts.'], ['Amapine', 'Amano ya mm 1 nibura hose, nta budodo bugaragara, nta ho yacitse cyane.']),
        law('c-wiper', 'carwiper', '85(2)', ['Wipers', 'You must see the road well in the rain too.'], ['Uduhanagura-kirahuri', 'No mu mvura ugomba kubona neza umuhanda.']),
        law('c-triangle', 'cartriangle', '88(5)(a)', ['Warning triangle', 'It stands on the road when your car has broken down.'], ['Mpandeshatu iburira', 'Ishyirwa mu muhanda iyo imodoka yawe yapfuye.']),
        law('c-box', 'carbox', '88(5)(b)', ['First-aid box', 'With bandages, clips and disinfectant.'], ['Agasanduku k’ubutabazi', 'Karimo ibipfuko, udufatisho n’umuti wica mikorobi.'])
      ],
      tips: [tip('31(1)', 'The car also needs a certificate of the technical inspection.', 'Imodoka ikeneye n’icyemezo cy’isuzuma rya tekiniki.', 'l2026')] },
    { id: 'use', en: ['Using the car', 'Three habits that keep the others safe.'], rw: ['Gukoresha imodoka', 'Ingeso eshatu zirinda abandi.'],
      cards: [
        law('c-load', 'carload', '60(1)', ['The load', 'Tie it so that it cannot fall. Lights and number plate stay visible.'], ['Imizigo', 'Yizirike ku buryo itagwa. Amatara na nimero biguma bigaragara.']),
        law('c-slope', 'carslope', '88(9)', ['Long way down', 'Engine on and in gear. Never roll in neutral.'], ['Kumanuka igihe kirekire', 'Moteri yaka kandi vitensi ikora. Ntuzamanuke uri kuri N.']),
        law('c-horn', 'carhorn', '47(2)', ['The horn', 'Only to prevent an accident, and short. Outside built-up areas also to say that you pass.'], ['Ihoni', 'Ni iryo kwirinda impanuka gusa, kandi akanya gato. Hanze y’insisiro no kumenyesha ko ugiye kunyuranaho.'])
      ],
      tips: [tip('10(2)', 'Nothing on the windows and nobody in the car may block your view.', 'Nta kintu ku birahure cyangwa umuntu mu modoka bigomba kukubuza kubona.')] }
  ] },
  driver: { cover: 'drvlicence', parts: [
    { id: 'papers', en: ['Ready to drive', 'What the driver and the vehicle need.'], rw: ['Witeguye gutwara', 'Ibyo umuyobozi n’ikinyabiziga bikeneye.'],
      cards: [
        law('d-licence', 'drvlicence', '23(1)', ['The right licence', 'For the kind of vehicle you drive. Without it, driving is an offence.'], ['Uruhushya rukwiye', 'Rw’ubwoko bw’ikinyabiziga utwaye. Kurutagira ni icyaha.'], 'l2026'),
        law('d-check', 'drvcheck', '12(1)', ['Insurance, inspection, number plates', 'If one is missing, the police may stop the car from driving.'], ['Ubwishingizi, isuzuma n’ibyapa', 'Iyo kimwe kibuze, polisi ishobora kubuza imodoka kugenda.'], 'l2026'),
        law('d-helmet', 'drvhelmet', '53(3)', ['Helmets', 'The driver and the passenger of a motorcycle both wear one, well fastened.'], ['Ingofero za moto', 'Umumotari n’umugenzi bombi barayambara, ifunze neza.'])
      ],
      tips: [tip('24(1)', 'Learn to drive with an authorised driving school.', 'Iga gutwara mu ishuri ribifitiye icyemezo.', 'l2026')] },
    { id: 'fit', en: ['Fit to drive', 'If your head is not clear, do not drive.'], rw: ['Umeze neza ku buryo watwara', 'Iyo umutwe udatekereza neza, ntutware.'],
      cards: [
        law('d-drink', 'drvdrink', '9(1)', ['Alcohol', 'The limit is 0.80 grams per litre of blood. The safe number is zero.'], ['Inzoga', 'Igipimo ntarengwa ni garama 0.80 muri litiro y’amaraso. Umubare wizewe ni zeru.'], 'l2026'),
        law('d-test', 'drvtest', '38(1)', ['The alcohol test', 'You may not refuse it. If you do not agree, you may ask for a laboratory test.'], ['Gupimwa arukoro', 'Ntiwemerewe kubyanga. Iyo utemera ibyavuyemo, wasaba gupimirwa muri laboratwari.'], 'l2026'),
        law('d-tired', 'drvtired', '10(2)', ['Very tired', 'Stop in a safe place and rest. An open window does not help.'], ['Unaniwe cyane', 'Hagarara ahatateza ibyago uruhuke. Gufungura idirishya ntibihagije.']),
        law('d-officer', 'drvofficer', '39', ['An officer signals you to stop', 'Always stop. Driving on is an offence.'], ['Umukozi aguhagaritse', 'Buri gihe hagarara. Gukomeza ni icyaha.'], 'l2026')
      ],
      tips: [tip('25(1)', 'Drivers get points for how they behave on the road, and can lose them.', 'Abayobozi bahabwa amanota y’imyitwarire mu muhanda, kandi bashobora kuyatakaza.', 'l2026')] }
  ] }
};
