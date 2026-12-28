// Cora's answers to emails. Fixed rules and fixed words: she cannot be talked into anything, and she never makes up an answer.
// She answers only simple questions by herself. Everything else waits for Joy's yes in the app.
export const SITE = 'https://fxpairscanner.fxpairscanner-help.workers.dev';
export const PACKS = { 10: { p: 5, m: 12, link: '' }, 30: { p: 12, m: 12, link: '' }, 100: { p: 29, m: 24, link: '' } }; // the payment links go in when Joy opens the packs
export const OPEN = false; // Joy opens the packs, nobody else
const SIGN = '\n\nFX Pair Scanner\n\nThis is an automatic answer to your question. If you would like a person to answer, reply with the word "team".', END = '\n\nFX Pair Scanner';
const TL = /\b(po|opo|magkano|pano|paano|pwede|puwede|salamat|kumusta|kamusta|yung|ako|ko|kayo|nyo|niyo|ba|naman|lang|hindi|wala|bakit|saan|bayad|magbayad|libre|totoo|kikita|sana)\b/gi;
export const idIn = t => [...new Set(String(t).toUpperCase().match(/\b[A-HJKMNP-Z2-9]{8}\b/g) || [])];
const packIn = t => (/\b(10|30|100)[ -]?(?:strong )?(?:pack|signals?)\b/i.exec(t) || /\$ ?(5|12|29)\b/.exec(t) || [])[1];
const list = '10 signals for $5, 30 signals for $12, or 100 signals for $29';
export const payMail = n => `Here is your payment page for ${n} strong signals ($${PACKS[n].p}):\n\n${PACKS[n].link}\n\nYou can pay by card or PayPal. You do not need a PayPal account. Please enter your App ID on the payment page. To find it, open the app and go to Guide, then Buy more signals.\n\nYour signals open in the app after PayPal confirms your payment. We will email you when they are ready.\n\nTerms and refunds: ${SITE}/terms`;
export const readyMail = n => `Hi,\n\nThank you! We received your payment, and your ${n} strong signals are ready in the app.\n\n1. Open the app: ${SITE}/app/\n2. If it was open already, close it and open it again.\n3. Go to Guide, then Buy more signals. You will see how many you have.\n\nPlease use them within ${PACKS[n].m} months. If you do not see them, reply to this email and we will help you.\n\nTerms and refunds: ${SITE}/terms${END}`;
export const needId = n => `Hi,\n\nThank you! We received your payment for ${n} strong signals. We need one more thing to open them: your App ID.\n\nOpen the app, go to Guide, then Buy more signals. Your App ID has 8 letters and numbers. Reply to this email with it, and your signals will open.${END}`;
// k: topic, r: words that point to it, a: Cora may answer alone, w: the words
const T = [
  { k: 'person', t: 'Wants to talk to a person', r: /^\W*team\b|\bTEAM\b|(talk|speak) to (a |some)?(person|human|one)|real person/i, w: '' },
  { k: 'risky', t: 'Looks risky', r: /password|log ?in code|verif(y|ication)|seed phrase|recovery phrase|wallet connect|gift card|https?:\/\/(?!fxpairscanner|twelvedata|t\.me\/FXPairScanner)/i, w: 'We do not open links or share codes by email. If your message is about the app, please tell us in your own words what you need.' },
  { k: 'refund', t: 'Asks for a refund', r: /refund|money back|charge ?back|dispute/i, w: 'Thank you for telling us. You get all your money back if you paid less than 7 days ago and have not opened a paid signal. We are checking your payment and will answer you soon.' },
  { k: 'paid', t: 'Says they paid', r: /\b(i|just|already|have|i've|we) (paid|sent (it|the|money)|bought|transferred)|payment (is |was )?(done|sent|complete)/i, w: 'Thank you. We cannot see the payment yet. Which name or email did you use in PayPal, and what is your App ID? It is in the app: Guide, then Buy more signals.' },
  { k: 'missed', t: 'Unhappy about trades', r: /\b(lost|losing|losses|useless|trash|angry|disappoint\w*|not happy|unhappy|scammed)\b/i, w: 'We are sorry to hear that. About 3 in 10 strong signals do not reach the target, and one miss costs about two wins. Which pair was it, and on what day? We will look at it with you.' },
  { k: 'canlose', t: 'Asks about losing money', r: /can i lose|will i lose|lose (my |any )?money|risky|the risk/i, w: 'Yes, you can lose money if you trade with real money. The app is made for practice first. Please keep each trade small and set your stop first.' },
  { k: 'earn', t: 'Asks how much they can earn, or if it is legit', r: /legit|scam|\bearn|profit|make money|income|guarante|win ?rate|accura/i, w: 'We cannot promise any amount. In our tests, about 7 in 10 strong signals won from 2016 to 2026, and about 6 in 10 on older prices, from 2005 to 2012. One miss costs about two wins, so the newer years came out slightly ahead and the older ones came out behind. Your first 10 strong signals are free, so you can see for yourself.' },
  { k: 'method', t: 'Asks how the signals are made', r: /how (do|does|did|are).*(signals?|it) (made|work out|decid|choose|chosen|pick|know)|strategy|indicator|algorithm/i, w: 'The app follows a fixed set of rules that we tested on past prices. The rules are the same for everyone. We keep the exact rules private.' },
  { k: 'discount', t: 'Asks for a discount', r: /discount|cheaper|promo|coupon|% ?off/i, w: 'Thank you for asking. We have no discount right now. The 100 pack has the lowest price for each signal, $0.29.' },
  { k: 'problem', t: 'Something is not working', r: /error|(does|do|is|did|can)( ?not|n'?t) (work|load|open|show|see|find|use)|not (working|loading|showing|accepted|valid)|\bbug|stuck|blank|crash|problem|\bwrong\b/i, w: 'We are sorry about that. Please close the app and open it again. If it still happens, reply with a screenshot and tell us which phone you use. Please hide your API key in the picture.' },
  { k: 'bot', t: 'Asks if this is a bot', a: 1, r: /\b(bot|robot|a\.?i\.?|chatgpt|automated|automatic)\b/i, w: 'The first answers to simple questions are automatic. A person from our team reads the messages that need more help.' },
  { k: 'pay', t: 'Wants to buy a pack', a: 1, r: /details for the|when .*(open|ready|available)|how .*pay|pay (with|by|you|for)|\bbuy\b|purchase|paypal|\bwise\b|payment (link|page|details)|credit card/i, pay: 1 },
  { k: 'price', t: 'Asks about the price', a: 1, r: /how much|price|pricing|cost|\bfree\b|\bpacks?\b|monthly|subscri/i, w: `Your first 10 strong signals are free. After that you can buy ${list}. You pay once. There is no monthly bill.` },
  { k: 'usecode', t: 'Asks where to put a code', a: 1, r: /(where|how).*\bcode\b|\bcode\b.*(where|how)/i, w: 'Open the app and go to Guide, then Buy more signals. Tap "I have a code" and paste the whole code.' },
  { k: 'appid', t: 'Asks about the App ID', a: 1, r: /(what|where|find|which).*app ?id/i, w: 'Your App ID is in the app. Go to Guide, then Buy more signals. It has 8 letters and numbers.' },
  { k: 'key', t: 'Asks about the API key', a: 1, r: /\bapi\b|twelve ?data|\bkey\b/i, w: 'The API key brings live prices to the app. It is free. Make an account at https://twelvedata.com/register, copy your key and paste it in the app. The app shows the steps when you first open it. Please do not send your key to anyone.' },
  { k: 'install', t: 'Asks how to install the app', a: 1, r: /install|download|iphone|android|\bios\b|play ?store|app ?store|home screen/i, w: `The app opens in your browser: ${SITE}/app/\n\nAndroid: open it in Chrome, tap the three dots, then Add to Home screen.\niPhone: open it in Safari, tap Share, then Add to Home Screen.` },
  { k: 'howuse', t: 'Asks how to use the app', a: 1, r: /how (do|to|can|does) (i |we |you |the app |it )?(use|start|trade|copy|work)|\bmt5\b|metatrader|get started/i, w: `Open the app and read the big word. WAIT means there is nothing to do. When it says BUY or SELL, copy the numbers into MT5 from top to bottom. Stay on Swing if you are new.\n\nThere is also a short video on our website that shows each step.` }
];
// a first name only when it looks like one. It is used in the greeting and not saved apart
export const hi = n => { const f = String(n || '').replace(/["']/g, '').trim().split(/\s+/)[0]; return /^\p{Lu}\p{Ll}{1,14}$/u.test(f) ? `Hi ${f},` : 'Hi,'; };
// m: {from, name, sub, text, bulk, att, paid: the money from this address has arrived, waits: a payment of this address waits for an App ID}
export function think(m, auto = true) {
  const text = String(m.text || '').trim(), all = `${m.sub || ''}\n${text}`, hits = T.filter(x => x.r.test(x.k === 'person' ? text : all)), ask = hits.find(x => !x.a), top = ask || hits[0];
  if (m.bulk || /no-?reply|do-?not-?reply|mailer-daemon|postmaster|notification|@(.*\.)?(paypal|google|youtube|github|cloudflare|facebookmail|instagram|tiktok|telegram|twelvedata|wise|anthropic)\.\w+/i.test(m.from || '')) return { did: 'skip' };
  if (!text && !m.att) return { did: 'skip' };
  if (/^(ok|okay|thanks?|thank you|thank you so much|many thanks|great|perfect|noted|got it)[\s.!,🙂😊👍]*$/i.test(text)) return { did: 'skip' };
  const n = packIn(all), pk = { 5: 10, 12: 30, 29: 100 }[n] && /\$/.test(all) && !/\b(10|30|100)[ -]?(?:strong )?(?:pack|signals?)\b/i.test(all) ? { 5: 10, 12: 30, 29: 100 }[n] : n;
  let w = top ? top.w : '', qr = 0;
  if (top && top.pay) {
    if (!OPEN) w = `Thank you for your interest! The paid packs are not open yet. When they open, you can pay by PayPal or card. Payment with Wise opens later. Your first 10 strong signals are free, so you can start with those now.`;
    else if (pk && PACKS[pk]) { w = 'Thank you for choosing FX Pair Scanner. ' + payMail(pk); qr = +pk; }
    else w = `Thank you for choosing FX Pair Scanner. You can buy ${list}. You pay once.\n\n` + [10, 30, 100].map(k => `${k} signals, $${PACKS[k].p}: ${PACKS[k].link}`).join('\n') + '\n\nYou can pay by card or PayPal. Please enter your App ID on the payment page. To find it, open the app and go to Guide, then Buy more signals.';
  }
  if (top && top.k === 'paid' && m.paid) return { did: 'auto', k: 'paid', t: 'Says they paid. The money is here', msg: `${hi(m.name)}\n\nYes, we received your payment. Your signals are ready in the app. If the app was open, close it and open it again. Then go to Guide, then Buy more signals.${SIGN}` };
  const alone = auto && top && top.a && !ask && !m.att && text.length <= 600 && (text.match(TL) || []).length < 2;
  return { did: alone ? 'auto' : 'ask', k: top ? top.k : 'other', t: top ? top.t : 'Something new', msg: w ? `${hi(m.name)}\n\n${alone && !(top.pay) ? 'Thank you for writing to us. ' : ''}${w}${alone ? SIGN : END}` : '', qr };
}
