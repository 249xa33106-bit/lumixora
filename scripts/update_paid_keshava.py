with open('src/data/collegesData.js', 'r', encoding='utf-8') as f:
    text = f.read()

target1 = "'259xa33079@gprec.ac.in', // Gajula Anusha"
repl1 = "'259xa33079@gprec.ac.in', // Gajula Anusha (Paid ₹10 via Razorpay pay_Tu8rVAc8mVLav5)\n  '269xa05526@gprec.ac.in', // Keshava Reddy (Paid ₹10 via Razorpay pay_TzfB14FOkNIoHi / Bank RRN 618108507754)"

target2 = "'UTR-317827902237', '317827902237'  // Mahendrakar Akhil"
repl2 = "'UTR-317827902237', '317827902237',  // Mahendrakar Akhil (GPREC - 249xa33112@gprec.ac.in)\n  'pay_TzfB14FOkNIoHi', 'RZP-pay_TzfB14FOkNIoHi', '618108507754', 'UTR-618108507754' // Keshava Reddy (269xa05526@gprec.ac.in)"

idx1 = text.find(target1)
idx2 = text.find(target2)

if idx1 != -1 and idx2 != -1:
    line_end1 = text.find('\n', idx1)
    text = text[:idx1] + repl1 + text[line_end1:]
    
    idx2 = text.find(target2)
    line_end2 = text.find('\n', idx2)
    text = text[:idx2] + repl2 + text[line_end2:]
    
    with open('src/data/collegesData.js', 'w', encoding='utf-8') as f:
        f.write(text)
    print('Updated collegesData.js successfully')
else:
    print(f'Targets not found: idx1={idx1}, idx2={idx2}')
