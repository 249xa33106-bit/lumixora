path = 'src/data/collegesData.js'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

target = """export const KNOWN_PAID_EMAILS = new Set([
  '249xa33112@gprec.ac.in', // Mahendrakar Akhil (Paid ₹10 via UPI Ref 317827902237)
  '259xa05010@gprec.ac.in', // Avula Bhanu Priya (Paid ₹10 via Razorpay pay_TswlcoI1dleMdi)
  '259xa33230@gprec.ac.in',
  '259xa05269@gprec.ac.in',
  '259xa05089@gprec.ac.in', // Gajjala Gnanamani (Paid ₹10 via PhonePe UTR 609496825431)
  '249xa33005@gprec.ac.in', // Susmitha (Paid ₹10 via PhonePe)
]);"""

replacement = """export const KNOWN_PAID_EMAILS = new Set([
  '249xa33112@gprec.ac.in', // Mahendrakar Akhil (Paid ₹10 via UPI Ref 317827902237)
  '259xa05010@gprec.ac.in', // Avula Bhanu Priya (Paid ₹10 via Razorpay pay_TswlcoI1dleMdi)
  '259xa33230@gprec.ac.in',
  '259xa05269@gprec.ac.in',
  '259xa05089@gprec.ac.in', // Gajjala Gnanamani (Paid ₹10 via PhonePe UTR 609496825431)
  '249xa33005@gprec.ac.in', // Susmitha (Paid ₹10 via PhonePe)
  '259xa33022@gprec.ac.in', // Challa Vyshnavi (Paid ₹10 via Razorpay pay_TvKPvg5GEUsewz)
  '259xa33320@gprec.ac.in', // Vadigala Lokesh (Paid ₹10 via Razorpay pay_Tv1DYUxLld6o0l)
  '259xa04138@gprec.ac.in', // Student 259XA04138 (Paid ₹10 via Razorpay pay_TuvQmfUXOMcWEz)
  '259xa33079@gprec.ac.in', // Gajula Anusha (Paid ₹10 via Razorpay pay_Tu8rVAc8mVLav5)
]);"""

text_unix = text.replace('\r\n', '\n')
target_unix = target.replace('\r\n', '\n')
replacement_unix = replacement.replace('\r\n', '\n')

if target_unix in text_unix:
    text_unix = text_unix.replace(target_unix, replacement_unix, 1)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text_unix)
    print("Successfully added all verified Razorpay students to KNOWN_PAID_EMAILS!")
else:
    print("Target block not found in collegesData.js")
