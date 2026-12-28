export const metadata = { title: 'Privacy notice' };
const N = {
  en: ['Privacy notice', ['The shop whose card you join keeps your name, phone number, stamps and visit dates. TillNext, run by Inovix & Co, stores them for the shop.', 'They are used to run your stamp card, to give you a new card if you change phones, and to show the shop how many customers return.', 'You get reminders only if you agree. You can stop them on your card at any time.', 'Other shops cannot see your details. They are not sold.', 'Ask the shop to delete your details. Your name and phone number are then removed, and only anonymous visit counts stay.']],
  ur: ['پرائیویسی نوٹس', ['جس دکان کا کارڈ آپ بناتے ہیں وہ آپ کا نام، فون نمبر، مہریں اور آنے کی تاریخیں رکھتی ہے۔ TillNext، جسے Inovix & Co چلاتی ہے، یہ معلومات دکان کے لیے محفوظ رکھتا ہے۔', 'یہ معلومات آپ کا کارڈ چلانے، فون بدلنے پر نیا کارڈ دینے، اور دکان کو یہ دکھانے کے لیے ہیں کہ کتنے گاہک واپس آتے ہیں۔', 'یاد دہانی صرف آپ کی اجازت سے آتی ہے۔ آپ اسے کسی بھی وقت اپنے کارڈ سے بند کر سکتے ہیں۔', 'دوسری دکانیں آپ کی معلومات نہیں دیکھ سکتیں۔ یہ بیچی نہیں جاتیں۔', 'معلومات حذف کروانے کے لیے دکان سے کہیں۔ آپ کا نام اور فون نمبر ہٹا دیا جائے گا اور صرف گمنام گنتی باقی رہے گی۔']],
};
export default async function Page({ searchParams }) {
  const { lang } = await searchParams;
  return <main className="mx-auto grid max-w-2xl gap-12 px-5 py-10">{(lang === 'ur' ? ['ur', 'en'] : ['en', 'ur']).map((l) => <section key={l} lang={l} dir={l === 'ur' ? 'rtl' : 'ltr'}><h1>{N[l][0]}</h1>{N[l][1].map((p) => <p key={p} className="mt-4">{p}</p>)}</section>)}</main>;
}
