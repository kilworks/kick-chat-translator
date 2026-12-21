<div align="center">

<img src="../../public/icons/icon128.png" alt="" width="80" height="80">

# Kick Chat Translator

อ่านแชท Kick ได้ทุกช่องเป็นภาษาของคุณ และตอบกลับเป็นภาษาของช่องนั้น<br>
ฟรี ไม่ต้องสมัครบัญชี ไม่ต้องตั้งค่าอะไรเลย รองรับ 43 ภาษา ทั้งในแชทและในตัวส่วนขยายเอง

[![Add to Chrome, Brave or Edge](https://img.shields.io/badge/Add_to-Chrome%2C_Brave%2C_Edge-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Add to Firefox](https://img.shields.io/badge/Add_to-Firefox-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
[![Join the Discord](https://img.shields.io/badge/Join_the-Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/udDzxQRyQ9)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/nkkjmbkmacbdkboijmnhjnblcaiclhni?label=Chrome%20Web%20Store&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Chrome users](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkilworks%2Fkick-chat-translator%2Fstats%2Fusers.json&label=users&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Firefox Add-on](https://img.shields.io/amo/v/kick-chat-translator?label=Firefox%20Add-on&color=53fc18)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
[![CI](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml/badge.svg)](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/kilworks/kick-chat-translator/badge)](https://scorecard.dev/viewer/?uri=github.com/kilworks/kick-chat-translator)
[![MITNC-1.0](https://img.shields.io/badge/license-MITNC--1.0-blue.svg)](../../LICENSE)

[English](../../README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português (Portugal)](README.pt-PT.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Svenska](README.sv.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [हिन्दी](README.hi.md) · [Suomi](README.fi.md) · [Norsk](README.no.md) · [Dansk](README.da.md) · [Ελληνικά](README.el.md) · [Magyar](README.hu.md) · [Български](README.bg.md) · [Català](README.ca.md) · [Slovenščina](README.sl.md) · [Eesti](README.et.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.tl.md) · [粵語](README.yue.md)

<img src="../../screenshots/demo.gif" alt="ข้อความแชทภาษาสเปนเด้งเข้ามาทีละข้อความ แต่ละข้อความมีคำแปลภาษาอังกฤษอยู่ข้างใต้ จากนั้นพิมพ์ตอบเป็นภาษาอังกฤษ ตัวอย่างภาษาสเปนโผล่ขึ้นเหนือช่องแชท แล้วกด Tab เพื่อสลับข้อความเข้าไป" width="360">

[ดูตัวอย่างในแชทจริง](https://www.youtube.com/watch?v=Kg1bu-LjDpY)

</div>

## ใช้งานอย่างไร

1. ติดตั้งแล้วเปิดสตรีม Kick ช่องไหนก็ได้ แถบสีเขียวด้านบนของแชทบอกว่าส่วนขยายทำงานอยู่
2. ทุกข้อความจะมีคำแปลขึ้นอยู่ข้างใต้ทันทีที่เข้ามา เป็นภาษาเดียวกับเบราว์เซอร์ของคุณ ทั้งสตรีมสดและ
   VOD ย้อนหลัง
3. พิมพ์ตอบเป็นภาษาของคุณ ตัวอย่างเหนือช่องแชทจะโชว์ข้อความนั้นเป็นภาษาของช่อง:
   กด Tab หรือคลิกที่ตัวอย่าง ข้อความที่แปลแล้วจะเข้าไปแทนที่สิ่งที่พิมพ์

ภาษาของช่องอ่านมาจาก Kick โดยตรง จึงไม่ต้องตั้งค่าอะไร ทั้งสองภาษาเปลี่ยนได้ในการตั้งค่า
และจำภาษาที่อ่านแยกตามช่องได้

---

Full documentation (features, engines, settings, development): **[README.md](../../README.md)** · **[PRIVACY.md](../../PRIVACY.md)**
