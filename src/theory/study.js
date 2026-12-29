// The study lesson on road signs and traffic lights: short parts, each sign with its picture, name and one or two sentences.
// REVIEW: every Kinyarwanda text here. No instructor has approved any card yet.
//   card  { id, picture, en: { name, text }, rw: { name, text }, article or sign, checkedOn, reviewedBy }
//   article  { law, n } as in format.js: the text of the law gives this meaning
//   sign     its number in the UN convention on road signs of 1968. The law we read does not say what this sign means in Rwanda,
//            because its drawings are missing. The app says "not confirmed for Rwanda" on it until an instructor or the police confirm it
import { LAWS } from './format.js';
import { PICTURES } from './pictures.js';

export const TREATY = { en: 'UN Convention on Road Signs and Signals, Vienna, 1968', rw: 'Amasezerano y’Umuryango w’Abibumbye ku byapa n’ibimenyetso byo mu muhanda, Viyene, 1968' };
const DAY = '2026-12-29', side = ([name, text]) => ({ name, text });
const law = (id, picture, n, en, rw, l = 'd2002') => ({ id: 'study-' + id, picture, en: side(en), rw: side(rw), article: { law: l, n }, checkedOn: DAY, reviewedBy: null });
const abroad = (id, picture, sign, en, rw) => ({ id: 'study-' + id, picture, en: side(en), rw: side(rw), sign, checkedOn: DAY, reviewedBy: null });
const tip = (n, en, rw, l = 'd2002') => ({ en, rw, article: { law: l, n } });

export const SIGN_LESSON = [
  { id: 'shapes', en: ['Read the shape first', 'You can understand a sign from far away. Its shape and colour tell you what kind it is.'], rw: ['Banza urebe imiterere', 'Ushobora gusobanukirwa icyapa ukiri kure. Imiterere n’ibara byacyo bikubwira ubwoko bwacyo.'],
    cards: [
      law('triangle', 'danger', '93(1)', ['Triangle: danger', 'There is a danger ahead. The picture inside shows which one. Be especially careful.'], ['Mpandeshatu: icyago', 'Imbere hari icyago. Igishushanyo kirimo cyerekana icyo ari cyo. Itonde cyane.']),
      law('red-disc', 'limit', '97(1)', ['Red border: forbidden', 'A round sign with a red border forbids something. This one forbids going faster than 40 km/h.'], ['Uruziga rutukura: birabujijwe', 'Icyapa cy’uruziga kizengurutswe n’umutuku kirabuza. Iki kibuza kurenza 40 km/h.']),
      law('blue-disc', 'ahead', '97(1)', ['Blue disc: you must', 'A round blue sign gives an order. You must do what it shows.'], ['Uruziga rw’ubururu: ugomba', 'Icyapa cy’uruziga rw’ubururu kiba gitegeka. Ugomba gukora icyo cyerekana.']),
      law('rectangle', 'parkhere', '103(1)', ['Information', 'These signs guide you and give you information. Many are squares or rectangles.'], ['Amakuru', 'Ibi byapa birakuyobora kandi bikaguha amakuru. Ibyinshi ni kare cyangwa urukiramende.'])
    ],
    tips: [tip('92(2)', 'Signs stand on the right side of the road. A second one, the same, can stand on the left.', 'Ibyapa bishingwa iburyo bw’umuhanda. Ikindi nka cyo gishobora gushyirwa ibumoso.')] },
  { id: 'first', en: ['Who goes first', 'These signs decide who passes first at a junction or on a narrow road.'], rw: ['Ni nde utambuka mbere', 'Ibi byapa bigena utambuka mbere mu masangano cyangwa mu muhanda ufunganye.'],
    cards: [
      law('give-way', 'give', '111(2)', ['Give way', 'Let the vehicles on the other road pass first. Stop only if you need to.'], ['Tanga inzira', 'Reka ibinyabiziga byo mu wundi muhanda bibanze bitambuke. Uhagarara gusa iyo ari ngombwa.']),
      law('stop', 'stop', '111(1)', ['STOP', 'Always stop at the wide white line, even when you see nobody. Then let the others pass.'], ['STOP: hagarara', 'Buri gihe hagarara ku murongo mugari wera, n’iyo nta wundi ubona. Hanyuma ureke abandi batambuke.']),
      law('you-first', 'youfirst', '95', ['You go first at this junction', 'The drivers on the other roads have a give-way or STOP sign. Still look before you pass.'], ['Ni wowe utambuka mbere mu masangano', 'Abaturuka mu yindi mihanda bafite icyapa cyo gutanga inzira cyangwa STOP. Nabwo banza urebe.']),
      law('main-road', 'mainroad', '33(3)(l)', ['Priority road', 'You are on a road that has priority. Outside built-up areas, do not park on it.'], ['Umuhanda utambukirwamo mbere', 'Uri mu muhanda w’abagomba gutambuka mbere. Hanze y’insisiro, ntukawuparikemo.']),
      law('they-first', 'theyfirst', '114(2)(b)', ['Narrow road: they go first', 'Do not drive in while a vehicle comes towards you. Your arrow is the red one.'], ['Hafunganye: baratambuka mbere', 'Ntiwinjire igihe hari ikinyabiziga giturutse imbere yawe. Akarangacyerekezo kawe ni agatukura.']),
      law('over-them', 'overthem', '114(2)(b)', ['Narrow road: you go first', 'The vehicles that come towards you must wait. Your arrow is the white one.'], ['Hafunganye: utambuka mbere', 'Ibinyabiziga biguturutse imbere bigomba gutegereza. Akarangacyerekezo kawe ni akera.'])
    ],
    tips: [tip('16(1)', 'If a junction has no signs and no lights, let vehicles from your right go first.', 'Iyo amasangano adafite ibyapa cyangwa amatara, reka ibinyabiziga biturutse iburyo bwawe bibanze bitambuke.')] },
  { id: 'road', en: ['Danger: the road', 'These signs warn you about the road itself. Slow down before you get there.'], rw: ['Icyago: umuhanda', 'Ibi byapa bikuburira ku miterere y’umuhanda ubwawo. Gabanya umuvuduko utarahagera.'],
    cards: [
      abroad('bend', 'bend', 'A,1a', ['Dangerous bend', 'The road turns the way the arrow points. Here it turns left.'], ['Ikoni riteje icyago', 'Umuhanda ukata aho akarangacyerekezo kareba. Hano ukata ibumoso.']),
      abroad('bends', 'bends', 'A,1d', ['Several bends', 'Two or more bends follow each other. Here the first one turns right.'], ['Amakoni akurikirana', 'Hari amakoni abiri cyangwa menshi akurikirana. Hano irya mbere rikata iburyo.']),
      abroad('descent', 'descent', 'A,2a', ['Steep way down', 'The road goes down steeply. 10% means that it falls 10 metres in every 100 metres.'], ['Ahamanuka cyane', 'Umuhanda uramanuka cyane. 10% bivuga ko umanuka metero 10 muri buri metero 100.']),
      abroad('narrow', 'narrow', 'A,4a', ['The road gets narrower', 'There is less space ahead for you and for those who come towards you.'], ['Umuhanda ugenda ufungana', 'Imbere hari umwanya muto kuri wowe no ku baguturutse imbere.']),
      abroad('bumps', 'bumps', 'A,7a', ['Uneven road', 'There are bumps or holes ahead, or the road is in bad condition.'], ['Umuhanda utaringaniye', 'Imbere hari utununga cyangwa ibinogo, cyangwa umuhanda umeze nabi.']),
      abroad('slippery', 'slippery', 'A,9', ['Slippery road', 'The tyres can lose their grip. Brake and steer gently.'], ['Umuhanda unyerera', 'Amapine ashobora kunyerera. Fata feri kandi ukate buhoro.']),
      abroad('rocks', 'rocks', 'A,11a', ['Falling rocks', 'Stones can fall from the hill, or already lie on the road.'], ['Amabuye ahanuka', 'Amabuye ashobora guhanuka ku musozi, cyangwa ari mu muhanda.']),
      abroad('two-way', 'twoway', 'A,23', ['Two-way traffic', 'From here, vehicles also come towards you on this road.'], ['Umuhanda w’ibyerekezo bibiri', 'Guhera aha, hari n’ibinyabiziga biguturuka imbere muri uyu muhanda.'])
    ],
    tips: [tip('94(2)', 'Outside built-up areas, a danger sign stands 150 to 200 metres before the danger.', 'Hanze y’insisiro, icyapa kiburira gishyirwa kuri metero 150 kugeza kuri 200 mbere y’icyago.'), tip('94(5)', 'In built-up areas it stands right beside the danger, so you have less time.', 'Mu nsisiro gishyirwa iruhande rw’ahari icyago, bityo ubona umwanya muto wo kwitegura.')] },
  { id: 'people', en: ['Danger: people and places', 'These signs warn you about people, animals and places where you may have to stop.'], rw: ['Icyago: abantu n’ahantu', 'Ibi byapa bikuburira ku bantu, amatungo n’ahantu ushobora gukenera guhagarara.'],
    cards: [
      abroad('walkers', 'walkers', 'A,12a', ['Pedestrian crossing ahead', 'People cross the road ahead. Slow down and be ready to stop.'], ['Imbere abanyamaguru barambuka', 'Imbere hari aho abantu bambukira. Gabanya umuvuduko witegure guhagarara.']),
      abroad('children', 'children', 'A,13', ['Children', 'Many children walk here, for example near a school. They can run onto the road.'], ['Abana', 'Hano hanyura abana benshi, urugero hafi y’ishuri. Bashobora kwiruka bajya mu muhanda.']),
      abroad('cyclist', 'cyclist', 'A,14', ['Bicycles', 'Cyclists often come onto the road or cross it here.'], ['Amagare', 'Hano abanyamagare bakunze kwinjira mu muhanda cyangwa kuwambuka.']),
      abroad('animals', 'animals', 'A,15a', ['Animals', 'Cows or other animals can cross the road here.'], ['Amatungo', 'Inka cyangwa andi matungo ashobora kwambuka umuhanda hano.']),
      law('works', 'works', '114(2)(a)', ['Road works', 'People are working on the road. Slow down and look for signs that show where to pass.'], ['Imirimo yo mu muhanda', 'Hari abantu bakora mu muhanda. Gabanya umuvuduko urebe ibyapa byerekana aho unyura.']),
      abroad('lights-ahead', 'lightsahead', 'A,17a', ['Traffic lights ahead', 'There are traffic lights ahead. They may be red when you arrive.'], ['Imbere hari amatara', 'Imbere hari amatara yo mu muhanda. Ushobora kugerayo yaka umutuku.']),
      abroad('ring-ahead', 'ringahead', 'A,22', ['Roundabout ahead', 'You are coming to a roundabout. Get ready to give way.'], ['Imbere hari ronpuwe', 'Ugiye kugera kuri ronpuwe. Itegure gutanga inzira.']),
      abroad('other', 'other', 'A,32', ['Another danger', 'There is a danger that has no picture of its own. A plate below can say what it is.'], ['Ikindi cyago', 'Hari icyago kidafite igishushanyo cyacyo. Icyapa cyo munsi gishobora kuvuga icyo ari cyo.']),
      law('plate', 'distance', '94(2)', ['A small plate below', 'It tells you more about the sign above it. Here the danger starts after 100 metres.'], ['Icyapa gito cyo munsi', 'Cyongera ibisobanuro ku cyapa kiri hejuru yacyo. Hano icyago gitangirira muri metero 100.'])
    ],
    tips: [tip('93(1)', 'A danger sign does not only inform you. It orders you to be careful and to change how you drive.', 'Icyapa kiburira ntikikumenyesha gusa. Kigutegeka kwitonda no guhindura uko utwara.')] },
  { id: 'closed', en: ['Forbidden: where you may not go', 'A red border means no. Look inside to see who or what is not allowed.'], rw: ['Birabujijwe: aho utemerewe kujya', 'Umuzenguruko utukura uvuga oya. Reba imbere mu cyapa urebe ibitemewe.'],
    cards: [
      law('no-entry', 'noentry', '114(2)(c)', ['No entry', 'No driver may go in from this side. Vehicles can still come out towards you.'], ['Ntihinjirwa', 'Nta muyobozi wemerewe kwinjirira hano. Ibinyabiziga bishobora gusohoka biguturutse imbere.']),
      law('closed', 'closed', '114(2)(d)', ['Closed both ways', 'No driver may use this road, in either direction.'], ['Harafunze mu byerekezo byombi', 'Nta muyobozi wemerewe kunyura muri uyu muhanda, mu byerekezo byombi.']),
      abroad('no-lorry', 'nolorry', 'C,3e', ['No lorries', 'Vehicles that carry goods may not go in.'], ['Amakamyo ntiyemerewe', 'Ibinyabiziga bitwara ibintu ntibyemerewe kwinjira.']),
      law('weight', 'weight', '68(1)', ['Highest weight', 'The vehicle and its load together may not weigh more than 5 tonnes.'], ['Uburemere ntarengwa', 'Ikinyabiziga hamwe n’ibyo gitwaye ntibigomba kurenza toni 5.']),
      abroad('height', 'height', 'C,6', ['Highest height', 'Vehicles higher than 3.5 metres may not pass. Count the load too.'], ['Ubuhagarike ntarengwa', 'Ibinyabiziga birengeje metero 3.5 z’ubuhagarike ntibyemerewe kunyura. Bara n’umuzigo.']),
      abroad('no-left', 'noleft', 'C,11a', ['No left turn', 'You may not turn left here.'], ['Ntukate ibumoso', 'Ntiwemerewe gukata ibumoso hano.']),
      abroad('no-right', 'noright', 'C,11b', ['No right turn', 'You may not turn right here.'], ['Ntukate iburyo', 'Ntiwemerewe gukata iburyo hano.']),
      abroad('no-u-turn', 'nouturn', 'C,12', ['No U-turn', 'You may not turn round and drive back here.'], ['Ntuhindukire', 'Ntiwemerewe guhindukira ngo usubire aho uvuye.'])
    ],
    tips: [tip('98', 'A ban or an order starts at the sign and ends at the next junction, on that side of the road.', 'Ikibujijwe cyangwa igitegetswe gitangirira ku cyapa kikarangirira ku masangano akurikira, kuri urwo ruhande rw’umuhanda.')] },
  { id: 'moving', en: ['Forbidden: speed, overtaking, parking', 'These signs also have a red border. The two signs about stopping are blue inside.'], rw: ['Birabujijwe: umuvuduko, kunyuranaho, guparika', 'Ibi byapa na byo bizengurutswe n’umutuku. Ibyapa bibiri bibuza guhagarara bifite ubururu imbere.'],
    cards: [
      law('limit', 'limit', '97(1)', ['Highest speed', 'You may not go faster than the number. Here it is 40 km/h.'], ['Umuvuduko ntarengwa', 'Ntugomba kurenza umubare wanditseho. Hano ni 40 km/h.']),
      law('overtake', 'overtake', '22(3)(a)', ['No overtaking', 'Do not overtake. The only exception is a vehicle with two wheels.'], ['Kunyuranaho birabujijwe', 'Ntunyure ku bindi binyabiziga. Icyemewe gusa ni icy’ibiziga bibiri.']),
      law('no-parking', 'nopark', '100', ['No parking', 'One red line. You may not park here.'], ['Guparika birabujijwe', 'Umurongo umwe utukura. Ntiwemerewe guhagarara umwanya munini hano.']),
      law('no-stopping', 'nostop', '100', ['No stopping and no parking', 'Two red lines that cross. Even a short stop to let someone out is forbidden.'], ['Guhagarara no guparika birabujijwe', 'Imirongo ibiri itukura inyuranamo. No guhagarara umwanya muto ngo umuntu avemo birabujijwe.']),
      abroad('no-horn', 'nohorn', 'C,15', ['No horn', 'Do not sound the horn, except to avoid an accident.'], ['Ihoni rirabujijwe', 'Ntuvuze ihoni, keretse wirinda impanuka.']),
      abroad('end', 'endall', 'C,17a', ['End of the bans', 'The bans for moving vehicles, such as a speed limit, end here.'], ['Iherezo ry’ibibujijwe', 'Ibyabuzwaga ibinyabiziga bigenda, nk’umuvuduko ntarengwa, birangirira hano.'])
    ],
    tips: [tip('97(3)', 'A plate below can add an exception or a limit. Always read it too.', 'Icyapa cyo munsi gishobora kongeraho irengayobora cyangwa umupaka. Buri gihe na cyo gisome.')] },
  { id: 'must', en: ['You must', 'Round and blue, with no red border. This is an order.'], rw: ['Ugomba', 'Uruziga rw’ubururu rutazengurutswe n’umutuku. Iri ni itegeko.'],
    cards: [
      law('ahead', 'ahead', '97(1)', ['Go straight ahead', 'You must drive the way the arrow points.'], ['Komeza imbere', 'Ugomba kugana aho akarangacyerekezo kareba.']),
      abroad('turn-right', 'turnright', 'D,1a', ['Turn right', 'You must turn right. The arrow can also point left.'], ['Kata iburyo', 'Ugomba gukata iburyo. Akarangacyerekezo gashobora no kureba ibumoso.']),
      law('pass-side', 'pass', '114(2)(b)', ['Pass on this side', 'Something blocks your part of the road. Pass where the arrow points.'], ['Nyura kuri uru ruhande', 'Hari ikibuza kunyura mu mwanya wawe. Nyura aho akarangacyerekezo kareba.']),
      abroad('ring', 'ringmust', 'D,3', ['Roundabout', 'Go round the way the arrows point: turn right to go in.'], ['Ronpuwe', 'Zenguruka ukurikije uturangacyerekezo: winjira ukatira iburyo.']),
      abroad('cycle', 'cyclemust', 'D,4', ['Cycle track', 'This track is for bicycles. Cars may not use it.'], ['Inzira y’amagare', 'Iyi nzira ni iy’amagare. Imodoka ntizemerewe kuyinyuramo.'])
    ],
    tips: [tip('97(1)', 'Do not mix them up: a red border forbids, blue without a red border orders.', 'Ntubyitiranye: umuzenguruko utukura urabuza, ubururu budafite umutuku burategeka.')] },
  { id: 'info', en: ['Information', 'These signs help you to find places and to know the road.'], rw: ['Ibyapa biyobora', 'Ibi byapa bigufasha kubona ahantu no kumenya umuhanda.'],
    cards: [
      abroad('parking', 'parkhere', 'E,14a', ['Parking', 'You may park here.'], ['Aho baparika', 'Wemerewe guparika hano.']),
      abroad('crossing', 'crosshere', 'E,12a', ['Pedestrian crossing', 'The crossing is right here. The triangle with a red border comes before it.'], ['Aho abanyamaguru bambukira', 'Ni hano nyir’izina bambukira. Mpandeshatu izengurutswe n’umutuku yo ibanziriza aho hantu.']),
      abroad('one-way', 'oneway', 'E,3a', ['One-way road', 'All vehicles on this road go the same way.'], ['Umuhanda w’icyerekezo kimwe', 'Ibinyabiziga byose biri muri uyu muhanda bigana mu cyerekezo kimwe.']),
      abroad('hospital', 'hospital', 'E,13a', ['Hospital', 'There is a hospital here. Drive carefully and make no noise you do not need.'], ['Ibitaro', 'Hano hari ibitaro. Twara witonze kandi wirinde urusaku rutari ngombwa.'])
    ],
    tips: [tip('103(2)', 'These signs stand where they help most, so not always at the same distance.', 'Ibi byapa bishyirwa aho bifasha kurusha ahandi, bityo intera ntihora ari imwe.')] },
  { id: 'lights', en: ['Traffic lights', 'Red is on top, yellow in the middle and green below.'], rw: ['Amatara yo mu muhanda', 'Umutuku uri hejuru, umuhondo hagati, icyatsi kibisi hasi.'],
    cards: [
      law('red', 'red', '104(1)(a)', ['Red', 'Stop. You may not pass the light.'], ['Umutuku', 'Hagarara. Birabujijwe kurenga itara.']),
      law('yellow', 'yellow', '104(1)(b)', ['Yellow', 'Stop before the line. Drive on only if you are too close to stop safely.'], ['Umuhondo', 'Hagarara mbere y’umurongo. Komeza gusa iyo uri hafi cyane ku buryo utahagarara nta byago.']),
      law('green', 'green', '104(1)(c)', ['Green', 'You may pass. First look if the road is clear.'], ['Icyatsi kibisi', 'Wemerewe gutambuka. Banza urebe ko nta kikubangamiye.']),
      law('green-arrow', 'redarrow', '104(3)', ['Red with a green arrow', 'You may go only where the arrow points. Give way to the other drivers and to pedestrians.'], ['Umutuku n’akarangacyerekezo k’icyatsi', 'Wemerewe kujya gusa aho akarangacyerekezo kareba. Tanga inzira ku bandi bayobozi n’abanyamaguru.']),
      law('flashing', 'flash', '107(1)', ['Flashing yellow', 'This is a dangerous place. You may pass, but be very careful.'], ['Umuhondo umyatsa', 'Aha ni ahantu habi. Wemerewe gutambuka, ariko witonze cyane.']),
      law('dark', 'dark', '104(6)', ['Lights that do not work', 'Follow the priority signs. If there are none, let vehicles from your right go first.'], ['Amatara adakora', 'Kurikiza ibyapa bigena utambuka mbere. Iyo bidahari, reka ibiturutse iburyo bwawe bibanze bitambuke.'])
    ],
    tips: [tip('91(2)', 'Traffic lights come before signs. At a green light you do not follow the STOP sign.', 'Amatara aruta ibyapa. Iyo haka icyatsi kibisi ntukurikiza icyapa cya STOP.'), tip('6(3)', 'A police officer who directs traffic comes before the lights and the signs.', 'Umupolisi uyobora ibinyabiziga aruta amatara n’ibyapa.', 'l2026')] }
];
// The topics that have a study lesson. cover is the picture on its button
export const LESSONS = { signs: { parts: SIGN_LESSON, cover: 'crosshere' } };
export const cardsOf = t => LESSONS[t].parts.flatMap(p => p.cards);

// Returns what is wrong with a card, in plain words. An empty list means it is good
export function cardProblems(c) {
  const bad = [], text = s => typeof s === 'string' && s.trim() === s && s.length > 0, good = a => LAWS[a?.law] && /^\d+( bis)?(\(\w+\))*$/.test(a.n || '');
  if (!/^study-[a-z0-9-]+$/.test(c.id || '')) bad.push('the id is missing or has strange letters');
  if (!PICTURES[c.picture]) bad.push('the picture does not exist');
  for (const l of ['en', 'rw']) if (!text(c[l]?.name) || !text(c[l]?.text)) bad.push(`${l}: a text is missing`);
  if (!!c.article === !!c.sign) bad.push('it needs an article of the law or a number in the convention, not both');
  if (c.article && !good(c.article)) bad.push('no article'); if (c.sign && !/^[A-H],\d+[a-z]?$/.test(c.sign)) bad.push('no sign number');
  if (!/^\d{4}-\d\d-\d\d$/.test(c.checkedOn || '')) bad.push('no good date'); if (c.reviewedBy !== null && !text(c.reviewedBy)) bad.push('reviewedBy must be null or a name');
  return bad;
}
