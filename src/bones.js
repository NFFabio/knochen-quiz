// Knochen-Datenbank für das Knochen-Quiz.
// f = Bekanntheit 0 (kaum jemand kennt ihn) … 4 (kennt jeder).
// t = Tags (Regionen/Eigenschaften), m = Regex auf Mesh-Namen im Modell (ohne _L/_R).
// g = true → Sammelbegriff (wird als Antwort erkannt, aber nicht abgefragt).

const R = s => new RegExp('^(' + s + ')$');
const RIB = n => `${n}_rib`;
const ALLRIBS = ['First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth','Eleventh','Twelfth'].map(RIB).join('|');

export const BONES = [
  // Hirnschädel
  { id:'frontal',  de:['Stirnbein'], la:['Os frontale'], en:['frontal bone'], f:3, t:'kopf hirn unpaar', m:R('Frontal_bone') },
  { id:'parietal', de:['Scheitelbein'], la:['Os parietale'], en:['parietal bone'], f:2, t:'kopf hirn', m:R('Parietal_bone') },
  { id:'occipital',de:['Hinterhauptsbein','Hinterhauptbein','Hinterhauptknochen'], la:['Os occipitale'], en:['occipital bone'], f:2, t:'kopf hirn unpaar', m:R('Occipital_bone') },
  { id:'temporal', de:['Schläfenbein'], la:['Os temporale'], en:['temporal bone'], f:2, t:'kopf hirn', m:R('Temporal_bone') },
  { id:'sphenoid', de:['Keilbein','Wespenbein','Keilbein des Schädels'], la:['Os sphenoidale'], en:['sphenoid bone','sphenoid'], f:1, t:'kopf hirn unpaar', m:R('Sphenoid_bone') },
  { id:'ethmoid',  de:['Siebbein'], la:['Os ethmoidale'], en:['ethmoid bone','ethmoid'], f:1, t:'kopf hirn unpaar', m:R('Ethmoid_bone') },
  // Gesichtsschädel
  { id:'mandible', de:['Unterkiefer','Unterkieferknochen','Kiefer','Kieferknochen'], la:['Mandibula'], en:['mandible','jaw','jawbone','lower jaw'], f:4, t:'kopf gesicht unpaar', m:R('Mandible') },
  { id:'maxilla',  de:['Oberkiefer','Oberkieferknochen'], la:['Maxilla'], en:['maxilla','upper jaw'], f:3, t:'kopf gesicht', m:R('Maxilla') },
  { id:'zygomatic',de:['Jochbein','Wangenbein','Jochbeinknochen'], la:['Os zygomaticum'], en:['zygomatic bone','cheekbone','cheek bone'], f:3, t:'kopf gesicht', m:R('Zygomatic_bone') },
  { id:'nasal',    de:['Nasenbein','Nasenknochen'], la:['Os nasale'], en:['nasal bone'], f:3, t:'kopf gesicht', m:R('Nasal_bone') },
  { id:'lacrimal', de:['Tränenbein'], la:['Os lacrimale'], en:['lacrimal bone'], f:1, t:'kopf gesicht', m:R('Lacrimal_bone') },
  { id:'palatine', de:['Gaumenbein'], la:['Os palatinum'], en:['palatine bone'], f:1, t:'kopf gesicht', m:R('Palatine_bone') },
  { id:'vomer',    de:['Pflugscharbein'], la:['Vomer'], en:['vomer'], f:0, t:'kopf gesicht unpaar', m:R('Vomer') },
  { id:'concha',   de:['Untere Nasenmuschel','Nasenmuschel'], la:['Concha nasalis inferior'], en:['inferior nasal concha','nasal concha'], f:0, t:'kopf gesicht', m:R('Inferior_nasal_concha_bone') },
  // Ohr & Hals
  { id:'malleus',  de:['Hammer'], la:['Malleus'], en:['hammer'], f:2, t:'kopf ohr', m:R('Malleus') },
  { id:'incus',    de:['Amboss','Amboß'], la:['Incus'], en:['anvil'], f:2, t:'kopf ohr', m:R('Incus') },
  { id:'stapes',   de:['Steigbügel'], la:['Stapes'], en:['stirrup'], f:2, t:'kopf ohr', m:R('Stapes') },
  { id:'ossicles', de:['Gehörknöchelchen','Gehörknochen'], la:['Ossicula auditus'], en:['ossicles','auditory ossicles','ear bones'], f:2, t:'kopf ohr', g:true, m:R('Malleus|Incus|Stapes') },
  { id:'hyoid',    de:['Zungenbein'], la:['Os hyoideum'], en:['hyoid bone','hyoid'], f:1, t:'hals unpaar', m:R('Hyoid_bone') },
  // Wirbelsäule
  { id:'atlas',    de:['Atlas','Erster Halswirbel','C1'], la:['Atlas','Vertebra cervicalis prima'], en:['atlas','first cervical vertebra'], f:1, t:'ws hals unpaar', m:R('Atlas_C1') },
  { id:'axis',     de:['Axis','Zweiter Halswirbel','Dreher','C2'], la:['Axis','Vertebra cervicalis secunda'], en:['axis','second cervical vertebra'], f:1, t:'ws hals unpaar', m:R('Axis_C2') },
  { id:'cervical', de:['Halswirbel'], la:['Vertebra cervicalis','Vertebrae cervicales'], en:['cervical vertebra','cervical vertebrae'], f:3, t:'ws hals', g:true, m:R('Atlas_C1|Axis_C2|Vertebra_C[3-7]') },
  { id:'thoracic', de:['Brustwirbel'], la:['Vertebra thoracica','Vertebrae thoracicae'], en:['thoracic vertebra','thoracic vertebrae'], f:3, t:'ws thorax', g:true, m:R('Vertebra_T\\d+') },
  { id:'lumbar',   de:['Lendenwirbel'], la:['Vertebra lumbalis','Vertebrae lumbales'], en:['lumbar vertebra','lumbar vertebrae'], f:3, t:'ws', g:true, m:R('Vertebra_L\\d') },
  { id:'vertebra', de:['Wirbel','Wirbelknochen','Wirbelkörper'], la:['Vertebra','Vertebrae'], en:['vertebra','vertebrae','spine bone'], f:4, t:'ws hals thorax', g:true, m:R('Atlas_C1|Axis_C2|Vertebra_.*') },
  { id:'sacrum',   de:['Kreuzbein'], la:['Os sacrum','Sacrum'], en:['sacrum'], f:3, t:'ws becken unpaar', m:R('Sacrum') },
  { id:'coccyx',   de:['Steißbein','Steissbein'], la:['Os coccygis','Coccyx'], en:['coccyx','tailbone','tail bone'], f:4, t:'ws becken unpaar', m:R('Coccyx') },
  // Brustkorb
  { id:'sternum',  de:['Brustbein'], la:['Sternum'], en:['sternum','breastbone','breast bone'], f:4, t:'thorax unpaar st', m:R('Manubrium_of_sternum|Body_of_sternum|Xiphoid_process') },
  { id:'manubrium',de:['Handgriff','Brustbeinhandgriff','Handgriff des Brustbeins'], la:['Manubrium sterni','Manubrium'], en:['manubrium'], f:0, t:'thorax unpaar', m:R('Manubrium_of_sternum') },
  { id:'xiphoid',  de:['Schwertfortsatz'], la:['Processus xiphoideus'], en:['xiphoid process','xiphoid'], f:1, t:'thorax unpaar', m:R('Xiphoid_process') },
  { id:'rib',      de:['Rippe','Rippen','Rippenknochen'], la:['Costa','Costae'], en:['rib','ribs'], f:4, t:'thorax st', g:true, m:R(ALLRIBS) },
  { id:'firstrib', de:['Erste Rippe'], la:['Costa prima'], en:['first rib'], f:2, t:'thorax st', m:R(RIB('First')) },
  { id:'truerib',  de:['Echte Rippe','Echte Rippen'], la:['Costae verae','Costa vera'], en:['true rib','true ribs'], f:1, t:'thorax st', g:true, m:R(['First','Second','Third','Fourth','Fifth','Sixth','Seventh'].map(RIB).join('|')) },
  { id:'falserib', de:['Falsche Rippe','Falsche Rippen'], la:['Costae spuriae','Costa spuria'], en:['false rib','false ribs'], f:1, t:'thorax', g:true, m:R(['Eighth','Ninth','Tenth','Eleventh','Twelfth'].map(RIB).join('|')) },
  { id:'floatrib', de:['Freie Rippe','Fliegende Rippe','Freie Rippen'], la:['Costae fluctuantes','Costa fluctuans'], en:['floating rib','floating ribs'], f:1, t:'thorax', g:true, m:R(RIB('Eleventh') + '|' + RIB('Twelfth')) },
  // Schultergürtel & Arm
  { id:'clavicle', de:['Schlüsselbein'], la:['Clavicula'], en:['clavicle','collarbone','collar bone'], f:4, t:'arm st', m:R('Clavicle') },
  { id:'scapula',  de:['Schulterblatt'], la:['Scapula'], en:['scapula','shoulder blade'], f:4, t:'arm', m:R('Scapula') },
  { id:'humerus',  de:['Oberarmknochen','Oberarm'], la:['Humerus'], en:['humerus','upper arm bone'], f:4, t:'arm', m:R('Humerus') },
  { id:'ulna',     de:['Elle'], la:['Ulna'], en:['ulna'], f:3, t:'arm', m:R('Ulna') },
  { id:'radius',   de:['Speiche'], la:['Radius'], en:['radius'], f:3, t:'arm', m:R('Radius') },
  // Hand
  { id:'scaphoid', de:['Kahnbein','Kahnbein der Hand'], la:['Os scaphoideum'], en:['scaphoid','scaphoid bone'], f:1, t:'hand', m:R('Scaphoid_bone') },
  { id:'lunate',   de:['Mondbein'], la:['Os lunatum'], en:['lunate','lunate bone'], f:0, t:'hand', m:R('Lunate_bone') },
  { id:'triquetrum',de:['Dreiecksbein'], la:['Os triquetrum'], en:['triquetrum','triquetral bone'], f:0, t:'hand', m:R('Triquetrum_bone') },
  { id:'pisiform', de:['Erbsenbein'], la:['Os pisiforme'], en:['pisiform','pisiform bone'], f:0, t:'hand', m:R('Pisiform_bone') },
  { id:'trapezium',de:['Großes Vieleckbein'], la:['Os trapezium'], en:['trapezium'], f:0, t:'hand', m:R('Trapezium_bone') },
  { id:'trapezoid',de:['Kleines Vieleckbein'], la:['Os trapezoideum'], en:['trapezoid','trapezoid bone'], f:0, t:'hand', m:R('Trapezoid_bone') },
  { id:'capitate', de:['Kopfbein'], la:['Os capitatum'], en:['capitate','capitate bone'], f:0, t:'hand', m:R('Capitate_bone') },
  { id:'hamate',   de:['Hakenbein'], la:['Os hamatum'], en:['hamate','hamate bone'], f:0, t:'hand', m:R('Hamate_bone') },
  { id:'carpals',  de:['Handwurzelknochen','Handwurzel'], la:['Ossa carpi','Os carpale'], en:['carpal','carpals','carpal bone','carpal bones','wrist bone'], f:2, t:'hand', g:true, m:R('(Scaphoid|Lunate|Triquetrum|Pisiform|Trapezium|Trapezoid|Capitate|Hamate)_bone') },
  { id:'metacarp', de:['Mittelhandknochen','Mittelhand'], la:['Os metacarpale','Ossa metacarpi','Ossa metacarpalia'], en:['metacarpal','metacarpals','metacarpal bone'], f:2, t:'hand', g:true, m:R('.*_metacarpal_bone') },
  { id:'fingers',  de:['Fingerknochen','Fingerglied','Fingerglieder','Phalanx','Phalangen'], la:['Phalanx','Phalanges','Ossa digitorum manus'], en:['phalanx','phalanges','finger bone','finger bones'], f:3, t:'hand', g:true, m:R('.*phalanx_of_.*_of_hand') },
  // Becken & Bein
  { id:'hip',      de:['Hüftbein','Hüftknochen','Beckenknochen','Becken','Beckenschaufel'], la:['Os coxae'], en:['hip bone','hipbone','pelvis','coxal bone','pelvic bone'], f:3, t:'becken fem', m:R('Hip_bone') },
  { id:'ilium',    de:['Darmbein'], la:['Os ilium','Ilium'], en:['ilium'], f:2, t:'becken fem', m:R('Hip_bone') },
  { id:'ischium',  de:['Sitzbein'], la:['Os ischii','Ischium'], en:['ischium'], f:2, t:'becken fem', m:R('Hip_bone') },
  { id:'pubis',    de:['Schambein'], la:['Os pubis','Pubis'], en:['pubis','pubic bone'], f:2, t:'becken fem', m:R('Hip_bone') },
  { id:'femur',    de:['Oberschenkelknochen','Oberschenkel'], la:['Femur','Os femoris'], en:['femur','thigh bone','thighbone'], f:4, t:'bein', m:R('Femur') },
  { id:'patella',  de:['Kniescheibe'], la:['Patella'], en:['patella','kneecap','knee cap'], f:4, t:'bein fem', m:R('Patella') },
  { id:'tibia',    de:['Schienbein'], la:['Tibia'], en:['tibia','shinbone','shin bone'], f:4, t:'bein fem', m:R('Tibia') },
  { id:'fibula',   de:['Wadenbein'], la:['Fibula'], en:['fibula','calf bone'], f:3, t:'bein', m:R('Fibula') },
  // Fuß
  { id:'talus',    de:['Sprungbein'], la:['Talus'], en:['talus','ankle bone','astragalus'], f:1, t:'fuss', m:R('Talus') },
  { id:'calcaneus',de:['Fersenbein'], la:['Calcaneus'], en:['calcaneus','heel bone'], f:2, t:'fuss', m:R('Calcaneus') },
  { id:'navicular',de:['Kahnbein','Kahnbein des Fußes'], la:['Os naviculare'], en:['navicular','navicular bone'], f:1, t:'fuss', m:R('Navicular_bone') },
  { id:'cuboid',   de:['Würfelbein'], la:['Os cuboideum'], en:['cuboid','cuboid bone'], f:0, t:'fuss', m:R('Cuboid_bone') },
  { id:'cuneiform',de:['Keilbein','Keilbeine','Keilbein des Fußes'], la:['Os cuneiforme','Ossa cuneiformia'], en:['cuneiform','cuneiforms','cuneiform bone'], f:0, t:'fuss', m:R('(Medial|Intermediate|Lateral)_cuneiform_bone') },
  { id:'tarsals',  de:['Fußwurzelknochen','Fußwurzel'], la:['Ossa tarsi','Os tarsale'], en:['tarsal','tarsals','tarsal bone'], f:2, t:'fuss', g:true, m:R('Talus|Calcaneus|Navicular_bone|Cuboid_bone|(Medial|Intermediate|Lateral)_cuneiform_bone') },
  { id:'metatars', de:['Mittelfußknochen','Mittelfuß'], la:['Os metatarsale','Ossa metatarsi','Ossa metatarsalia'], en:['metatarsal','metatarsals','metatarsal bone'], f:2, t:'fuss', g:true, m:R('.*_metatarsal_bone') },
  { id:'toes',     de:['Zehenknochen','Zehenglied','Zehenglieder','Phalanx','Phalangen'], la:['Phalanx','Phalanges','Ossa digitorum pedis'], en:['phalanx','phalanges','toe bone','toe bones'], f:3, t:'fuss', g:true, m:R('.*phalanx_of_.*_of_foot') },
  { id:'sesamoid', de:['Sesambein','Sesambeine','Sesamknochen'], la:['Os sesamoideum','Ossa sesamoidea'], en:['sesamoid','sesamoid bone','sesamoid bones'], f:0, t:'fuss', m:R('Sesamoid_bones_of_foot') },
];

// Teile im Modell, die keine Antwort sind (fürs Erkunden beschriftet)
export const EXTRA = [
  { re: /tooth|incisor|canine|premolar/i, de: 'Zahn', la: 'Dens' },
  { re: /^Costal_cartilage/, de: 'Rippenknorpel', la: 'Cartilago costalis' },
];

// Begriffe, die keine einzelnen Knochen sind
export const VAGUE = {
  'schaedel': 'Der Schädel besteht aus über 20 Knochen – nenn einen davon!',
  'skull': 'Der Schädel besteht aus über 20 Knochen – nenn einen davon!',
  'cranium': 'Der Schädel besteht aus über 20 Knochen – nenn einen davon!',
  'wirbelsaeule': 'Die Wirbelsäule ist eine ganze Kette – nenn ein Glied davon!',
  'brustkorb': 'Der Brustkorb ist ein Verbund – nenn einen Teil!',
  'zahn': 'Zähne sind keine Knochen 😉', 'zaehne': 'Zähne sind keine Knochen 😉', 'tooth': 'Zähne sind keine Knochen 😉',
  'knorpel': 'Knorpel zählt nicht – gesucht sind Knochen.',
  'hand': 'Die Hand hat 27 Knochen – welcher?', 'fuss': 'Der Fuß hat 26 Knochen – welcher?',
  'arm': 'Welcher Knochen im Arm?', 'bein': 'Welcher Knochen im Bein?',
  'knie': 'Das Knie ist ein Gelenk – welcher Knochen gehört dazu?',
  'schulter': 'Die Schulter ist ein Gelenk – welcher Knochen?',
};
