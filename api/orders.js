const { randomBytes, createHash } = require('node:crypto');
const catalog = require('../home-care-products.json');
const products = new Map(catalog.products.map((product) => [product.handle, product]));
const hits = new Map();
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = (value) => `${Number(value).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2})} EGP`;

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'POST') return res.status(405).json({error:'طريقة الطلب غير مدعومة.'});
  const requestHost = String(req.headers.host || '').toLowerCase();
  const origin = String(req.headers.origin || '');
  let originUrl;
  try { originUrl = new URL(origin); } catch { return res.status(403).json({error:'مصدر الطلب غير صالح.'}); }
  const productionHost = ['careproco.com', 'www.careproco.com'].includes(requestHost);
  const localHost = process.env.NODE_ENV !== 'production' && ['localhost', '127.0.0.1', '[::1]'].includes(originUrl.hostname) && originUrl.host === requestHost;
  if ((!productionHost && !localHost) || originUrl.host.toLowerCase() !== requestHost || (productionHost && originUrl.protocol !== 'https:')) return res.status(403).json({error:'مصدر الطلب غير صالح.'});
  let data = req.body;
  if (typeof data === 'string') { try { data = JSON.parse(data); } catch { data = null; } }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return res.status(400).json({error:'تعذر قراءة بيانات الطلب.'});
  if (String(data.website || '').trim()) return res.status(200).json({ok:true, orderNumber:'CP-'+Date.now()});
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const now = Date.now(); const key = createHash('sha256').update(ip).digest('hex');
  const recent = (hits.get(key) || []).filter((time) => time > now - 3600000);
  if (recent.length >= 8) return res.status(429).json({error:'تم تجاوز عدد المحاولات. يرجى المحاولة لاحقًا.'});
  recent.push(now); hits.set(key, recent);
  const fieldLimits = {fullName:120,email:254,phone:32,governorate:80,city:100,street:240,building:100,floor:40,landmark:400,notes:500};
  for (const [field, limit] of Object.entries(fieldLimits)) {
    const value = data[field] ?? '';
    if (typeof value !== 'string') return res.status(422).json({error:'يرجى مراجعة بيانات الطلب.'});
    data[field] = value.trim();
    if (data[field].length > limit) return res.status(422).json({error:'بعض بيانات العنوان أطول من المسموح.'});
  }
  for (const field of ['fullName','email','phone','governorate','city','street']) if (!data[field]) return res.status(422).json({error:'يرجى إكمال جميع البيانات المطلوبة.'});
  const email = data.email;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(422).json({error:'يرجى إدخال بريد إلكتروني صحيح.'});
  const name = data.fullName; const phone = data.phone.replace(/[^0-9+]/g,'');
  if (phone.length < 8 || phone.length > 18) return res.status(422).json({error:'يرجى مراجعة الاسم ورقم الهاتف.'});
  if (!Array.isArray(data.items) || data.items.length < 1 || data.items.length > 30) return res.status(422).json({error:'سلة التسوق فارغة أو تحتوي على عناصر كثيرة.'});
  const lines = []; let subtotal = 0;
  for (const item of data.items) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return res.status(422).json({error:'أحد المنتجات غير صالح. حدّث السلة وحاول مرة أخرى.'});
    const product = products.get(String(item.handle || ''));
    const variant = product?.variants?.find((v) => String(v.id) === String(item.variantId));
    const quantity = Number(item.quantity);
    if (!variant || variant.available !== true || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) return res.status(422).json({error:'أحد المنتجات لم يعد متاحًا. حدّث السلة وحاول مرة أخرى.'});
    const unit = Number(variant.price); if (!Number.isFinite(unit) || unit <= 0 || unit > 10000000) return res.status(422).json({error:'تعذر التحقق من سعر أحد المنتجات.'});
    const sum = unit * quantity; subtotal += sum;
    lines.push({name:product.title, variant:variant.title === 'Default Title' ? '' : variant.title, sku:variant.sku || '', quantity, unit, sum});
  }
  if (!Number.isFinite(subtotal) || subtotal > 100000000) return res.status(422).json({error:'قيمة الطلب غير صالحة.'});
  const order = `CP-${new Date().toISOString().slice(2,10).replaceAll('-','')}-${randomBytes(3).toString('hex').toUpperCase()}`;
  const address = {'المحافظة':data.governorate,'المدينة / المنطقة':data.city,'الشارع':data.street,'رقم المبنى / الشقة':data.building,'الدور':data.floor,'علامة مميزة':data.landmark,'ملاحظات التوصيل':data.notes};
  let rows = ''; let textLines = '';
  for (const line of lines) {
    rows += `<tr><td style="padding:12px;border-bottom:1px solid #e7edf1">${escapeHtml(line.name)}${line.variant ? `<br><small>${escapeHtml(line.variant)}</small>` : ''}</td><td style="padding:12px;border-bottom:1px solid #e7edf1;text-align:center">${line.quantity}</td><td style="padding:12px;border-bottom:1px solid #e7edf1;text-align:left">${money(line.unit)}</td><td style="padding:12px;border-bottom:1px solid #e7edf1;text-align:left">${money(line.sum)}</td></tr>`;
    textLines += `• ${line.name}${line.variant ? ` — ${line.variant}` : ''} × ${line.quantity} = ${money(line.sum)}\n`;
  }
  let addressRows = ''; let textAddress = '';
  for (const [label, value] of Object.entries(address)) if (String(value || '').trim()) { addressRows += `<tr><td style="padding:5px 0;color:#637482">${escapeHtml(value === data.governorate ? label : label)}</td><td style="padding:5px 0;font-weight:600">${escapeHtml(value)}</td></tr>`; textAddress += `${label}: ${value}\n`; }
  const table = `<table style="width:100%;border-collapse:collapse;font-size:14px;margin:22px 0"><thead><tr style="background:#f3f7f8;text-align:right"><th style="padding:12px">المنتج</th><th style="padding:12px">الكمية</th><th style="padding:12px">السعر</th><th style="padding:12px">الإجمالي</th></tr></thead><tbody>${rows}</tbody></table><table style="width:100%;border-top:1px solid #e7edf1;padding-top:12px"><tr><td style="padding:8px">الإجمالي الفرعي</td><td style="text-align:left;padding:8px">${money(subtotal)}</td></tr><tr><td style="padding:8px">التوصيل</td><td style="text-align:left;padding:8px">يتم تأكيده هاتفيًا</td></tr><tr style="font-size:18px;font-weight:bold;color:#19597c"><td style="padding:8px">إجمالي المنتجات</td><td style="text-align:left;padding:8px">${money(subtotal)}</td></tr></table>`;
  const shell = (title, body) => `<div style="margin:0;background:#f3f7f8;padding:28px 12px;font-family:Arial,sans-serif;color:#18384b;direction:rtl"><div style="max-width:680px;margin:auto;background:#fff;border-radius:18px;overflow:hidden"><div style="background:#19597c;padding:26px 30px;color:white"><div style="font-size:13px;letter-spacing:2px;opacity:.85">CARE PRO</div><h1 style="font-size:24px;margin:10px 0 0">${title}</h1></div><div style="padding:28px 30px">${body}</div></div></div>`;
  const contact = '<p style="line-height:1.8">إذا احتجت إلى تعديل بياناتك، تواصل معنا على <a href="mailto:careproco@gmail.com" style="color:#19597c">careproco@gmail.com</a> أو <a href="tel:+201050861901" style="color:#19597c">01050861901</a>.</p>';
  const adminHtml = shell(`طلب جديد · ${escapeHtml(order)}`, `<p style="line-height:1.8">ورد طلب جديد من موقع الرعاية المنزلية. رقم الطلب <strong>${escapeHtml(order)}</strong>.</p><h2 style="font-size:17px">بيانات العميل</h2><p style="line-height:1.9"><strong>${escapeHtml(name)}</strong><br>${escapeHtml(email)}<br>${escapeHtml(phone)}</p><h2 style="font-size:17px">عنوان التوصيل</h2><table>${addressRows}</table>${table}<p style="margin-top:26px;color:#73838d;font-size:12px">Care Pro · طلبات الرعاية المنزلية</p>`);
  const customerHtml = shell('تم استلام طلبك', `<p style="line-height:1.8">مرحبًا ${escapeHtml(name)}، شكرًا لاختيارك Care Pro. استلمنا طلبك <strong>${escapeHtml(order)}</strong> وسيتواصل معك فريقنا لتأكيد التوفر وتكلفة التوصيل.</p>${table}<h2 style="font-size:17px">عنوان التوصيل المسجل</h2><table>${addressRows}</table>${contact}<p style="margin-top:26px;color:#73838d;font-size:12px">مع أطيب التحيات، فريق Care Pro</p>`);
  const textBase = `رقم الطلب: ${order}\nالعميل: ${name}\nالبريد: ${email}\nالهاتف: ${phone}\n\nالعنوان:\n${textAddress}\nالمنتجات:\n${textLines}\nإجمالي المنتجات: ${money(subtotal)}\nالتوصيل: يتم تأكيده هاتفيًا\n`;
  const keySecret = process.env.RESEND_API_KEY; const from = process.env.RESEND_FROM_EMAIL;
  if (!keySecret || !from) return res.status(503).json({error:'استلمنا بيانات الطلب، لكن خدمة البريد غير مفعّلة بعد. يرجى التواصل معنا على واتساب لإتمامه.'});
  const send = async (to, subject, html, text, idem) => {
    const response = await fetch('https://api.resend.com/emails', {method:'POST', headers:{Authorization:`Bearer ${keySecret}`, 'Content-Type':'application/json', 'Idempotency-Key':idem}, body:JSON.stringify({from,to:[to],subject,html,text}), signal:AbortSignal.timeout(15000)});
    return {ok:response.ok, body:await response.text()};
  };
  let adminResult;
  try { adminResult = await send('careproco@gmail.com',`طلب جديد ${order} | Care Pro`,adminHtml,`Care Pro — طلب جديد\n${textBase}`,`${order}-admin`); }
  catch (error) { console.error('Resend admin request failed',error.message); return res.status(502).json({error:'تعذر إرسال الطلب الآن؛ يرجى المحاولة مجددًا أو التواصل عبر واتساب.'}); }
  if (!adminResult.ok) { console.error('Resend admin rejected request',adminResult.body); return res.status(502).json({error:'تعذر إرسال الطلب الآن؛ يرجى المحاولة مجددًا أو التواصل عبر واتساب.'}); }
  let customerSent = false;
  try { const result = await send(email,`تم استلام طلبك ${order} | Care Pro`,customerHtml,`Care Pro — تأكيد الطلب\n${textBase}`,`${order}-customer`); customerSent = result.ok; if (!result.ok) console.error('Resend customer rejected request',result.body); }
  catch (error) { console.error('Resend customer request failed',error.message); }
  return res.status(200).json({ok:true,orderNumber:order,customerEmailSent:customerSent});
};
