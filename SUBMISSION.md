# Banao Express — submission text

**Link:** https://mohar-five-alpha.vercel.app/
**Code:** https://github.com/AhmadHassan28/mohar

## One line
Mohar: kaghaz dene se pehle — naam pakka, copy mehfooz. A free, offline, privacy-first app that stamps your CNIC copy with its purpose and checks your name across documents.

## Description (Roman Urdu)
Pakistan mein hum visa, HEC, naukri, bank, SIM aur kiraye ke liye baar baar CNIC ki copy dete hain, aur pata nahi hota ke woh copy baad mein kahan istemal hogi. Logon ki ID par unki marzi ke baghair SIMs jaari hone ke waqiat bhi saamne aaye hain.

Mohar do kaam karti hai:
1. **Naam Check:** CNIC, Passport, Matric, Degree par tumhara aur walid ka naam kaise likha hai, compare karti hai aur Mohd/Muhammad, naam ki tarteeb, ya ghayab naam jaise farq pehle hi bata deti hai, taake application reject na ho.
2. **Mohar:** ID ki tasveer par maqsad aur tareekh wala watermark lagati hai ("Sirf HEC verification ke liye • 18-12-2026"), kone chun kar scanner jaisa crop karti hai, aur JPG ya A4 PDF (front + back, asli size) deti hai.
Saath mein **Copy Diary** yaad rakhti hai ke kis ko kab copy di, aur har 3 mahine baad SIM check (668) ka reminder deti hai.

**Privacy:** sab kuch phone ke andar hota hai. Koi upload, account, ya CNIC number nahi. Pehli dafa ke baad internet ke baghair bhi chalti hai.

**Imaandari:** Mohar fraud ko mushkil banati hai, namumkin nahi. Naam Check qanooni mashwara nahi.

## Description (English)
Pakistanis hand over CNIC photocopies for visas, HEC, jobs, banks, SIMs and rent with no control over how they are reused. Mohar is a free, 100% client-side web app that (1) checks that your name and father's name are written consistently across your documents, flagging variants like Mohd/Muhammad, order changes and missing names, and (2) stamps a purpose + date watermark across a photo of your ID, with scanner-style corner cropping and JPG or real-size A4 PDF export. A local Copy Diary logs who got a copy and when, with a 3-monthly SIM-check reminder (PTA 668). No uploads, no account, no CNIC number; works offline as a PWA.

**Tech:** React + Vite + Tailwind, jsPDF, PWA; homography-based crop and Jaro-Winkler name matching written from scratch; 41 automated tests.
