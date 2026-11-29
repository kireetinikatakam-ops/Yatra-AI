import { QuickPhrase, ResponsibleTourismPillar } from '../types';

export const PRESET_QUICK_PHRASES: QuickPhrase[] = [
  // Directions & Transit
  {
    id: 'dir-1',
    category: 'Directions',
    english: 'Excuse me, where is the nearest restroom?',
    iconName: 'MapPin',
    contextNote: 'Essential for walking tours and historic districts.',
  },
  {
    id: 'dir-2',
    category: 'Directions',
    english: 'How do I get to the nearest metro or train station?',
    iconName: 'Navigation',
    contextNote: 'Use when navigating public transit systems.',
  },
  {
    id: 'dir-3',
    category: 'Directions',
    english: 'Please take me to this address.',
    iconName: 'Car',
    contextNote: 'Show to auto-rickshaw or taxi drivers.',
  },
  {
    id: 'dir-4',
    category: 'Directions',
    english: 'Please stop here, thank you.',
    iconName: 'MapPin',
    contextNote: 'Polite way to ask driver to pull over.',
  },
  {
    id: 'dir-5',
    category: 'Directions',
    english: 'Is this the right way to the main monument?',
    iconName: 'Compass',
    contextNote: 'Confirming walking routes with locals.',
  },

  // Prices & Shopping
  {
    id: 'price-1',
    category: 'Prices & Shopping',
    english: 'How much does this cost?',
    iconName: 'Tag',
    contextNote: 'Standard price inquiry at local markets and stalls.',
  },
  {
    id: 'price-2',
    category: 'Prices & Shopping',
    english: 'Can you offer a small discount for this?',
    iconName: 'Percent',
    contextNote: 'Respectful negotiation in traditional bazaars.',
  },
  {
    id: 'price-3',
    category: 'Prices & Shopping',
    english: 'Do you accept card or digital payment?',
    iconName: 'CreditCard',
    contextNote: 'Checking payment method before purchasing.',
  },
  {
    id: 'price-4',
    category: 'Prices & Shopping',
    english: 'Could I please have the bill or receipt?',
    iconName: 'Receipt',
    contextNote: 'At restaurants, cafes, and artisan shops.',
  },
  {
    id: 'price-5',
    category: 'Prices & Shopping',
    english: 'I am just browsing, thank you.',
    iconName: 'Eye',
    contextNote: 'Polite decline to eager market vendors.',
  },

  // Assistance & Emergency
  {
    id: 'assist-1',
    category: 'Assistance & Emergency',
    english: 'Excuse me, could you please help me?',
    iconName: 'HelpCircle',
    contextNote: 'Courteous opener when asking anyone for guidance.',
  },
  {
    id: 'assist-2',
    category: 'Assistance & Emergency',
    english: 'I am lost. Can you point where this is on the map?',
    iconName: 'Map',
    contextNote: 'Helps locals orient your route quickly.',
  },
  {
    id: 'assist-3',
    category: 'Assistance & Emergency',
    english: 'Where is the nearest pharmacy or medical clinic?',
    iconName: 'PlusSquare',
    contextNote: 'Crucial in case of sudden illness or blister care.',
  },
  {
    id: 'assist-4',
    category: 'Assistance & Emergency',
    english: 'Please call an ambulance or the police.',
    iconName: 'AlertTriangle',
    contextNote: 'Emergency phrase for urgent safety incidents.',
  },

  // Dining & Food
  {
    id: 'food-1',
    category: 'Dining & Food',
    english: 'Is this dish completely vegetarian?',
    iconName: 'Utensils',
    contextNote: 'Vital for dietary preferences and religious dietary needs.',
  },
  {
    id: 'food-2',
    category: 'Dining & Food',
    english: 'Please make it mild and not too spicy.',
    iconName: 'Flame',
    contextNote: 'Ensure the seasoning matches your spice tolerance.',
  },
  {
    id: 'food-3',
    category: 'Dining & Food',
    english: 'Could I please have one bottle of sealed drinking water?',
    iconName: 'Droplets',
    contextNote: 'Health safety when dining in street markets.',
  },
  {
    id: 'food-4',
    category: 'Dining & Food',
    english: 'What is your most recommended local specialty here?',
    iconName: 'Sparkles',
    contextNote: 'Unlocks authentic regional recipes.',
  },
  {
    id: 'food-5',
    category: 'Dining & Food',
    english: 'The food was absolutely delicious! Thank you.',
    iconName: 'Heart',
    contextNote: 'Warm compliment deeply appreciated by local cooks.',
  },

  // Courtesies
  {
    id: 'court-1',
    category: 'Courtesies',
    english: 'Hello, how are you today?',
    iconName: 'Smile',
    contextNote: 'Universal warm greeting.',
  },
  {
    id: 'court-2',
    category: 'Courtesies',
    english: 'Thank you very much for your kind help.',
    iconName: 'Heart',
    contextNote: 'Expresses genuine gratitude to residents.',
  },
  {
    id: 'court-3',
    category: 'Courtesies',
    english: 'Excuse me / I am very sorry.',
    iconName: 'MessageSquare',
    contextNote: 'Apologizing when bumping into someone or getting attention.',
  },
  {
    id: 'court-4',
    category: 'Courtesies',
    english: 'Do you speak English?',
    iconName: 'Globe',
    contextNote: 'Polite inquiry before continuing in English.',
  },
  {
    id: 'court-5',
    category: 'Courtesies',
    english: 'Goodbye, have a wonderful day!',
    iconName: 'Hand',
    contextNote: 'Respectful parting phrase.',
  },
];

// Offline pre-baked translations for the curated destinations for instant zero-latency responses
export const CURATED_TRANSLATIONS: Record<string, Record<string, { localText: string; phonetic: string; meaning: string; etiquetteTip: string }>> = {
  // Hindi (Jaipur, Varanasi, India)
  'hi-IN': {
    'dir-1': {
      localText: 'माफ़ कीजिए, सबसे नज़दीकी शौचालय कहाँ है?',
      phonetic: 'Maaf kijiye, sabse nazdeeki shauchalay kahan hai?',
      meaning: 'Excuse me, where is the nearest restroom / toilet?',
      etiquetteTip: 'Say "Maaf kijiye" (excuse me) with polite tone. Public restrooms at metro stations are cleanest.',
    },
    'dir-2': {
      localText: 'नज़दीकी मेट्रो या रेलवे स्टेशन कैसे पहुँचें?',
      phonetic: 'Nazdeeki metro ya railway station kaise pahunchein?',
      meaning: 'How do I reach the nearest metro or train station?',
      etiquetteTip: 'Locals are very helpful; show your station name on phone if in doubt.',
    },
    'dir-3': {
      localText: 'कृपया मुझे इस पते पर ले चलिए।',
      phonetic: 'Kripya mujhe is pate par le chaliye.',
      meaning: 'Please take me to this address.',
      etiquetteTip: 'Agree on the meter or fixed price before entering the auto-rickshaw.',
    },
    'dir-4': {
      localText: 'यहाँ रोक दीजिए, धन्यवाद।',
      phonetic: 'Yahan rok dijiye, dhanyavaad.',
      meaning: 'Please stop here, thank you.',
      etiquetteTip: 'Say it a few meters before your desired gate or alley entrance.',
    },
    'dir-5': {
      localText: 'क्या यह मुख्य स्मारक का सही रास्ता है?',
      phonetic: 'Kya yeh mukhya smarak ka sahi raasta hai?',
      meaning: 'Is this the right way to the main monument?',
      etiquetteTip: 'Point gently with open palm rather than a single finger.',
    },
    'price-1': {
      localText: 'यह कितने का है?',
      phonetic: 'Yeh kitne ka hai?',
      meaning: 'How much does this cost?',
      etiquetteTip: 'Standard inquiry. In street markets, smiling creates instant rapport.',
    },
    'price-2': {
      localText: 'क्या आप इसमें थोड़ा कम कर सकते हैं?',
      phonetic: 'Kya aap ismein thoda kam kar sakte hain?',
      meaning: 'Can you lower the price slightly / give a small discount?',
      etiquetteTip: 'Bargaining is polite and customary in bazaars, but avoid aggressive lowballing.',
    },
    'price-3': {
      localText: 'क्या आप ऑनलाइन या कार्ड पेमेंट लेते हैं?',
      phonetic: 'Kya aap online ya card payment lete hain?',
      meaning: 'Do you accept UPI / card payment?',
      etiquetteTip: 'Most small vendors accept UPI QR codes (GPay/PhonePe), but carry small cash notes.',
    },
    'price-4': {
      localText: 'कृपया बिल दे दीजिए।',
      phonetic: 'Kripya bill de dijiye.',
      meaning: 'Please give me the bill.',
      etiquetteTip: 'A standard request at cafes and heritage dining halls.',
    },
    'price-5': {
      localText: 'मैं सिर्फ़ देख रहा हूँ, धन्यवाद।',
      phonetic: 'Main sirf dekh raha hoon, dhanyavaad.',
      meaning: 'I am just looking, thank you.',
      etiquetteTip: 'A polite, polite way to walk out of high-pressure souvenir shops.',
    },
    'assist-1': {
      localText: 'माफ़ कीजिए, क्या आप मेरी मदद कर सकते हैं?',
      phonetic: 'Maaf kijiye, kya aap meri madad kar sakte hain?',
      meaning: 'Excuse me, can you please help me?',
      etiquetteTip: 'Joining hands in the "Namaste" gesture adds immense cultural warmth.',
    },
    'assist-2': {
      localText: 'मैं रास्ता भूल गया हूँ। क्या नक्शे पर दिखा सकते हैं?',
      phonetic: 'Main raasta bhool gaya hoon. Kya nakshe par dikha sakte hain?',
      meaning: 'I am lost. Could you show me on the map?',
      etiquetteTip: 'Turn your screen brightness up so locals can easily point out landmarks.',
    },
    'assist-3': {
      localText: 'सबसे नज़दीकी दवाई की दुकान या अस्पताल कहाँ है?',
      phonetic: 'Sabse nazdeeki dawai ki dukan ya aspatal kahan hai?',
      meaning: 'Where is the nearest medical store (chemist) or hospital?',
      etiquetteTip: 'Pharmacies are locally called "Chemist shops" and are ubiquitous.',
    },
    'assist-4': {
      localText: 'कृपया एम्बुलेंस या पुलिस को फ़ोन कीजिए!',
      phonetic: 'Kripya ambulance ya police ko phone kijiye!',
      meaning: 'Please call an ambulance or police!',
      etiquetteTip: 'Emergency national helpline is 112 across India.',
    },
    'food-1': {
      localText: 'क्या यह खाना पूरी तरह शाकाहारी है?',
      phonetic: 'Kya yeh khana poori tarah shakahari hai?',
      meaning: 'Is this food completely pure vegetarian?',
      etiquetteTip: 'Look for the green dot symbol on menus indicating certified vegetarian.',
    },
    'food-2': {
      localText: 'कृपया मिर्च कम रखिएगा।',
      phonetic: 'Kripya mirch kam rakhiyega.',
      meaning: 'Please make it with mild chili / not too spicy.',
      etiquetteTip: 'Essential for delicate stomachs; repeat "Kam mirch" (less chili) with a smile.',
    },
    'food-3': {
      localText: 'कृपया एक बोतल सीलबंद पीने का पानी दीजिए।',
      phonetic: 'Kripya ek bottle seal-band peene ka paani dijiye.',
      meaning: 'Please give me one sealed bottle of mineral drinking water.',
      etiquetteTip: 'Always check that the plastic neck cap seal is intact before drinking.',
    },
    'food-4': {
      localText: 'यहाँ की सबसे ख़ास डिश कौन सी है?',
      phonetic: 'Yahan ki sabse khaas dish kaun si hai?',
      meaning: 'What is the most famous specialty dish here?',
      etiquetteTip: 'Servers love this question and will bring you authentic heritage dishes.',
    },
    'food-5': {
      localText: 'खाना बहुत स्वादिष्ट था! बहुत धन्यवाद।',
      phonetic: 'Khana bahut swadisht tha! Bahut dhanyavaad.',
      meaning: 'The food was delicious! Thank you so much.',
      etiquetteTip: 'Complimenting the cook or dhaba owner brings genuine smiles and hospitality.',
    },
    'court-1': {
      localText: 'नमस्ते! आप कैसे हैं?',
      phonetic: 'Namaste! Aap kaise hain?',
      meaning: 'Hello! How are you?',
      etiquetteTip: 'Fold hands near chest in Namaste gesture; universal sign of honor across India.',
    },
    'court-2': {
      localText: 'आपकी मदद के लिए बहुत-बहुत धन्यवाद।',
      phonetic: 'Aapki madad ke liye bahut-bahut dhanyavaad.',
      meaning: 'Thank you very much for your kind help.',
      etiquetteTip: '"Dhanyavaad" or "Shukriya" are both warmly understood.',
    },
    'court-3': {
      localText: 'माफ़ कीजिए।',
      phonetic: 'Maaf kijiye.',
      meaning: 'Excuse me / I am sorry.',
      etiquetteTip: 'If your feet accidentally touch someone or their book/shoes, say this promptly.',
    },
    'court-4': {
      localText: 'क्या आप अंग्रेज़ी बोलते हैं?',
      phonetic: 'Kya aap angrezi bolte hain?',
      meaning: 'Do you speak English?',
      etiquetteTip: 'Many urban and tourist area residents speak conversational English.',
    },
    'court-5': {
      localText: 'फिर मिलेंगे, आपका दिन शुभ हो!',
      phonetic: 'Phir milenge, aapka din shubh ho!',
      meaning: 'Goodbye, see you again, have a good day!',
      etiquetteTip: '"Phir milenge" literally means "We will meet again" — warm and poetic.',
    },
  },

  // Japanese (Kyoto, Japan)
  'ja-JP': {
    'dir-1': {
      localText: 'すみません、一番近いトイレはどこですか？',
      phonetic: 'Sumimasen, ichiban chikai toire wa doko desu ka?',
      meaning: 'Excuse me, where is the nearest restroom?',
      etiquetteTip: 'Bow your head slightly when saying "Sumimasen". Convenience stores (combini) also have clean public restrooms.',
    },
    'dir-2': {
      localText: '一番近い駅にはどう行けばいいですか？',
      phonetic: 'Ichiban chikai eki ni wa dō ikeba ii desu ka?',
      meaning: 'How do I get to the nearest train station?',
      etiquetteTip: 'Look for station signs marked with "駅" (Eki).',
    },
    'dir-3': {
      localText: 'この住所までお願いします。',
      phonetic: 'Kono jūsho made onegai shimasu.',
      meaning: 'Please take me to this address.',
      etiquetteTip: 'Show your smartphone map. Taxi doors in Japan open and close automatically; never pull the handle yourself.',
    },
    'dir-4': {
      localText: 'ここで降ろしてください、ありがとうございます。',
      phonetic: 'Koko de oroshite kudasai, arigatō gozaimasu.',
      meaning: 'Please let me off here, thank you.',
      etiquetteTip: 'Saying "Arigatō gozaimasu" as you step out is standard courteous practice.',
    },
    'dir-5': {
      localText: 'この道は神社／お寺への正しい道ですか？',
      phonetic: 'Kono michi wa jinja / otera e no tadashii michi desu ka?',
      meaning: 'Is this the correct way to the shrine / temple?',
      etiquetteTip: 'Jinja = Shinto Shrine, Otera = Buddhist Temple.',
    },
    'price-1': {
      localText: 'これはいくらですか？',
      phonetic: 'Kore wa ikura desu ka?',
      meaning: 'How much is this?',
      etiquetteTip: 'Prices in Japan are fixed; prices on tags usually state tax included (税込 Zeikomi).',
    },
    'price-2': {
      localText: '少し安くなりますか？',
      phonetic: 'Sukoshi yasuku narimasu ka?',
      meaning: 'Can this be made slightly cheaper?',
      etiquetteTip: 'Bargaining is generally NOT practiced in Japan except at flea markets (kotto-ichi).',
    },
    'price-3': {
      localText: 'カードや電子マネーは使えますか？',
      phonetic: 'Kādo ya denshi manē wa tsukaemasu ka?',
      meaning: 'Can I use a credit card or IC card (Suica/Pasmo)?',
      etiquetteTip: 'IC transit cards (ICOCA / Suica) are widely accepted even at vending machines and small shops.',
    },
    'price-4': {
      localText: 'お会計をお願いします。',
      phonetic: 'O-kaikei o onegai shimasu.',
      meaning: 'Check/bill please.',
      etiquetteTip: 'Cross your index fingers in an "X" gesture across the table if the waiter is far away.',
    },
    'price-5': {
      localText: '見ているだけです、ありがとうございます。',
      phonetic: 'Mite iru dake desu, arigatō gozaimasu.',
      meaning: 'I am just looking, thank you.',
      etiquetteTip: 'Polite way to tell department store attendants you are browsing peacefully.',
    },
    'assist-1': {
      localText: 'すみません、手伝っていただけますか？',
      phonetic: 'Sumimasen, tetsudatte itadakemasu ka?',
      meaning: 'Excuse me, could you please help me?',
      etiquetteTip: 'Polite honorific phrasing that encourages warm community assistance.',
    },
    'assist-2': {
      localText: '道に迷いました。地図で教えていただけますか？',
      phonetic: 'Michi ni mayoimashita. Chizu de oshiete itadakemasu ka?',
      meaning: 'I am lost. Could you show me on the map?',
      etiquetteTip: 'Locals will often walk you directly to the street corner to ensure you don\'t get lost.',
    },
    'assist-3': {
      localText: '一番近い薬局はどこですか？',
      phonetic: 'Ichiban chikai yakkyoku wa doko desu ka?',
      meaning: 'Where is the nearest drugstore / pharmacy?',
      etiquetteTip: 'Japanese drugstores (e.g. Matsumoto Kiyoshi) are marked with "薬" (medicine).',
    },
    'assist-4': {
      localText: '救急車（または警察）を呼んでください！',
      phonetic: 'Kyūkyūsha (matawa keisatsu) o yonde kudasai!',
      meaning: 'Please call an ambulance (or police)!',
      etiquetteTip: 'Police is 110, Ambulance/Fire is 119 in Japan.',
    },
    'food-1': {
      localText: 'これはベジタリアン料理ですか？（肉や魚は入っていませんか？）',
      phonetic: 'Kore wa bejitarian ryōri desu ka? (Niku ya sakana wa haitte imasen ka?)',
      meaning: 'Is this vegetarian? (Does it contain meat, fish, or dashi broth?)',
      etiquetteTip: 'Note: Traditional Japanese soup broth (dashi) often contains bonito fish flakes.',
    },
    'food-2': {
      localText: '辛くないようにお願いします。',
      phonetic: 'Karakunai yō ni onegai shimasu.',
      meaning: 'Please make it non-spicy.',
      etiquetteTip: 'Standard Japanese food is rarely chili-spicy, but helpful for ramen and curries.',
    },
    'food-3': {
      localText: 'お水を一杯いただけますか？',
      phonetic: 'O-mizu o ippai itadakemasu ka?',
      meaning: 'May I have a glass of water please?',
      etiquetteTip: 'In Japanese restaurants, chilled drinking water or green tea is complimentary and safe from tap.',
    },
    'food-4': {
      localText: 'おすすめの料理は何ですか？',
      phonetic: 'Osusume no ryōri wa nan desu ka?',
      meaning: 'What is your recommended dish?',
      etiquetteTip: '"Osusume" is the magic word in Japan to receive seasonal delicacies.',
    },
    'food-5': {
      localText: 'ごちそうさまでした！とても美味しかったです。',
      phonetic: 'Gochisōsama deshita! Totemo oishikatta desu.',
      meaning: 'Thank you for the delicious meal! (Traditional post-meal blessing)',
      etiquetteTip: 'Say this to the chef or cashier with a slight bow when exiting. Tipping is not done in Japan.',
    },
    'court-1': {
      localText: 'こんにちは！',
      phonetic: 'Konnichiwa!',
      meaning: 'Hello / Good afternoon!',
      etiquetteTip: 'Used from late morning until sunset. Bow head slightly.',
    },
    'court-2': {
      localText: 'どうもありがとうございます。',
      phonetic: 'Dōmo arigatō gozaimasu.',
      meaning: 'Thank you very much.',
      etiquetteTip: 'Adding "Dōmo" and "gozaimasu" elevates the respect level.',
    },
    'court-3': {
      localText: 'すみません。',
      phonetic: 'Sumimasen.',
      meaning: 'Excuse me / Sorry.',
      etiquetteTip: 'The most versatile phrase in Japan: means "Excuse me", "Sorry", and "Thank you for the trouble".',
    },
    'court-4': {
      localText: '英語を話せますか？',
      phonetic: 'Eigo o hanasemasu ka?',
      meaning: 'Can you speak English?',
      etiquetteTip: 'Speak slowly and clearly if they say "Sukoshi" (a little bit).',
    },
    'court-5': {
      localText: 'さようなら、良い一日を！',
      phonetic: 'Sayōnara, yoi ichinichi o!',
      meaning: 'Goodbye, have a great day!',
      etiquetteTip: 'Warm and friendly parting.',
    },
  },

  // Italian (Rome, Italy)
  'it-IT': {
    'dir-1': {
      localText: 'Scusi, dov’è il bagno più vicino?',
      phonetic: 'SKOO-zee, doh-VEH eel BAHN-yoh pyoo vee-CHEE-noh?',
      meaning: 'Excuse me, where is the nearest restroom?',
      etiquetteTip: 'Order a quick €1 espresso at any bar to politely use their customer restroom.',
    },
    'dir-2': {
      localText: 'Come arrivo alla stazione della metropolitana più vicina?',
      phonetic: 'KOH-meh ah-REE-voh AHL-lah stah-TSYOH-neh DEL-lah meh-troh-poh-lee-TAH-nah pyoo vee-CHEE-nah?',
      meaning: 'How do I get to the nearest metro station?',
      etiquetteTip: 'Metro stations are marked with a prominent white "M" on a red square sign.',
    },
    'dir-3': {
      localText: 'Per favore, mi porti a questo indirizzo.',
      phonetic: 'Pehr fah-VOH-reh, mee POHR-tee ah KWEHS-toh een-dee-REET-tsoh.',
      meaning: 'Please take me to this address.',
      etiquetteTip: 'Make sure the official white Rome taxi has the meter turned on.',
    },
    'dir-4': {
      localText: 'Si fermi qui, grazie.',
      phonetic: 'See FEHR-mee kwee, GRAHT-syeh.',
      meaning: 'Please stop here, thank you.',
      etiquetteTip: 'Clear and polite instructions for drivers.',
    },
    'dir-5': {
      localText: 'È questa la strada giusta per il Colosseo / centro?',
      phonetic: 'Eh KWEHS-tah lah STRAH-dah JOOS-tah pehr eel koh-lohs-SEH-oh?',
      meaning: 'Is this the right street to the monument / center?',
      etiquetteTip: 'Romans are expressive with hand gestures and love directing visitors.',
    },
    'price-1': {
      localText: 'Quanto costa questo?',
      phonetic: 'KWAHN-toh KOH-stah KWEHS-toh?',
      meaning: 'How much does this cost?',
      etiquetteTip: 'Check if prices include VAT (IVA inclusa).',
    },
    'price-2': {
      localText: 'È possibile fare un piccolo sconto?',
      phonetic: 'Eh pohs-SEE-bee-leh FAH-reh oon PEEK-koh-loh SKOHN-toh?',
      meaning: 'Is it possible to give a small discount?',
      etiquetteTip: 'Acceptable at open flea markets like Porta Portese, but not in regular boutiques.',
    },
    'price-3': {
      localText: 'Accettate la carta o bancomat?',
      phonetic: 'Ah-chet-TAH-teh lah KAHR-tah oh BAHN-koh-maht?',
      meaning: 'Do you accept card or electronic payment?',
      etiquetteTip: 'By Italian law, all merchants must accept electronic payments, though small stalls appreciate cash for under €5.',
    },
    'price-4': {
      localText: 'Il conto, per favore.',
      phonetic: 'Eel KOHN-toh, pehr fah-VOH-reh.',
      meaning: 'The bill / check, please.',
      etiquetteTip: 'Italian waiters will never rush you or bring the bill until you explicitly ask.',
    },
    'price-5': {
      localText: 'Sto solo dando un’occhiata, grazie.',
      phonetic: 'Stoh SOH-loh DAHN-doh oon ohk-KYAH-tah, GRAHT-syeh.',
      meaning: 'I am just looking around, thank you.',
      etiquetteTip: 'Polite response to boutique shopkeepers.',
    },
    'assist-1': {
      localText: 'Scusi, mi può aiutare, per favore?',
      phonetic: 'SKOO-zee, mee pwoh eye-oo-TAH-reh, pehr fah-VOH-reh?',
      meaning: 'Excuse me, could you help me, please?',
      etiquetteTip: 'Always start with "Scusi" (formal) rather than "Scusa" (informal).',
    },
    'assist-2': {
      localText: 'Mi sono perso. Può indicarmelo sulla mappa?',
      phonetic: 'Mee SOH-noh PEHR-soh. Pwoh een-dee-KAHR-meh-loh SOOL-lah MAHP-pah?',
      meaning: 'I am lost. Could you point it out on the map?',
      etiquetteTip: 'Romans will gladly orient you by landmark (piazza, basilica, fountain).',
    },
    'assist-3': {
      localText: 'Dov’è la farmacia più vicina?',
      phonetic: 'Doh-VEH lah fahr-mah-CHEE-ah pyoo vee-CHEE-nah?',
      meaning: 'Where is the nearest pharmacy?',
      etiquetteTip: 'Pharmacies are easily identified by illuminated glowing green crosses.',
    },
    'assist-4': {
      localText: 'Per favore, chiami un’ambulanza o la polizia!',
      phonetic: 'Pehr fah-VOH-reh, KYAH-mee oon ahm-boo-LAHN-tsah oh lah poh-lee-TSEE-ah!',
      meaning: 'Please call an ambulance or police!',
      etiquetteTip: 'Pan-European emergency number 112 connects to police, ambulance, and fire services.',
    },
    'food-1': {
      localText: 'Questo piatto è vegetariano? Non mangio carne né pesce.',
      phonetic: 'KWEHS-toh PYAHT-toh eh veh-jeh-tah-RYAH-noh? Nohn MAHN-joh KAHR-neh neh PEH-sheh.',
      meaning: 'Is this dish vegetarian? I do not eat meat or fish.',
      etiquetteTip: 'Traditional pasta like Cacio e Pepe or Penne all’Arrabbiata are naturally meatless.',
    },
    'food-2': {
      localText: 'Non troppo piccante, per favore.',
      phonetic: 'Nohn TROHP-poh peek-KAHN-teh, pehr fah-VOH-reh.',
      meaning: 'Not too spicy, please.',
      etiquetteTip: 'Most Roman dishes are not spicy, except for Arrabbiata sauce which contains chili flakes.',
    },
    'food-3': {
      localText: 'Una bottiglia d’acqua naturale, per favore.',
      phonetic: 'OO-nah boht-TEEL-yah DAHK-wah nah-too-RAH-leh, pehr fah-VOH-reh.',
      meaning: 'A bottle of still water, please.',
      etiquetteTip: '"Naturale" = still water, "Frizzante / gassata" = sparkling water.',
    },
    'food-4': {
      localText: 'Qual è la specialità della casa?',
      phonetic: 'Kwahl eh lah speh-chah-lee-TAH DEL-lah KAH-zah?',
      meaning: 'What is the house specialty?',
      etiquetteTip: 'Italian trattorias take immense pride in their house pasta and seasonal artichokes.',
    },
    'food-5': {
      localText: 'Era tutto squisito! Complimenti allo chef.',
      phonetic: 'EH-rah TOOT-toh skwee-ZEE-toh! Kohm-plee-MEN-tee AHL-loh shehf.',
      meaning: 'Everything was exquisite! Compliments to the chef.',
      etiquetteTip: 'A heartfelt compliment that delights the kitchen staff.',
    },
    'court-1': {
      localText: 'Buongiorno! Come sta?',
      phonetic: 'Bwohn-JOHR-noh! KOH-meh stah?',
      meaning: 'Good morning! How are you?',
      etiquetteTip: 'Use "Buongiorno" in the morning, and switch to "Buonasera" after 1:00 PM.',
    },
    'court-2': {
      localText: 'Grazie mille per il vostro aiuto.',
      phonetic: 'GRAHT-syeh MEEL-leh pehr eel VOHS-troh eye-OO-toh.',
      meaning: 'Thank you so much for your help.',
      etiquetteTip: '"Grazie mille" literally translates to "a thousand thanks".',
    },
    'court-3': {
      localText: 'Mi scusi / Mi dispiace.',
      phonetic: 'Mee SKOO-zee / Mee dees-PYAH-cheh.',
      meaning: 'Pardon me / I am sorry.',
      etiquetteTip: '"Mi scusi" for getting past someone; "Mi dispiace" for expressing sympathy or regret.',
    },
    'court-4': {
      localText: 'Parla inglese?',
      phonetic: 'PAHR-lah een-GLEH-zeh?',
      meaning: 'Do you speak English?',
      etiquetteTip: 'Asking politely in Italian first earns generous goodwill.',
    },
    'court-5': {
      localText: 'Arrivederci, buona giornata!',
      phonetic: 'Ah-ree-veh-DEHR-chee, BWOH-nah johr-NAH-tah!',
      meaning: 'Goodbye, have a pleasant day!',
      etiquetteTip: 'Standard courteous farewell when leaving any shop or restaurant.',
    },
  },

  // French (Paris, France)
  'fr-FR': {
    'dir-1': {
      localText: 'Excusez-moi, où sont les toilettes les plus proches ?',
      phonetic: 'Eks-kyoo-zay mwah, oo sohn lay twah-let lay ploo prosh?',
      meaning: 'Excuse me, where is the nearest restroom?',
      etiquetteTip: 'Always begin with "Excusez-moi" or "Bonjour". Cafes reserve restrooms for customers.',
    },
    'dir-2': {
      localText: 'Comment aller à la station de métro la plus proche ?',
      phonetic: 'Koh-mahn tah-lay ah lah stah-syohn duh may-troh lah ploo prosh?',
      meaning: 'How do I get to the nearest metro station?',
      etiquetteTip: 'Look for yellow "Métro" or Art Nouveau signs on Parisian avenues.',
    },
    'dir-3': {
      localText: 'Veuillez m’emmener à cette adresse, s’il vous plaît.',
      phonetic: 'Vuh-yay mahm-nay ah set ah-dres, seel voo pleh.',
      meaning: 'Please take me to this address.',
      etiquetteTip: 'Official Paris taxis have an illuminated "TAXI" roof sign and metered fare.',
    },
    'dir-4': {
      localText: 'Arrêtez-vous ici s’il vous plaît, merci.',
      phonetic: 'Ah-reh-tay voo ee-see seel voo pleh, mehr-see.',
      meaning: 'Please stop here, thank you.',
      etiquetteTip: 'Saying "Merci, bonne journée" when exiting is warmly appreciated.',
    },
    'dir-5': {
      localText: 'Est-ce le bon chemin vers le monument principal ?',
      phonetic: 'Es luh bohn shuh-man vehr luh moh-nyoo-mahn pran-see-pal?',
      meaning: 'Is this the right way to the main monument?',
      etiquetteTip: 'Parisians appreciate polite eye contact and starting with "Bonjour".',
    },
    'price-1': {
      localText: 'Combien coûte ceci, s’il vous plaît ?',
      phonetic: 'Kohn-byan koot suh-see, seel voo pleh?',
      meaning: 'How much does this cost?',
      etiquetteTip: 'Displayed prices in France already include VAT (TTC).',
    },
    'price-2': {
      localText: 'Serait-il possible d’avoir une petite remise ?',
      phonetic: 'Suh-reh-teel poh-seeb-luh dah-vwahr oon puh-teet ruh-meez?',
      meaning: 'Would a small discount be possible?',
      etiquetteTip: 'Only appropriate at antique flea markets (marchés aux puces), never in bakeries or boutiques.',
    },
    'price-3': {
      localText: 'Acceptez-vous la carte bancaire ?',
      phonetic: 'Ahk-sep-tay voo lah kahrt bahn-kehr?',
      meaning: 'Do you accept credit/debit card?',
      etiquetteTip: 'Contactless Visa/Mastercard is accepted nearly everywhere, even for a €1.30 baguette.',
    },
    'price-4': {
      localText: 'L’addition, s’il vous plaît.',
      phonetic: 'Lah-dee-syohn, seel voo pleh.',
      meaning: 'The bill, please.',
      etiquetteTip: 'Service is included by law; servers will not bring the check until you ask.',
    },
    'price-5': {
      localText: 'Je regarde juste, merci beaucoup.',
      phonetic: 'Zhuh ruh-gahrd zhoost, mehr-see boh-koo.',
      meaning: 'I am just browsing, thank you very much.',
      etiquetteTip: 'Always greet with "Bonjour" upon entering a shop even if just browsing.',
    },
    'assist-1': {
      localText: 'Excusez-moi, pourriez-vous m’aider s’il vous plaît ?',
      phonetic: 'Eks-kyoo-zay mwah, poo-ryay voo meh-day seel voo pleh?',
      meaning: 'Excuse me, could you help me please?',
      etiquetteTip: 'Using conditional polite form "pourriez-vous" earns immediate goodwill.',
    },
    'assist-2': {
      localText: 'Je suis perdu. Pouvez-vous me montrer sur la carte ?',
      phonetic: 'Zhuh swee pehr-dyoo. Poo-vay voo muh mohn-tray syoor lah kahrt?',
      meaning: 'I am lost. Can you show me on the map?',
      etiquetteTip: 'Metro maps are posted clearly inside every station corridor.',
    },
    'assist-3': {
      localText: 'Où se trouve la pharmacie la plus proche ?',
      phonetic: 'Oo suh troov lah fahr-mah-see lah ploo prosh?',
      meaning: 'Where is the nearest pharmacy?',
      etiquetteTip: 'French pharmacies have glowing green cross signs and trained pharmacists for minor ailments.',
    },
    'assist-4': {
      localText: 'Appelez une ambulance ou la police, s’il vous plaît !',
      phonetic: 'Ah-play oon ahm-byoo-lahns oo lah poh-lees, seel voo pleh!',
      meaning: 'Please call an ambulance or the police!',
      etiquetteTip: 'European emergency number is 112 (SAMU medical is 15, Police is 17).',
    },
    'food-1': {
      localText: 'Ce plat est-il entièrement végétarien ?',
      phonetic: 'Suh plah eh-teel ahn-tyehr-mahn vay-zhay-tah-ryan?',
      meaning: 'Is this dish completely vegetarian?',
      etiquetteTip: 'Check if French onion soup uses beef broth (bouillon de bœuf).',
    },
    'food-2': {
      localText: 'Pas trop épicé, s’il vous plaît.',
      phonetic: 'Pah troh ay-pee-say, seel voo pleh.',
      meaning: 'Not too spicy, please.',
      etiquetteTip: 'Traditional French cuisine is aromatic rather than chili-hot.',
    },
    'food-3': {
      localText: 'Une carafe d’eau, s’il vous plaît.',
      phonetic: 'Oon kah-rahf doh, seel voo pleh.',
      meaning: 'A carafe of tap water, please (free in French restaurants).',
      etiquetteTip: 'Asking for "une carafe d’eau" gets free, safe filtered tap water instead of pricey bottled water.',
    },
    'food-4': {
      localText: 'Quelle est la spécialité de la maison ?',
      phonetic: 'Kel eh lah spay-syah-lee-tay duh lah meh-zohn?',
      meaning: 'What is the house specialty?',
      etiquetteTip: 'Bistros take pride in their daily seasonal chalkboard menu (l’ardoise).',
    },
    'food-5': {
      localText: 'C’était absolument délicieux ! Merci.',
      phonetic: 'Say-teh ahb-soh-lyoo-mahn day-lee-syuh! Mehr-see.',
      meaning: 'It was absolutely delicious! Thank you.',
      etiquetteTip: 'A warm compliment to your server or baker.',
    },
    'court-1': {
      localText: 'Bonjour ! Comment allez-vous aujourd’hui ?',
      phonetic: 'Bohn-zhoor! Koh-mahn tah-lay voo oh-zhoor-dwee?',
      meaning: 'Hello! How are you today?',
      etiquetteTip: 'Essential golden rule in France: always say "Bonjour" before asking any question.',
    },
    'court-2': {
      localText: 'Merci beaucoup pour votre aimable aide.',
      phonetic: 'Mehr-see boh-koo poor voh-truh eh-mahbl ehd.',
      meaning: 'Thank you very much for your kind help.',
      etiquetteTip: 'Politeness opens every door in Parisian neighborhoods.',
    },
    'court-3': {
      localText: 'Excusez-moi / Je suis désolé.',
      phonetic: 'Eks-kyoo-zay mwah / Zhuh swee day-zoh-lay.',
      meaning: 'Excuse me / I am sorry.',
      etiquetteTip: '"Pardon" is also quick and natural when passing in narrow metro corridors.',
    },
    'court-4': {
      localText: 'Parlez-vous anglais ?',
      phonetic: 'Pahr-lay voo ahn-gleh?',
      meaning: 'Do you speak English?',
      etiquetteTip: 'Ask "Excusez-moi, parlez-vous anglais ?" after saying Bonjour.',
    },
    'court-5': {
      localText: 'Au revoir, passez une excellente journée !',
      phonetic: 'Oh ruh-vwahr, pah-say oon ek-seh-lahnt zhoor-nay!',
      meaning: 'Goodbye, have a wonderful day!',
      etiquetteTip: 'Always say "Au revoir, bonne journée" when leaving small shops.',
    },
  },
};

// Responsible Tourism Core Pillars and Detailed Guidance
export const RESPONSIBLE_TOURISM_PILLARS: ResponsibleTourismPillar[] = [
  {
    id: 'local-economy',
    title: 'Support Local Businesses & Artisans',
    icon: 'Store',
    description: 'Ensure your travel spend directly enriches local families, traditional craft cooperatives, and neighborhood eateries rather than multinational intermediaries.',
    keyPractices: [
      'Dine at family-owned eateries, dhabas, osterias, and kissaten rather than international fast-food chains.',
      'Purchase handicrafts directly from verified master artisan guilds, block-printers, potters, and weaving cooperatives.',
      'Hire certified, community-based local heritage guides whose income stays within the historic city.',
      'Tip service staff fairly and transparently according to customary cultural benchmarks.',
    ],
    impactMetric: '92% of spending at independent local businesses stays within the local economy, compared to under 20% at multinational mega-resorts.',
    doAndDont: [
      {
        do: 'Buy handicrafts with origin seals directly at artisan workshops where you can see the craft being made.',
        dont: 'Never purchase mass-imported factory plastic replicas from tour-bus souvenir emporiums.',
      },
      {
        do: 'Pay fair prices with courteous, modest bargaining that respects the craftsperson\'s living wage.',
        dont: 'Avoid aggressive penny-pinching over a few cents with impoverished street vendors.',
      },
    ],
  },
  {
    id: 'green-mobility',
    title: 'Eco-Friendly & Public Transit',
    icon: 'Train',
    description: 'Slash your travel carbon footprint by embracing electrified public transit, electric rickshaws, cycling, and immersive pedestrian exploration.',
    keyPractices: [
      'Prioritize metros, trams, electric buses, and walking routes for city exploration.',
      'Shared electric e-rickshaws and bicycles offer zero tailpipe emissions through fragile historic old towns.',
      'Walking is the highest-value sightseeing method: it reveals hidden architectural details while producing zero emissions.',
      'Combine multiple nearby attractions into contiguous walkable geographical clusters.',
    ],
    impactMetric: 'Taking electric metro or walking saves up to 88% CO₂ emissions compared to private single-occupancy SUVs or cabs.',
    doAndDont: [
      {
        do: 'Download transit tap-and-go cards or metro QR passes for smooth, green commuting.',
        dont: 'Avoid hiring idling air-conditioned private cars for short 1-kilometer distances.',
      },
      {
        do: 'Wear cushioned, supportive walking shoes to comfortably navigate historic cobblestones and alleys.',
        dont: 'Never drive motor vehicles into designated pedestrian-only heritage zones.',
      },
    ],
  },
  {
    id: 'cultural-respect',
    title: 'Respect Local Customs & Heritage Sites',
    icon: 'ShieldCheck',
    description: 'Protect ancient shrines, living rituals, and local residents by observing sacred dress codes, reverent etiquette, and ethical photography boundaries.',
    keyPractices: [
      'Dress modestly at active shrines, mosques, temples, and basilicas (cover shoulders and knees; remove footwear).',
      'Always ask for explicit consent before taking portraits of locals, children, priests, or residential courtyards.',
      'Never photograph sacred cremation fires, inner sanctum rituals, or private ceremonies.',
      'Maintain quiet voices in residential alleys; remember that historical monuments are homes to living communities.',
    ],
    impactMetric: 'Respectful cultural tourism preserves endangered oral heritage and prevents overtourism backlash from native residents.',
    doAndDont: [
      {
        do: 'Observe how worshipers behave and follow their respectful quiet decorum.',
        dont: 'Never touch ancient frescoes, carve graffiti on temple stones, or climb fragile ramparts.',
      },
      {
        do: 'Dress respectfully when entering any religious monument or living heritage district.',
        dont: 'Never chase or corner traditional artists, monks, or geiko on public streets for selfie clout.',
      },
    ],
  },
  {
    id: 'environmental-impact',
    title: 'Zero Waste & Environmental Footprint',
    icon: 'Leaf',
    description: 'Safeguard local ecosystems and resources through zero single-use plastic, water conservation, and ethical wildlife treatment.',
    keyPractices: [
      'Carry a reusable insulated water bottle and utilize public filtered drinking fountains (e.g. Roman Nasoni or hotel refilling stations).',
      'Pack a reusable cloth tote bag to decline single-use plastic carry bags in markets.',
      'Practice the "Leave No Trace" principle: pack out all personal trash, snack wrappers, and cigarette butts.',
      'Conserve water in arid and historic drought-prone cities (e.g., take short showers and reuse hotel towels).',
      'Strictly avoid animal exploitation: decline chained elephant rides, snake-charming props, and caged tiger shows.',
    ],
    impactMetric: 'Carrying one reusable water bottle saves an estimated 15 to 30 single-use plastic bottles from polluting landfills and rivers during a week-long journey.',
    doAndDont: [
      {
        do: 'Drink filtered water from verified refill stations using your own insulated bottle.',
        dont: 'Never litter or discard plastic bottles into sacred rivers, lakes, or ancient moat waters.',
      },
      {
        do: 'Choose ethical sanctuaries if visiting animals, ensuring no rides, chains, or forced performances.',
        dont: 'Do not pay for photo ops with captive animals, monkeys, or drugged wildlife.',
      },
    ],
  },
];

export const DESTINATION_RESPONSIBLE_TIPS: Record<string, {
  headline: string;
  artisanSpotlight: { name: string; type: string; address: string; highlight: string };
  waterTip: string;
  transitTip: string;
  customTip: string;
  avoidPitfall: string;
}> = {
  jaipur: {
    headline: 'Preserving the Pink City: Heritage Craftsmanship & Animal Ethics',
    artisanSpotlight: {
      name: 'Bagru & Sanganer Hand Block Printing Cooperatives',
      type: 'Artisan Textile Cooperative',
      address: 'Sanganer Town & Bagru Village, Jaipur outskirts',
      highlight: 'Centuries-old wooden block printing using natural vegetable dyes; 100% of purchase proceeds go directly to hereditary Chippa families.',
    },
    waterTip: 'Jaipur is located on the edge of the Thar Desert. Conserve water conscientiously in your hotel and use filtered drinking dispensers rather than buying disposable plastic bottles.',
    transitTip: 'Take the newly expanded Jaipur Metro for crossing the city center and hire electric e-rickshaws inside the Walled City gates to eliminate tailpipe smog.',
    customTip: 'Remove leather belts and shoes before entering Jain temples and Hindu sanctums; cover your head when requested.',
    avoidPitfall: 'Avoid elephant rides up Amer Fort due to animal welfare concerns; instead, take an official green electric jeep or walk the scenic ancient stone cobble rampart in 15 minutes!',
  },
  kyoto: {
    headline: 'Mindful Kyoto: Preserving Tranquil Living Sanctuaries',
    artisanSpotlight: {
      name: 'Nishijin Textile Weavers Guild & Kiyomizu Pottery Kilns',
      type: 'Traditional Japanese Heritage Crafts',
      address: 'Kamigyo Ward (Nishijin) & Gojozaka (Kiyomizu)',
      highlight: 'Living national treasures weaving kimono silk on wooden looms and potters throwing Kyō-yaki ceramics.',
    },
    waterTip: 'Kyoto municipal tap water from Lake Biwa is crystal clear and safe to drink. Bring a reusable thermos to fill up everywhere for free.',
    transitTip: 'Avoid overcrowded Bus #206; use Keihan, Hankyu, and Kyoto Subway train lines to bypass street congestion and keep buses accessible for local elderly residents.',
    customTip: 'Gion Photography Ban: Photography is strictly prohibited on private alleys (Shidare-dori) in Gion. Never touch a geiko or maiko’s kimono.',
    avoidPitfall: 'Japan has very few public street trash cans. Always carry a small plastic or cloth pouch in your bag to pack your garbage back to your hotel room.',
  },
  rome: {
    headline: 'Sustainable Eternal City: Ancient Fountains & Neighborhood Oases',
    artisanSpotlight: {
      name: 'San Lorenzo & Trastevere Bottegas',
      type: 'Artisan Leather, Paper & Mosaic Studios',
      address: 'Via dei Cappellari & Via della Scrofa, Centro Storico',
      highlight: 'Independent bookbinders, hand-tooled Tuscan leather masters, and micro-mosaic restorers continuing Renaissance lineages.',
    },
    waterTip: 'Drink like an ancient Roman! Rome has over 2,500 historic public drinking fountains ("Nasoni") with free, ice-cold mountain spring water. Never buy single-use plastic bottles.',
    transitTip: 'Walk the centro storico on foot or use Rome Metro Line A/B and electric tram Line 8. Sanpietrini cobblestones require flat, supportive walking shoes.',
    customTip: 'Modesty rules in Roman Basilicas and the Vatican are strictly enforced: bare shoulders, short skirts, and tank tops will be turned away at the door.',
    avoidPitfall: 'Never sit on historic travertine monument fountains (such as the Spanish Steps or Trevi Fountain), dip your feet into water, or leave food crumbs around ruins.',
  },
  varanasi: {
    headline: 'Sacred Varanasi: Keeping Mother Ganga Pristine',
    artisanSpotlight: {
      name: 'Madanpura & Chowk Silk Handloom Weavers',
      type: 'Hereditary Banarasi Zari Silk Weavers',
      address: 'Madanpura Historic Quarter, Varanasi',
      highlight: 'Generation-old Muslim weaver families hand-threading pure mulberry silk and silver-gilt Zari sarees on antique wooden handlooms.',
    },
    waterTip: 'Use filtered and purified water refill stations at your guesthouse. Avoid non-sealed bottles.',
    transitTip: 'The dense alleys (galis) of Varanasi are strictly pedestrian. Walk or take manual/electric cycle rickshaws along Godowlia crossing.',
    customTip: 'Strictly prohibit taking photos at Manikarnika Ghat and Harishchandra Ghat where sacred Hindu cremation ceremonies occur. Maintain meditative quietude.',
    avoidPitfall: 'Do NOT purchase plastic-wrapped floral offerings with synthetic foil or thermocol that pollute the Ganges. Choose eco-friendly clay diyas and biodegradable marigold bowls.',
  },
  agra: {
    headline: 'Preserving the Taj Corridor: Clean Air & Artisan Heritage',
    artisanSpotlight: {
      name: 'Taj Ganj Marble Pietra Dura Workshops & Zardozi Guilds',
      type: 'Hereditary Mughal Inlay Artisans',
      address: 'Taj Ganj & Gokulpura Heritage Lanes, Agra',
      highlight: 'Direct descendants of the 17th-century Taj Mahal craftsmen hand-inlaying semi-precious stones into Makrana marble.',
    },
    waterTip: 'Use hotel filtered water stations and carry a clear reusable bottle inside ASI monuments.',
    transitTip: 'Agra enforces a strict zero-emission zone around the Taj Mahal; walk or ride official electric golf carts and battery e-rickshaws.',
    customTip: 'Wear provided shoe covers on marble mausoleum decks and maintain respectful silence inside the Taj Mahal chamber.',
    avoidPitfall: 'Avoid touts selling uncertified dyed soapstone "marble" outside parking zones; verify authentic translucent Makrana marble.',
  },
  paris: {
    headline: 'Green Paris: Seine-Side Walking, Carafes & Independent Boulangeries',
    artisanSpotlight: {
      name: 'Le Marais & Canal Saint-Martin Independent Artisans',
      type: 'Artisan Boulangeries, Bookbinders & Local Ateliers',
      address: 'Rue des Francs-Bourgeois & Rue de Bretagne, Paris',
      highlight: 'Historic neighborhood bakeries, independent chocolatiers, and craft ateliers preserving French savoir-faire.',
    },
    waterTip: 'Paris has over 1,200 free "Fontaines Wallace" sparkling and still drinking water fountains. Order "une carafe d’eau" at restaurants instead of bottled water.',
    transitTip: 'Skip taxis in traffic—Paris Metro, Vélib’ e-bikes, and Seine-side pedestrian promenades cut emissions by 85%.',
    customTip: 'Always open interactions with "Bonjour Madame/Monsieur" and speak softly on metro trains and bistro terraces.',
    avoidPitfall: 'Avoid tourist-trap cafes right beside monuments serving frozen pastries; walk two blocks into side streets for authentic artisan patisseries.',
  },
  newyork: {
    headline: 'Sustainable NYC: Subway Mobility, Tap Water & Neighborhood Eats',
    artisanSpotlight: {
      name: 'Lower East Side, Chinatown & Brooklyn Makers Markets',
      type: 'Family-Owned Bakeries & Local Craft Studios',
      address: 'Essex Market & DUMBO Artisanal Studios, NYC',
      highlight: 'Multigenerational immigrant food halls and independent neighborhood makers keeping New York’s cultural mosaic vibrant.',
    },
    waterTip: 'NYC Catskill tap water is famously pure and crisp—refill your bottle at park fountains and hotel stations rather than buying plastic.',
    transitTip: 'Use OMNY contactless tap on the 24/7 NYC Subway and Staten Island Ferry instead of idling in Midtown gridlock.',
    customTip: 'Keep sidewalks flowing by stepping aside to check maps, and tip 18–22% fairly at family-run restaurants.',
    avoidPitfall: 'Avoid pedicab rides in Midtown/Central Park that lack posted rate cards; walk or use Citi Bike instead.',
  },
  tokyo: {
    headline: 'Harmonious Tokyo: Zero-Litter Transit & Centuries-Old Shokunin',
    artisanSpotlight: {
      name: 'Yanaka Ginza & Asakusa Shokunin Craft Shops',
      type: 'Traditional Edo Craftspeople & Kissaten',
      address: 'Yanaka & Kappabashi Districts, Tokyo',
      highlight: 'Master knife-makers, woodblock printers, and third-generation wagashi sweet makers preserving Edo-era craftsmanship.',
    },
    waterTip: 'Tokyo municipal water is ultra-pure and drinkable everywhere; bring a reusable bottle to fill at park fountains and cafes.',
    transitTip: 'Japan’s electric rail network (JR Yamanote & Tokyo Metro) is among the cleanest, lowest-emission transit systems on Earth.',
    customTip: 'Keep voices low on trains, carry a small pouch for your own wrappers, and never walk while eating in crowded alleys.',
    avoidPitfall: 'Avoid peak 08:00–09:00 AM commuter rush trains with large luggage; ship bags via hotel takkyubin courier.',
  },
};
