// Owners type the reward as a label (“Free blow-dry”), so it is fitted into the sentence.
export const collect = (n, reward) => (/^free\s/i.test(reward) ? `Collect ${n} stamps ${/s$/i.test(reward) ? 'and get' : 'for a'} f${reward.slice(1)}` : `Collect ${n} stamps and get ${reward}`);

// Everything a customer reads, in both languages.
export const text = {
  en: {
    dir: 'ltr', other: 'اردو', otherCode: 'ur',
    joinTitle: (s) => `Get your ${s} card`, joinLead: (n, r) => `${collect(n, r)}. No app, no password.`,
    name: 'Your name', phone: 'Phone number', privacyA: 'I accept the', privacyB: 'privacy notice',
    remindersAsk: 'Remind me about my card if I have not visited for a while (phone notification or WhatsApp)',
    get: 'Get my card', getting: 'Making your card…',
    left: (n) => (n === 1 ? '1 more stamp to go' : `${n} more stamps to go`), full: 'Your card is full. Ask for your reward.',
    reward: 'Reward', show: 'Show this at the counter to get your stamp', keep: 'Keep this page: bookmark it, or add it to your Home Screen.',
    wallet: 'Add to Google Wallet', notify: 'Turn on notifications', notifyOn: 'You agreed to get reminders', stop: 'Stop reminders',
    iphone: 'On iPhone: tap Share, then Add to Home Screen. Open the card from there to turn on notifications.',
    denied: 'Notifications are blocked for this site in your browser settings.', offline: 'No internet. Showing your last saved count.',
    remove: 'To have your details deleted, ask at the counter.', stamped: 'Stamp added',
    remind: (n, s, c, need, r) => (c >= need ? `${n}, your ${s} card is full. Your reward is waiting: ${r}.` : `${n}, you have ${c} of ${need} stamps at ${s}. Come in for your next one. Reward: ${r}.`),
    recover: (n, s, l) => `${n}, here is your ${s} card. Your stamps are safe. Open it on this phone and keep the link private: ${l}`,
    gone: 'This card link no longer works', goneBody: 'It may have been replaced by a newer one. Ask at the counter.',
    errors: { bad_name: 'Enter your name.', bad_phone: 'Enter a full phone number, like 0300 1234567.', privacy: 'Accept the privacy notice to get a card.',
      already_member: 'This number already has a card here. Ask at the counter and they will send it to your WhatsApp.', slow_down: 'Too many tries. Wait a few minutes and try again.',
      other: 'That did not go through. Check your internet and try again.' },
  },
  ur: {
    dir: 'rtl', other: 'English', otherCode: 'en',
    joinTitle: (s) => `${s} کا کارڈ حاصل کریں`, joinLead: (n, r) => `${n} مہریں جمع کریں اور پائیں: ${r}۔ نہ ایپ، نہ پاس ورڈ۔`,
    name: 'آپ کا نام', phone: 'فون نمبر', privacyA: 'مجھے منظور ہے:', privacyB: 'پرائیویسی نوٹس',
    remindersAsk: 'اگر میں کچھ عرصہ نہ آؤں تو مجھے یاد دلائیں (فون نوٹیفکیشن یا واٹس ایپ)',
    get: 'میرا کارڈ بنائیں', getting: 'کارڈ بن رہا ہے…',
    left: (n) => `مزید ${n} ${n === 1 ? 'مہر' : 'مہریں'} باقی`, full: 'آپ کا کارڈ مکمل ہو گیا۔ اپنا انعام مانگیں۔',
    reward: 'انعام', show: 'مہر لگوانے کے لیے یہ کاؤنٹر پر دکھائیں', keep: 'یہ صفحہ محفوظ رکھیں: بک مارک کریں یا ہوم اسکرین پر لگا لیں۔',
    wallet: 'گوگل والٹ میں شامل کریں', notify: 'نوٹیفکیشن آن کریں', notifyOn: 'آپ یاد دہانی کی اجازت دے چکے ہیں', stop: 'یاد دہانی بند کریں',
    iphone: 'آئی فون پر: Share دبائیں، پھر Add to Home Screen۔ نوٹیفکیشن آن کرنے کے لیے کارڈ وہیں سے کھولیں۔',
    denied: 'آپ کے براؤزر میں اس سائٹ کے نوٹیفکیشن بند ہیں۔', offline: 'انٹرنیٹ نہیں ہے۔ آخری محفوظ گنتی دکھائی جا رہی ہے۔',
    remove: 'اپنی معلومات حذف کروانے کے لیے کاؤنٹر پر کہیں۔', stamped: 'مہر لگ گئی',
    remind: (n, s, c, need, r) => (c >= need ? `${n}، آپ کا ${s} کارڈ مکمل ہے۔ آپ کا انعام تیار ہے: ${r}۔` : `${n}، ${s} پر آپ کی ${need} میں سے ${c} مہریں ہو چکی ہیں۔ اگلی مہر کے لیے تشریف لائیں۔ انعام: ${r}۔`),
    recover: (n, s, l) => `${n}، یہ آپ کا ${s} کارڈ ہے۔ آپ کی مہریں محفوظ ہیں۔ اسے اسی فون پر کھولیں اور لنک کسی کو نہ دیں: ${l}`,
    gone: 'یہ کارڈ لنک اب کام نہیں کرتا', goneBody: 'شاید نیا کارڈ بن چکا ہے۔ کاؤنٹر پر پوچھیں۔',
    errors: { bad_name: 'اپنا نام لکھیں۔', bad_phone: 'پورا فون نمبر لکھیں، جیسے 0300 1234567', privacy: 'کارڈ کے لیے پرائیویسی نوٹس منظور کریں۔',
      already_member: 'اس نمبر کا کارڈ پہلے سے موجود ہے۔ کاؤنٹر پر کہیں، وہ آپ کے واٹس ایپ پر بھیج دیں گے۔', slow_down: 'بہت زیادہ کوششیں۔ چند منٹ بعد دوبارہ کریں۔',
      other: 'یہ نہیں ہو سکا۔ انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔' },
  },
};
export const whatsappLink = (phone, message) => `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
