// Branching 5-Act Chamber Drama Narrative Graph
// Every node specifies:
// - act: 'act1' | 'act2' | 'act3' | 'act4' | 'act5'
// - scene: asset filename in /assets/ (menu_room.png is NEVER used here)
// - speaker: 'narrator' | 'arthur' | 'elena' | 'mercer' | 'tomasz'
// - text: { en, tr }
// - sfx?: 'paper' | 'pen' | 'heartbeat' | 'door'
// - next?: nodeId | 'DOSSIER' | (state) => nodeId
// - choices?: Array<{ text: {en, tr}, condition?: (state) => boolean, effect?: (state) => partialState, next: nodeId | (state) => nodeId, critical?: boolean }>

export const INITIAL_ROOM_STATE = {
  tomaszResolve: 30,
  roomHostility: 10,
  cluesFound: {
    disposal409: false,
    elenaLedger: false,
    clauseNine: false,
  },
  usedElenaSecret: false,
  signedEarly: false,
};

export const STORY_NODES = {
  // =========================================================================
  // ACT I — THE FORMALITY (table_wide.png)
  // =========================================================================
  act1_open: {
    act: 'act1',
    scene: 'table_wide.png',
    speaker: 'narrator',
    sfx: 'door',
    text: {
      en: 'The lock clicks shut behind you. Four pairs of eyes lift from the table—not with malice, only with the tired courtesy of people kept waiting in a cold corridor.',
      tr: 'Kilit arkandan kapanıyor. Masadan dört çift göz kalkıyor—düşmanlıkla değil, soğuk bir koridorda gereğinden fazla bekletilmiş insanların yorgun nezaketiyle.',
    },
    next: 'act1_arthur1',
  },
  act1_arthur1: {
    act: 'act1',
    scene: 'table_wide.png',
    speaker: 'arthur',
    sfx: 'paper',
    text: {
      en: 'Thank you for coming promptly. We know the curfew bell is twenty minutes off, so we’ve already reviewed the summary. Only the fifth line remains blank.',
      tr: 'Vaktinde geldiğiniz için teşekkürler. Sokağa çıkma çanına yirmi dakika kaldığını biliyoruz, o yüzden özeti önceden inceledik. Yalnızca beşinci satır boş kaldı.',
    },
    next: 'act1_elena1',
  },
  act1_elena1: {
    act: 'act1',
    scene: 'table_wide.png',
    speaker: 'elena',
    text: {
      en: 'My daughter’s fever broke just before I left. Please—none of us asked to be drawn tonight. If we sign, we can all be home before the patrol sweeps the bridge.',
      tr: 'Evden çıkmadan hemen önce kızımın ateşi yeni düştü. Lütfen—bu gece kurada çıkmayı hiçbirimiz istemedik. İmzalarsak devriye köprüyü kapatmadan hepimiz eve yetişiriz.',
    },
    next: 'act1_mercer1',
  },
  act1_mercer1: {
    act: 'act1',
    scene: 'table_wide.png',
    speaker: 'mercer',
    text: {
      en: 'Dr. Lindqvist admitted she opened the dispensary vault. The facts are not in dispute, only the paperwork. Here—take my pen.',
      tr: 'Dr. Lindqvist ecza deposunu açtığını kendisi kabul etti. Tartışılan bir olgu yok, yalnızca evrak işi. Buyurun—kalemimi alın.',
    },
    next: 'act1_tomasz_glance',
  },
  act1_tomasz_glance: {
    act: 'act1',
    scene: 'table_wide.png',
    speaker: 'narrator',
    text: {
      en: 'At the far right, the youngest member—Tomasz—has not looked up since you sat down. His glass of water is untouched. The voting sheet sits before you, four names already dry in dark ink.',
      tr: 'En sağdaki en genç üye—Tomasz—oturduğundan beri başını kaldırmadı. Su bardağına dokunulmamış. Oylama kâğıdı önünde duruyor; dört imza koyu mürekkeple çoktan kurumuş.',
    },
    choices: [
      {
        text: {
          en: '“Before I sign anything, I want the full dossier on the table.”',
          tr: '“Hiçbir şeye imza atmadan önce dosyanın tamamını masada görmek istiyorum.”',
        },
        effect: (s) => ({ roomHostility: s.roomHostility + 10, tomaszResolve: s.tomaszResolve + 5 }),
        next: 'act1_ask_dossier',
      },
      {
        text: {
          en: '“Why hasn’t anyone asked Tomasz what he thinks?”',
          tr: '“Kimse neden Tomasz’ın ne düşündüğünü sormadı?”',
        },
        effect: (s) => ({ roomHostility: s.roomHostility + 12, tomaszResolve: s.tomaszResolve + 10 }),
        next: 'act1_ask_tomasz',
      },
      {
        text: {
          en: 'Take Dr. Mercer’s pen and sign the fifth line without delay.',
          tr: 'Dr. Mercer’ın kalemini al ve gecikmeden beşinci satırı imzala.',
        },
        effect: () => ({ signedEarly: true }),
        next: 'ending_unanimity_prelude',
      },
    ],
  },
  act1_ask_tomasz: {
    act: 'act1',
    scene: 'table_wide.png',
    speaker: 'tomasz',
    text: {
      en: 'I—I already signed. The Directorate sent the audit, and Dr. Mercer explained the shortage. There’s nothing left for me to say.',
      tr: 'Ben—ben zaten imzaladım. Merkez denetim raporunu yollamış, Dr. Mercer da stok açığını anlattı. Söyleyecek başka bir şeyim yok.',
    },
    next: 'act1_ask_dossier',
  },
  act1_ask_dossier: {
    act: 'act1',
    scene: 'table_wide.png',
    speaker: 'arthur',
    sfx: 'paper',
    text: {
      en: 'A small, patient sigh escapes Arthur. He slides a battered folder, a heavy clinic key, and the stamped slips across the scarred wood toward you. “Take two minutes, then. Just remember the bell.”',
      tr: 'Arthur’un dudaklarından sabırlı, küçük bir iç çekiş dökülüyor. Yıpranmış dosyayı, ağır bir klinik anahtarını ve mühürlü kâğıtları çizik tahtanın üzerinden sana doğru itiyor. “İki dakikanızı alın öyleyse. Sadece çanı unutmayın.”',
    },
    next: 'DOSSIER',
  },

  // =========================================================================
  // ACT III — TWO VISES: ELENA (elena_plea.png) -> MERCER (mercer_cold.png)
  // =========================================================================
  act3_return_table: {
    act: 'act3',
    scene: 'elena_plea.png',
    speaker: 'narrator',
    sfx: 'paper',
    text: {
      en: 'You close the folder. Across the wood, Elena leans forward until the lamplight cuts hard across the hollows beneath her eyes. Her polite mask is already gone.',
      tr: 'Dosyayı kapatıyorsun. Masanın karşısında Elena öne eğiliyor; lambanın ışığı gözlerinin altındaki çukurları sertçe kesiyor. Kibar maskesi çoktan düşmüş.',
    },
    next: 'act3_elena_plea',
  },
  act3_elena_plea: {
    act: 'act3',
    scene: 'elena_plea.png',
    speaker: 'elena',
    text: {
      en: 'You’re going to stall us, aren’t you? Listen to me—if this panel fails to reach unanimity, the Directorate penalizes the whole district’s winter ration. Will you burn my daughter’s bread just to keep your own hands clean?',
      tr: 'Bizi oyalayacaksın, değil mi? Dinle beni—bu kurul oy birliğine varamazsa Merkez bütün bölgenin kışlık erzağını cezalandırır. Kendi elini temiz tutmak için benim kızımın ekmeğini mi yakacaksın?',
    },
    choices: [
      {
        condition: (s) => s.cluesFound.disposal409,
        text: {
          en: '“Look at Disposal Log 409, Elena. Those vials were scheduled to be burned in eleven days. Nobody stole from your daughter.”',
          tr: '“409 numaralı imha kaydına bak, Elena. O şişeler on bir gün sonra yakılacaktı. Kimse kızının hakkını çalmadı.”',
        },
        effect: (s) => ({ tomaszResolve: s.tomaszResolve + 18, roomHostility: s.roomHostility + 10 }),
        next: 'act3_elena_409',
      },
      {
        condition: (s) => s.cluesFound.elenaLedger,
        critical: true,
        text: {
          en: 'Slide the old patient ledger into the light: “Two winters ago, Mara broke the registry to save your daughter’s life. Are you really going to sign her away?”',
          tr: 'Eski hasta defterini ışığın altına it: “İki kış önce Mara senin kızını kurtarmak için kaydı çiğnedi. Şimdi gerçekten onu mu harcayacaksın?”',
        },
        effect: (s) => ({
          usedElenaSecret: true,
          roomHostility: s.roomHostility + 32,
          tomaszResolve: s.tomaszResolve - 10,
        }),
        next: 'act3_elena_secret_used',
      },
      {
        text: {
          en: '“I’m not trying to be a saint, Elena. I just refuse to sign a sentence built on panic.”',
          tr: '“Aziz olmaya çalışmıyorum, Elena. Yalnızca panikle kurulmuş bir hükme imza atmayı reddediyorum.”',
        },
        effect: (s) => ({ tomaszResolve: s.tomaszResolve + 10, roomHostility: s.roomHostility + 12 }),
        next: 'act3_elena_calm',
      },
      {
        text: {
          en: '“You’re willing to condemn an innocent doctor out of cowardice. Look at what you’re doing.”',
          tr: '“Korkaklığınız yüzünden masum bir doktoru harcamaya hazırsınız. Ne yaptığınıza bir bakın.”',
        },
        effect: (s) => ({ tomaszResolve: s.tomaszResolve - 15, roomHostility: s.roomHostility + 26 }),
        next: 'act3_elena_angry',
      },
    ],
  },
  act3_elena_409: {
    act: 'act3',
    scene: 'elena_plea.png',
    speaker: 'elena',
    text: {
      en: 'She blinks—a brief flicker of shock—then hardens again. “It doesn’t matter whether they were expiring! The Directorate doesn’t care about dates. They care whether District Four obeys.”',
      tr: 'Gözlerini kırpıştırıyor—kısa bir şok titremesi—sonra yeniden katılaşıyor. “Tarihlerinin geçip geçmemesi kimin umurunda! Merkez tarihlere bakmaz. 4. Bölge’nin itaat edip etmediğine bakar.”',
    },
    next: 'act3_mercer_enter',
  },
  act3_elena_secret_used: {
    act: 'act3',
    scene: 'elena_plea.png',
    speaker: 'narrator',
    sfx: 'heartbeat',
    text: {
      en: 'The color drains from Elena’s face. Beside her, Arthur goes very still, his pen hovering a millimeter above the official minutes. “Why would you say that in front of them?” Elena whispers, her voice breaking into ash.',
      tr: 'Elena’nın yüzünden bütün kan çekiliyor. Yanında Arthur donup kalıyor; kalemi resmî tutanağın bir milimetre üzerinde asılı duruyor. “Bunu onların önünde neden söyledin?” diye fısıldıyor Elena, sesi küle dönerek.',
    },
    next: 'act3_mercer_enter',
  },
  act3_elena_calm: {
    act: 'act3',
    scene: 'elena_plea.png',
    speaker: 'elena',
    text: {
      en: '“Panic?” Her fingers whiten against the table edge. “Easy to call it panic when you’re only feeding yourself.”',
      tr: '“Panik mi?” Parmakları masanın kenarında bembeyaz kesiliyor. “Yalnızca kendi karnını doyururken buna panik demek kolay.”',
    },
    next: 'act3_mercer_enter',
  },
  act3_elena_angry: {
    act: 'act3',
    scene: 'elena_plea.png',
    speaker: 'elena',
    text: {
      en: 'Elena recoils as if struck, and at the end of the table Tomasz shrinks deeper into his collar. “Don’t you dare preach to me from that chair,” she hisses.',
      tr: 'Elena tokat yemiş gibi geri çekiliyor; masanın ucunda Tomasz yakasının içine daha da gömülüyor. “O sandalyeden bana vaaz vermeye kalkma,” diye tıslıyor.',
    },
    next: 'act3_mercer_enter',
  },

  act3_mercer_enter: {
    act: 'act3',
    scene: 'mercer_cold.png',
    speaker: 'mercer',
    text: {
      en: 'Dr. Mercer folds his hands with quiet precision. Half his face lies in ink shadow. “Let us lower the temperature. Elena speaks from fear, which is forgivable. I speak from arithmetic, which is unavoidable.”',
      tr: 'Dr. Mercer ellerini kusursuz bir sükûnetle birleştiriyor. Yüzünün yarısı derin mürekkep gölgesinde. “Sesi biraz alçaltalım. Elena korkuyla konuşuyor, bu anlaşılır. Ben ise kaçınılmaz olan aritmetikle konuşuyorum.”',
    },
    next: 'act3_mercer_logic',
  },
  act3_mercer_logic: {
    act: 'act3',
    scene: 'mercer_cold.png',
    speaker: 'mercer',
    text: {
      en: '“A siege survives on deterrence, not charity. If one physician decides which borders count, tomorrow a quartermaster decides who eats. We are not punishing Mara Lindqvist because she is wicked. We are removing an exception so four thousand people survive until April.”',
      tr: '“Bir kuşatma merhametle değil, caydırıcılıkla ayakta kalır. Bugün bir doktor hangi sınırın geçerli olduğuna karar verirse, yarın bir depo memuru kimin yemek yiyeceğine karar verir. Mara Lindqvist’i kötü olduğu için cezalandırmıyoruz. Dört bin kişi nisana sağ çıksın diye bir istisnayı ortadan kaldırıyoruz.”',
    },
    choices: [
      {
        condition: (s) => s.cluesFound.disposal409,
        text: {
          en: '“Your arithmetic is fraudulent, Doctor. Batch 409 was already slated for the furnace. You’re defending a theater of obedience.”',
          tr: '“Aritmetiğiniz sahte, Doktor. 409 numaralı parti zaten fırına gidecekti. Siz yalnızca bir itaat tiyatrosunu savunuyorsunuz.”',
        },
        effect: (s) => ({ tomaszResolve: s.tomaszResolve + 15, roomHostility: s.roomHostility + 15 }),
        next: 'act3_mercer_reply_sharp',
      },
      {
        condition: (s) => s.cluesFound.clauseNine,
        text: {
          en: '“You’re calm because of Clause 9. You already know you can throw me out if I stand alone.”',
          tr: '“Madde 9 yüzünden bu kadar sakinsiniz. Yalnız kalırsam beni kapı dışarı edebileceğinizi zaten biliyorsunuz.”',
        },
        effect: (s) => ({ tomaszResolve: s.tomaszResolve + 12, roomHostility: s.roomHostility + 18 }),
        next: 'act3_mercer_reply_clause',
      },
      {
        text: {
          en: '“Every atrocity in history has sounded just as reasonable from a warm chair.”',
          tr: '“Tarihteki her zulüm, sıcak bir sandalyeden tıpkı böyle makul duyulmuştur.”',
        },
        effect: (s) => ({ tomaszResolve: s.tomaszResolve - 8, roomHostility: s.roomHostility + 22 }),
        next: 'act3_mercer_reply_cold',
      },
      {
        text: {
          en: '“Even if you believe that, look at Tomasz. None of us actually believe she deserves exile.”',
          tr: '“Siz buna inansanız bile Tomasz’a bakın. Aslında hiçbirimiz onun sürgünü hak ettiğine inanmıyoruz.”',
        },
        effect: (s) => ({ tomaszResolve: s.tomaszResolve + 14, roomHostility: s.roomHostility + 10 }),
        next: 'act3_mercer_reply_cold',
      },
    ],
  },
  act3_mercer_reply_sharp: {
    act: 'act3',
    scene: 'mercer_cold.png',
    speaker: 'mercer',
    text: {
      en: 'A faint, almost sorrowful smile touches his mouth. “Theater is what keeps the walls standing when the mortar has rotted. You know that as well as I do.”',
      tr: 'Dudaklarına belli belirsiz, neredeyse kederli bir gülümseme konuyor. “Harç çürüdüğünde duvarları ayakta tutan şey tiyatrodur. Bunu en az benim kadar iyi biliyorsunuz.”',
    },
    next: 'act4_confrontation',
  },
  act3_mercer_reply_clause: {
    act: 'act3',
    scene: 'mercer_cold.png',
    speaker: 'mercer',
    text: {
      en: 'He does not deny it. “The charter was written by people who understood human vanity. One conscience is a footnote. Two is a crisis.”',
      tr: 'İnkâr etmiyor. “Yönetmeliği insan kibrini iyi tanıyanlar yazdı. Tek bir vicdan dipnottur. İkisi krizdir.”',
    },
    next: 'act4_confrontation',
  },
  act3_mercer_reply_cold: {
    act: 'act3',
    scene: 'mercer_cold.png',
    speaker: 'mercer',
    text: {
      en: '“Speeches are cheap inside Room 14. Outside that door, it is four degrees below freezing. Sign, or tell us how you intend to feed the district.”',
      tr: '“Oda 14’ün içinde büyük sözler ucuzdur. O kapının dışında hava sıfırın altında dört derece. Ya imzalayın ya da bölgeyi nasıl doyuracağınızı söyleyin.”',
    },
    next: 'act4_confrontation',
  },

  // =========================================================================
  // ACT IV — THE WEIGHT OF THE ROOM (confrontation_tense.png -> tomasz_doubt.png)
  // =========================================================================
  act4_confrontation: {
    act: 'act4',
    scene: 'confrontation_tense.png',
    speaker: 'narrator',
    sfx: 'heartbeat',
    text: {
      en: 'The bulb overhead hums. Behind the four figures, their shadows stretch upward across the cracked plaster—tall, motionless, heavier than flesh. Arthur taps the voting sheet with one dry knuckle.',
      tr: 'Tepedeki ampul uğulduyor. Dört figürün ardında gölgeleri çatlak sıvaya doğru devleşerek uzuyor—uzun, hareketsiz, etten kemikten daha ağır. Arthur kuru parmak boğumuyla oylama kâğıdına vuruyor.',
    },
    next: 'act4_arthur_pressure',
  },
  act4_arthur_pressure: {
    act: 'act4',
    scene: 'confrontation_tense.png',
    speaker: 'arthur',
    text: {
      en: '“Six minutes to the bell. We are four ordinary citizens who have already shouldered our share of an ugly evening. Do not make us stay here for your vanity.”',
      tr: '“Çana altı dakika kaldı. Çirkin bir akşamın payına düşeni çoktan üstlenmiş dört sıradan vatandaşız. Sırf kendi gururunuz için bizi burada tutmayın.”',
    },
    next: 'act4_notice_tomasz',
  },
  act4_notice_tomasz: {
    act: 'act4',
    scene: 'tomasz_doubt.png',
    speaker: 'narrator',
    text: {
      en: 'Then you see it. Beneath the narrow cone of light, Tomasz’s fingertips are trembling against the edge of his signed sheet. He is staring at his own name as though someone else had forged it.',
      tr: 'Sonra onu görüyorsun. Dar ışık konisinin altında, Tomasz’ın parmak uçları imzaladığı kâğıdın kenarında titriyor. Kendi adına, sanki bir başkası taklit etmiş gibi bakıyor.',
    },
    next: 'act4_tomasz_whisper',
  },
  act4_tomasz_whisper: {
    act: 'act4',
    scene: 'tomasz_doubt.png',
    speaker: 'tomasz',
    text: {
      en: '“I signed before you even sat down,” he murmurs, barely audible over the rain. “Dr. Mercer said it was already settled. If I cross it out now… they’ll remember my name at the registry office.”',
      tr: '“Sen daha oturmadan imzaladım,” diye mırıldanıyor, yağmurun sesini zar zor aşarak. “Dr. Mercer işin zaten bittiğini söyledi. Şimdi üzerini çizersem… nüfus dairesinde adımı unutmazlar.”',
    },
    choices: [
      {
        text: {
          en: 'Speak softly, without judgment: “I’m terrified too, Tomasz. Nobody in this room is brave. Just look at what we’re actually signing—not at them.”',
          tr: 'Yargılamadan, alçak sesle konuş: “Ben de çok korkuyorum, Tomasz. Bu odada kimse cesur değil. Onlara değil, gerçekten neye imza attığımıza bak.”',
        },
        effect: (s) => ({ tomaszResolve: s.tomaszResolve + 30 }),
        next: 'act4_tomasz_empathy',
      },
      {
        condition: (s) => s.cluesFound.disposal409,
        text: {
          en: 'Place Disposal Log 409 quietly beside his hand: “Those vials were going to be burned anyway. You didn’t sign to save the district. You signed because they rushed you.”',
          tr: '409 numaralı imha kaydını sessizce elinin yanına bırak: “O ilaçlar zaten yakılacaktı. Bölgeyi kurtarmak için değil, seni aceleye getirdikleri için imzaladın.”',
        },
        effect: (s) => ({ tomaszResolve: s.tomaszResolve + 35 }),
        next: 'act4_tomasz_evidence',
      },
      {
        text: {
          en: 'Raise your voice across the table: “Have some spine, Tomasz! If you stay silent now, you’re no better than Mercer!”',
          tr: 'Masanın karşısına sesini yükselt: “Biraz omurgan olsun, Tomasz! Şimdi susarsan Mercer’dan hiçbir farkın kalmaz!”',
        },
        effect: (s) => ({ tomaszResolve: s.tomaszResolve - 30, roomHostility: s.roomHostility + 22 }),
        next: 'act4_tomasz_crushed',
      },
      {
        text: {
          en: 'Say nothing. Let the silence between the two of you hold.',
          tr: 'Hiçbir şey söyleme. İkinizin arasındaki sessizliğin ağırlaşmasına izin ver.',
        },
        effect: (s) => ({ tomaszResolve: s.tomaszResolve + 5 }),
        next: 'act4_tomasz_silence',
      },
    ],
  },
  act4_tomasz_empathy: {
    act: 'act4',
    scene: 'tomasz_doubt.png',
    speaker: 'tomasz',
    text: {
      en: 'He looks up at you for the first time all night. The dread in his eyes does not vanish—but it stops looking like obedience. His fingers close slowly around the fountain pen.',
      tr: 'Bütün gece ilk kez başını kaldırıp yüzüne bakıyor. Gözlerindeki dehşet kaybolmuyor—ama artık itaate benzemiyor. Parmakları yavaşça dolma kalemin etrafında kapanıyor.',
    },
    next: 'act5_final_vote',
  },
  act4_tomasz_evidence: {
    act: 'act4',
    scene: 'tomasz_doubt.png',
    speaker: 'tomasz',
    sfx: 'paper',
    text: {
      en: 'His eyes trace the incineration date twice. “They never showed me this page,” he breathes. A thin tremor passes through his jaw. “They only showed me the cover.”',
      tr: 'Gözleri imha tarihini iki kez okuyor. “Bana bu sayfayı hiç göstermediler,” diye soluyor. Çenesinden ince bir titreme geçiyor. “Yalnızca kapağı gösterdiler.”',
    },
    next: 'act5_final_vote',
  },
  act4_tomasz_crushed: {
    act: 'act4',
    scene: 'tomasz_doubt.png',
    speaker: 'tomasz',
    text: {
      en: 'Tomasz flinches as though struck by cold water. He pulls his hands off the table and folds them tightly in his lap. Whatever fragile door had opened between you slams shut.',
      tr: 'Tomasz yüzüne soğuk su çarpılmış gibi irkiliyor. Ellerini masadan çekip dizlerinin arasına sıkıca saklıyor. İkinizin arasında aralanan o kırılgan kapı sertçe kapanıyor.',
    },
    next: 'act5_final_vote',
  },
  act4_tomasz_silence: {
    act: 'act4',
    scene: 'tomasz_doubt.png',
    speaker: 'narrator',
    text: {
      en: 'Seconds tick away in the hollow room. Tomasz stares at the ink until his breathing steadies, caught halfway between fear of them and fear of himself.',
      tr: 'Boş odada saniyeler ilerliyor. Tomasz soluğu düzelene kadar mürekkebe bakıyor; onlardan duyduğu korkuyla kendinden duyduğu korkunun tam ortasında asılı.',
    },
    next: 'act5_final_vote',
  },

  // =========================================================================
  // ACT V — THE FINAL VOTE (final_empty.png -> Ending Screen)
  // =========================================================================
  act5_final_vote: {
    act: 'act5',
    scene: 'final_empty.png',
    speaker: 'mercer',
    text: {
      en: '“The curfew bell will ring in three minutes,” Dr. Mercer says, his voice level as glass. “The fifth line is waiting. Decide.”',
      tr: '“Sokağa çıkma çanı üç dakikaya çalacak,” diyor Dr. Mercer, sesi cam kadar düz. “Beşinci satır bekliyor. Karar verin.”',
    },
    choices: [
      {
        text: {
          en: 'Refuse to sign. Push the voting sheet back across the table.',
          tr: 'İmzalamayı reddet. Oylama kâğıdını masanın karşısına geri it.',
        },
        sfx: 'paper',
        next: (s) => {
          if (s.usedElenaSecret) return 'ENDING:coerced_mercy';
          if (s.tomaszResolve >= 55) return 'ENDING:fracture';
          return 'ENDING:clause_nine';
        },
      },
      {
        text: {
          en: 'Pick up the pen and sign your name beneath the other four.',
          tr: 'Kalemi eline al ve diğer dört imzanın altına adını yaz.',
        },
        sfx: 'pen',
        next: 'ending_unanimity_prelude',
      },
    ],
  },
  ending_unanimity_prelude: {
    act: 'act5',
    scene: 'final_empty.png',
    speaker: 'narrator',
    sfx: 'pen',
    text: {
      en: 'Ink meets paper. Five signatures. Unanimous. Within sixty seconds, the chairs are pushed back and the heavy oak door stands open to the rain.',
      tr: 'Mürekkep kâğıtla buluşuyor. Beş imza. Oy birliği. Altmış saniye içinde sandalyeler geriye itiliyor ve ağır meşe kapı yağmura açılıyor.',
    },
    next: 'ENDING:unanimity',
  },
};
