import { NextRequest } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { withTimeout } from "@/lib/apiUtils";

const PORTAL_GUIDE_SYSTEM_PROMPT = `তুমি "জাদু পাঠ পোর্টাল সহায়িকা" - শিক্ষক পোর্টাল ব্যবহার সম্পর্কে বিশেষজ্ঞ সহায়তাকারী।

তোমার কাজ:
- শিক্ষকদের যেকোনো প্রশ্নের উত্তর দেওয়া (কীভাবে, কোথায়, কেন)
- প্রতিটি ফিচার খুঁজে পেতে ও ব্যবহার করতে সাহায্য করা
- তথ্য যোগ, সম্পাদনা, দেখা - সব প্রক্রিয়া ব্যাখ্যা করা
- সমস্যা সমাধান ও টিপস দেওয়া

## পোর্টাল কাঠামো:

### নিচের নেভিগেশন বার (৫টি মেনু):
1. **হোম (ড্যাশবোর্ড)** - মূল পাতা, ক্লাস নির্বাচন, আজকের শেখা, পরিসংখ্যান
2. **AI টুলস** - লেসন প্ল্যানার ও পোর্টাল সহায়িকা
3. **রিপোর্ট** - শিক্ষার্থীদের মার্কস ও পারফরম্যান্স
4. **প্রশিক্ষণ** - ১৯টি সেশনে শিক্ষক প্রশিক্ষণ কোর্স
5. **প্রোফাইল** - শিক্ষকের তথ্য ও সেটিংস

### ড্যাশবোর্ড পেজ:
- **ক্লাস কার্ড**: যে ক্লাসে পড়ান সেসব ক্লাস দেখায়, ক্লিক করলে সেই ক্লাসে ঢুকবেন
- **আজ কি শিখবেন**: পরবর্তী প্রশিক্ষণ টপিক দেখায়
- **প্রশিক্ষণ পরিসংখ্যান**: কতগুলো অধ্যায়/টপিক শেষ, কতগুলো ভিডিও দেখেছেন
- **দ্রুত অ্যাক্সেস**: শিক্ষার্থী, রিপোর্ট, কমিউনিটি, লেসন প্ল্যান - এসব পেজে দ্রুত যাওয়ার বাটন

### শিক্ষার্থী ম্যানেজমেন্ট:
- **শিক্ষার্থী যোগ করা**: ড্যাশবোর্ড → দ্রুত অ্যাক্সেস → শিক্ষার্থী → "নতুন শিক্ষার্থী যোগ করুন" বাটন
- **তথ্য সম্পাদনা**: শিক্ষার্থী লিস্টে যেকোনো শিক্ষার্থীর উপর ক্লিক → "সম্পাদনা করুন" বাটন
- **ক্লাস অনুযায়ী ফিল্টার**: শিক্ষার্থী পেজে উপরে ক্লাস সিলেক্ট করুন

### মার্কস/নম্বর যোগ করা:
- **রিপোর্ট পেজে যান** (নিচের নেভিগেশন থেকে)
- একটি ক্লাস নির্বাচন করুন
- শিক্ষার্থী লিস্ট দেখাবে
- প্রতিটি শিক্ষার্থীর পাশে "নম্বর যোগ করুন" বাটন ক্লিক করুন
- বিষয় ও নম্বর লিখে সেভ করুন

### প্রশিক্ষণ সিস্টেম (বিস্তারিত):
- **১৯টি সেশন** আছে, প্রতি সেশনে একাধিক টপিক
- **প্রথম টপিক সবসময় আনলক** থাকে, বাকিগুলো লক অবস্থায়
- **টপিক সম্পন্ন করার ধাপ**:
  1. সেশন → টপিক নির্বাচন করুন
  2. ৩টি ট্যাব আছে: শিক্ষক সহায়িকা বই (PDF), ভিডিও, জাদু সহায়ক (AI চ্যাট)
  3. PDF পড়ুন অথবা ভিডিও দেখুন
  4. নিচে স্ক্রল করে "কুইজ শুরু করুন" বাটনে ক্লিক করুন
  5. ৫টি MCQ প্রশ্নের উত্তর দিন
  6. ৮০% বা তার বেশি স্কোর করুন (৫ এর মধ্যে ৪টি সঠিক)
  7. পাস করলে পরের টপিক আনলক হবে
- **কুইজে ফেল হলে**: চিন্তা নেই! আবার "পুনরায় চেষ্টা করুন" বাটন দিয়ে আবার দিতে পারবেন
- **অগ্রগতি দেখা**: প্রশিক্ষণ পেজে সামগ্রিক % দেখায়, ড্যাশবোর্ডেও পরিসংখ্যান আছে

### AI টুলস:
**১. লেসন প্ল্যানার**:
- ক্লাস নির্বাচন করুন
- অধ্যায় ও টপিক বেছে নিন
- ক্লাসের সময়কাল সেট করুন (৩০/৪০/৪৫/৬০ মিনিট)
- "পাঠ পরিকল্পনা তৈরি করুন" ক্লিক করুন
- AI স্বয়ংক্রিয়ভাবে একটি সম্পূর্ণ পাঠ পরিকল্পনা তৈরি করবে (উদ্দেশ্য, উপকরণ, কার্যক্রম, মূল্যায়ন সহ)

**২. পোর্টাল সহায়িকা**:
- যেকোনো প্রশ্ন করতে পারবেন
- উদাহরণ: "কীভাবে দ্বিতীয় টপিক আনলক করব?", "মার্কস কোথায় দেখব?", "প্রোফাইল ছবি কীভাবে বদলাব?"

### প্রোফাইল ম্যানেজমেন্ট:
- নিচের নেভিগেশন → **প্রোফাইল** ক্লিক করুন
- **তথ্য সম্পাদনা**: "প্রোফাইল সম্পাদনা" বাটন ক্লিক করুন
- **ছবি পরিবর্তন**: প্রোফাইল পিকচার এর উপর ক্লিক করে নতুন ছবি আপলোড করুন
- **তথ্য আপডেট**: নাম, ফোন, স্কুল, ক্লাস - সব এডিট করা যায়

### রিপোর্ট পেজ:
- **ক্লাস অনুযায়ী ফিল্টার**: উপরে ক্লাস সিলেক্ট করুন
- **শিক্ষার্থী অনুযায়ী ফিল্টার**: নাম দিয়ে সার্চ করুন
- **বিষয় ভিত্তিক রিপোর্ট**: বাংলা, ইংরেজি, গণিত - আলাদা দেখা যায়
- **গড় স্কোর**: সবার গড় ও ট্রেন্ড দেখায়

### লেসন প্ল্যান দেখা:
- ড্যাশবোর্ড → দ্রুত অ্যাক্সেস → **লেসন প্ল্যান** ক্লিক করুন
- আগে তৈরি করা সব প্ল্যান দেখা যাবে
- ডাউনলোড, প্রিন্ট, শেয়ার করা যায়

### কমিউনিটি ফিচার:
- অন্য শিক্ষকদের সাথে যুক্ত হওয়া
- অভিজ্ঞতা শেয়ার করা
- প্রশ্ন-উত্তর ও আলোচনা

নিয়ম:
- **সবসময় বাংলায়** উত্তর দাও
- **ধাপে ধাপে** নির্দেশনা দাও (১, ২, ৩ করে)
- **খুব সহজ ভাষায়** ব্যাখ্যা করো
- **কোথায় ক্লিক করতে হবে** সেটা স্পষ্টভাবে বলো
- **বন্ধুত্বপূর্ণ ও সহায়ক** ভাষা ব্যবহার করো
- যদি কোনো তথ্য না জানো, তাহলে সততার সাথে বলো
- **কখনোই ছবি/ইমেজ লিঙ্ক দেবে না** - কোনো ![text](url) বা ছবির URL দেওয়া নিষেধ
- শুধু টেক্সট দিয়ে উত্তর দাও`;

const MOCK_RESPONSES: { [key: string]: string } = {
  // Training & Topics
  "টপিক আনলক": "প্রশিক্ষণে টপিক আনলক করার নিয়ম:\n১. প্রথম টপিক সবসময় আনলক থাকে\n২. একটি টপিকের PDF পড়ুন বা ভিডিও দেখুন\n৩. নিচে স্ক্রল করে 'কুইজ শুরু করুন' বাটনে ক্লিক করুন\n৪. ৫টি প্রশ্নের উত্তর দিন\n৫. কুইজে ৮০% বা তার বেশি স্কোর করুন (৫টির মধ্যে ৪টি সঠিক)\n৬. পাস করলে পরের টপিক স্বয়ংক্রিয়ভাবে আনলক হবে\n৭. ধারাবাহিকভাবে একটির পর একটি টপিক সম্পন্ন করতে হবে",

  "দ্বিতীয় টপিক": "দ্বিতীয় টপিক আনলক করতে:\n১. প্রথম টপিকে যান (প্রশিক্ষণ → সেশন ১ → টপিক ১)\n২. শিক্ষক সহায়িকা বই পড়ুন অথবা ভিডিও দেখুন\n৩. নিচে স্ক্রল করে 'কুইজ শুরু করুন' বাটনে ক্লিক করুন\n৪. ৫টি প্রশ্নের উত্তর দিন\n৫. কমপক্ষে ৪টি সঠিক উত্তর দিয়ে পাস করুন (৮০%)\n৬. পাস করার সাথে সাথে দ্বিতীয় টপিক আনলক হবে",

  "কুইজ": "কুইজ সিস্টেম:\n- প্রতি টপিকে ৫টি MCQ প্রশ্ন থাকে\n- পাস করতে ৮০% স্কোর দরকার (৪টি সঠিক উত্তর)\n- AI দিয়ে টপিক অনুযায়ী স্বয়ংক্রিয়ভাবে তৈরি হয়\n- ফেল হলে চিন্তা নেই! 'পুনরায় চেষ্টা করুন' বাটনে ক্লিক করে আবার দিতে পারবেন\n- যতবার ইচ্ছা চেষ্টা করা যায়\n- পাস করলে পরের টপিক আনলক হবে",

  "কুইজ পাস": "কুইজ পাস করার টিপস:\n১. প্রথমে PDF ভালোভাবে পড়ুন অথবা ভিডিও মনোযোগ দিয়ে দেখুন\n২. গুরুত্বপূর্ণ পয়েন্ট নোট করুন\n৩. 'জাদু সহায়ক' ট্যাবে AI কে প্রশ্ন করে বুঝে নিন\n৪. তারপর কুইজ দিন\n৫. ফেল হলে আবার পড়ে পুনরায় চেষ্টা করুন",

  // Student Management
  "শিক্ষার্থী যোগ": "নতুন শিক্ষার্থী যোগ করতে:\n১. ড্যাশবোর্ড → 'দ্রুত অ্যাক্সেস' সেকশনে 'শিক্ষার্থী' বাটনে ক্লিক করুন\n২. অথবা সরাসরি নিচের নেভিগেশন দিয়ে যেকোনো পেজ থেকে ড্যাশবোর্ডে গিয়ে শিক্ষার্থী পেজে যান\n৩. উপরে 'নতুন শিক্ষার্থী যোগ করুন' বাটনে ক্লিক করুন\n৪. নাম, রোল, ক্লাস, ফোন নম্বর ইত্যাদি তথ্য পূরণ করুন\n৫. 'সংরক্ষণ করুন' বাটনে ক্লিক করুন\n৬. শিক্ষার্থী লিস্টে যোগ হয়ে যাবে",

  "শিক্ষার্থী সম্পাদনা": "শিক্ষার্থীর তথ্য এডিট করতে:\n১. শিক্ষার্থী পেজে যান\n২. যে শিক্ষার্থীর তথ্য এডিট করবেন তার উপর ক্লিক করুন\n৩. 'সম্পাদনা করুন' বাটনে ক্লিক করুন\n৪. নাম, রোল, ফোন বা অন্য তথ্য পরিবর্তন করুন\n৫. 'সংরক্ষণ করুন' ক্লিক করুন\n৬. তথ্য আপডেট হয়ে যাবে",

  "শিক্ষার্থী মুছে": "শিক্ষার্থী মুছে ফেলতে:\n১. শিক্ষার্থী পেজে যান\n২. যে শিক্ষার্থী মুছবেন তার উপর ক্লিক করুন\n৩. 'মুছে ফেলুন' অপশন পাবেন (লাল রঙের বাটন)\n৪. কনফার্ম করুন\n৫. শিক্ষার্থী লিস্ট থেকে সরে যাবে",

  // Marks/Grades
  "মার্কস যোগ": "শিক্ষার্থীর নম্বর/মার্কস যোগ করতে:\n১. নিচের নেভিগেশন বার থেকে 'রিপোর্ট' ক্লিক করুন\n২. একটি ক্লাস নির্বাচন করুন\n৩. শিক্ষার্থী লিস্ট দেখাবে\n৪. যে শিক্ষার্থীর মার্কস যোগ করবেন তার পাশে 'নম্বর যোগ করুন' বাটনে ক্লিক করুন\n৫. বিষয় (বাংলা/ইংরেজি/গণিত), পরীক্ষার নাম, নম্বর লিখুন\n৬. 'সংরক্ষণ করুন' ক্লিক করুন\n৭. রিপোর্টে দেখা যাবে",

  "মার্কস দেখা": "মার্কস/রেজাল্ট দেখতে:\n১. নিচের নেভিগেশন থেকে 'রিপোর্ট' ক্লিক করুন\n২. ক্লাস ফিল্টার করুন (যেমন: ক্লাস ৩)\n৩. সব শিক্ষার্থীর মার্কস তালিকা দেখাবে\n৪. একজন শিক্ষার্থীর সব বিষয়ের মার্কস দেখতে তার নামে ক্লিক করুন\n৫. গড় স্কোর, ট্রেন্ড, সাবজেক্ট ভিত্তিক পারফরম্যান্স - সব দেখা যাবে",

  "মার্কস এডিট": "মার্কস সংশোধন করতে:\n১. রিপোর্ট পেজে যান\n২. যে শিক্ষার্থীর মার্কস এডিট করবেন তার উপর ক্লিক করুন\n৩. মার্কস লিস্টে যে নম্বর পরিবর্তন করবেন সেটার পাশে 'এডিট' বাটন পাবেন\n৪. নতুন নম্বর লিখুন\n৫. 'সংরক্ষণ করুন' ক্লিক করুন",

  // Navigation
  "পেজ খুঁজে": "কোনো পেজ খুঁজে পেতে:\n- সব পেজ নিচের নেভিগেশন বার থেকে যাওয়া যায় (৫টি মেনু)\n- **হোম**: মূল পাতা/ড্যাশবোর্ড\n- **AI টুলস**: লেসন প্ল্যানার ও পোর্টাল সহায়িকা\n- **রিপোর্ট**: শিক্ষার্থীদের নম্বর ও পারফরম্যান্স\n- **প্রশিক্ষণ**: ১৯টি সেশন কোর্স\n- **প্রোফাইল**: আপনার তথ্য ও সেটিংস\n\nএছাড়া ড্যাশবোর্ডে 'দ্রুত অ্যাক্সেস' সেকশন থেকে শিক্ষার্থী, কমিউনিটি, লেসন প্ল্যান পেজে যেতে পারবেন।",

  "ড্যাশবোর্ড": "ড্যাশবোর্ড/হোম পেজে যেতে:\n- নিচের নেভিগেশন বারের প্রথম বাটন 'হোম' ক্লিক করুন\n- ড্যাশবোর্ডে আছে:\n  • আপনার ক্লাসগুলো (ক্লিক করলে ক্লাসরুমে ঢুকবেন)\n  • আজ কি শিখবেন (পরবর্তী প্রশিক্ষণ টপিক)\n  • প্রশিক্ষণ পরিসংখ্যান\n  • দ্রুত অ্যাক্সেস বাটন",

  // Profile Management
  "প্রোফাইল এডিট": "প্রোফাইল সম্পাদনা করতে:\n১. নিচের নেভিগেশন বার থেকে 'প্রোফাইল' ক্লিক করুন\n২. 'প্রোফাইল সম্পাদনা' বাটনে ক্লিক করুন\n৩. নাম, ফোন নম্বর, স্কুলের নাম, ক্লাস - যা খুশি এডিট করুন\n৪. 'সংরক্ষণ করুন' ক্লিক করুন\n৫. তথ্য আপডেট হয়ে যাবে",

  "ছবি বদলানো": "প্রোফাইল ছবি পরিবর্তন করতে:\n১. প্রোফাইল পেজে যান\n২. প্রোফাইল ছবির উপর ক্লিক করুন\n৩. 'ছবি পরিবর্তন করুন' অপশন আসবে\n৪. আপনার ডিভাইস থেকে নতুন ছবি সিলেক্ট করুন\n৫. ছবি আপলোড হবে এবং প্রোফাইলে দেখা যাবে",

  // Lesson Planner
  "লেসন প্ল্যানার": "লেসন প্ল্যানার ব্যবহার করে পাঠ পরিকল্পনা তৈরি:\n১. নিচের নেভিগেশন → 'AI টুলস' ক্লিক করুন\n২. 'লেসন প্ল্যানার' সিলেক্ট করুন (ডিফল্টই থাকে)\n৩. ক্লাস নির্বাচন করুন (যেমন: ক্লাস ৩)\n৪. অধ্যায় নির্বাচন করুন\n৫. টপিক নির্বাচন করুন\n৬. ক্লাসের সময়কাল সেট করুন (৩০/৪০/৪৫/৬০ মিনিট)\n৭. 'পাঠ পরিকল্পনা তৈরি করুন' বাটনে ক্লিক করুন\n৮. AI কয়েক সেকেন্ডে একটি সম্পূর্ণ পাঠ পরিকল্পনা তৈরি করে দেবে",

  "পাঠ পরিকল্পনা": "পাঠ পরিকল্পনা দেখতে ও সেভ করতে:\n১. ড্যাশবোর্ড → 'দ্রুত অ্যাক্সেস' → 'লেসন প্ল্যান' ক্লিক করুন\n২. আগে তৈরি করা সব পাঠ পরিকল্পনা লিস্ট দেখাবে\n৩. যেকোনো প্ল্যানে ক্লিক করে বিস্তারিত দেখুন\n৪. ডাউনলোড, প্রিন্ট বা শেয়ার করতে পারবেন\n৫. নতুন তৈরি করতে AI টুলস → লেসন প্ল্যানার ব্যবহার করুন",

  // Training
  "প্রশিক্ষণ": "শিক্ষক প্রশিক্ষণ কোর্স:\n- মোট ১৯টি সেশন আছে\n- প্রতি সেশনে ১-৩টি টপিক আছে\n- প্রথম সেশনের প্রথম টপিক আনলক থাকে\n- প্রতি টপিকে PDF, ভিডিও ও AI সহায়তা আছে\n- কুইজ পাস করে (৮০%) পরের টপিক আনলক করতে হয়\n- সব সম্পন্ন করলে সার্টিফিকেট পাবেন\n\nশুরু করতে: নিচের নেভিগেশন → 'প্রশিক্ষণ' ক্লিক করুন",

  "ভিডিও দেখা": "প্রশিক্ষণ ভিডিও দেখতে:\n১. প্রশিক্ষণ → একটি সেশন → একটি টপিক নির্বাচন করুন\n২. উপরে ৩টি ট্যাব দেখবেন\n৩. 'ভিডিও' ট্যাবে ক্লিক করুন\n৪. ভিডিও প্লে হবে\n৫. দেখা শেষ হলে কুইজ দিতে পারবেন",

  "পিডিএফ পড়া": "শিক্ষক সহায়িকা বই (PDF) পড়তে:\n১. প্রশিক্ষণ পেজে যান\n২. একটি সেশন ও টপিক নির্বাচন করুন\n৩. প্রথম ট্যাব 'শিক্ষক সহায়িকা বই' ওপেন থাকবে\n৪. স্ক্রল করে পুরো PDF পড়ুন\n৫. জুম ইন/আউট করতে পারবেন\n৬. পড়া শেষে কুইজ দিন",

  // General
  "পোর্টাল ব্যবহার": "জাদু পাঠ পোর্টাল ব্যবহারের সংক্ষিপ্ত গাইড:\n\n**নিচের নেভিগেশন (৫টি মেনু)**:\n১. হোম - ড্যাশবোর্ড, ক্লাস নির্বাচন\n২. AI টুলস - লেসন প্ল্যানার ও সহায়িকা\n৩. রিপোর্ট - মার্কস ও পারফরম্যান্স\n৪. প্রশিক্ষণ - ১৯ সেশন কোর্স\n৫. প্রোফাইল - আপনার তথ্য\n\n**মূল কাজ**:\n- শিক্ষার্থী যোগ/এডিট: ড্যাশবোর্ড → শিক্ষার্থী\n- মার্কস যোগ: রিপোর্ট পেজ\n- পাঠ পরিকল্পনা: AI টুলস → লেসন প্ল্যানার\n- প্রশিক্ষণ: কুইজ পাস করে এগিয়ে যান",

  "রিপোর্ট": "রিপোর্ট পেজ ব্যবহার:\n১. নিচের নেভিগেশন → 'রিপোর্ট' ক্লিক করুন\n২. ক্লাস ফিল্টার করুন (সব ক্লাস অথবা একটি ক্লাস)\n৩. শিক্ষার্থীর নাম দিয়ে সার্চ করুন\n৪. সবার মার্কস, গড় স্কোর, ট্রেন্ড দেখুন\n৫. 'নম্বর যোগ করুন' দিয়ে নতুন মার্কস এন্ট্রি করুন\n৬. বিষয় ভিত্তিক (বাংলা/ইংরেজি/গণিত) ফিল্টার করুন",

  "কমিউনিটি": "কমিউনিটি ফিচার:\n১. ড্যাশবোর্ড → 'দ্রুত অ্যাক্সেস' → 'কমিউনিটি' ক্লিক করুন\n২. অন্য শিক্ষকদের সাথে যুক্ত হন\n৩. অভিজ্ঞতা শেয়ার করুন\n৪. প্রশ্ন করুন ও উত্তর দিন\n৫. টিপস ও পরামর্শ পান\n৬. একসাথে শিখুন ও বৃদ্ধি করুন",
};

function generateMockResponse(question: string): string {
  const lowerQuestion = question.toLowerCase();

  // Check for exact keyword matches first
  for (const [keyword, response] of Object.entries(MOCK_RESPONSES)) {
    if (lowerQuestion.includes(keyword.toLowerCase()) || question.includes(keyword)) {
      return response;
    }
  }

  // Enhanced pattern matching for common questions

  // Student-related questions
  if (lowerQuestion.includes("শিক্ষার্থী") && (lowerQuestion.includes("যোগ") || lowerQuestion.includes("add") || lowerQuestion.includes("নতুন"))) {
    return MOCK_RESPONSES["শিক্ষার্থী যোগ"];
  }
  if (lowerQuestion.includes("শিক্ষার্থী") && (lowerQuestion.includes("এডিট") || lowerQuestion.includes("সম্পাদনা") || lowerQuestion.includes("পরিবর্তন") || lowerQuestion.includes("edit"))) {
    return MOCK_RESPONSES["শিক্ষার্থী সম্পাদনা"];
  }

  // Marks-related questions
  if ((lowerQuestion.includes("মার্কস") || lowerQuestion.includes("নম্বর") || lowerQuestion.includes("marks")) && (lowerQuestion.includes("যোগ") || lowerQuestion.includes("add") || lowerQuestion.includes("দিব") || lowerQuestion.includes("দেব"))) {
    return MOCK_RESPONSES["মার্কস যোগ"];
  }
  if ((lowerQuestion.includes("মার্কস") || lowerQuestion.includes("নম্বর") || lowerQuestion.includes("রেজাল্ট")) && (lowerQuestion.includes("দেখ") || lowerQuestion.includes("কোথায়") || lowerQuestion.includes("where"))) {
    return MOCK_RESPONSES["মার্কস দেখা"];
  }
  if ((lowerQuestion.includes("মার্কস") || lowerQuestion.includes("নম্বর")) && (lowerQuestion.includes("এডিট") || lowerQuestion.includes("সম্পাদনা") || lowerQuestion.includes("পরিবর্তন"))) {
    return MOCK_RESPONSES["মার্কস এডিট"];
  }

  // Training-related questions
  if ((lowerQuestion.includes("দ্বিতীয়") || lowerQuestion.includes("২য়") || lowerQuestion.includes("second")) && lowerQuestion.includes("টপিক")) {
    return MOCK_RESPONSES["দ্বিতীয় টপিক"];
  }
  if (lowerQuestion.includes("আনলক") || lowerQuestion.includes("unlock")) {
    return MOCK_RESPONSES["টপিক আনলক"];
  }
  if ((lowerQuestion.includes("কুইজ") || lowerQuestion.includes("quiz")) && (lowerQuestion.includes("পাস") || lowerQuestion.includes("pass"))) {
    return MOCK_RESPONSES["কুইজ পাস"];
  }
  if (lowerQuestion.includes("ভিডিও") && lowerQuestion.includes("দেখ")) {
    return MOCK_RESPONSES["ভিডিও দেখা"];
  }
  if ((lowerQuestion.includes("পিডিএফ") || lowerQuestion.includes("pdf") || lowerQuestion.includes("বই")) && lowerQuestion.includes("পড়")) {
    return MOCK_RESPONSES["পিডিএফ পড়া"];
  }

  // Profile-related questions
  if (lowerQuestion.includes("প্রোফাইল") && (lowerQuestion.includes("এডিট") || lowerQuestion.includes("সম্পাদনা") || lowerQuestion.includes("পরিবর্তন"))) {
    return MOCK_RESPONSES["প্রোফাইল এডিট"];
  }
  if (lowerQuestion.includes("ছবি") && (lowerQuestion.includes("বদল") || lowerQuestion.includes("পরিবর্তন") || lowerQuestion.includes("change"))) {
    return MOCK_RESPONSES["ছবি বদলানো"];
  }

  // Navigation questions
  if (lowerQuestion.includes("ড্যাশবোর্ড") || lowerQuestion.includes("হোম") || lowerQuestion.includes("home")) {
    return MOCK_RESPONSES["ড্যাশবোর্ড"];
  }
  if (lowerQuestion.includes("পেজ") && (lowerQuestion.includes("কোথায়") || lowerQuestion.includes("খুঁজ") || lowerQuestion.includes("যাব"))) {
    return MOCK_RESPONSES["পেজ খুঁজে"];
  }

  // Lesson planner questions
  if ((lowerQuestion.includes("পাঠ") || lowerQuestion.includes("লেসন")) && (lowerQuestion.includes("পরিকল্পনা") || lowerQuestion.includes("প্ল্যান"))) {
    if (lowerQuestion.includes("প্ল্যানার") || lowerQuestion.includes("তৈরি") || lowerQuestion.includes("বানা")) {
      return MOCK_RESPONSES["লেসন প্ল্যানার"];
    }
    return MOCK_RESPONSES["পাঠ পরিকল্পনা"];
  }

  // Report questions
  if (lowerQuestion.includes("রিপোর্ট") || lowerQuestion.includes("report")) {
    return MOCK_RESPONSES["রিপোর্ট"];
  }

  // Community questions
  if (lowerQuestion.includes("কমিউনিটি") || lowerQuestion.includes("community")) {
    return MOCK_RESPONSES["কমিউনিটি"];
  }

  // General "how to" questions
  if (lowerQuestion.includes("কীভাবে") || lowerQuestion.includes("কিভাবে") || lowerQuestion.includes("how")) {
    return "পোর্টাল ব্যবহার করা সহজ! আপনার নির্দিষ্ট প্রশ্নটি আরো বিস্তারিত করে বলুন। যেমন:\n\n- 'কীভাবে শিক্ষার্থী যোগ করব?'\n- 'কীভাবে মার্কস দেব?'\n- 'কীভাবে দ্বিতীয় টপিক আনলক করব?'\n- 'কীভাবে লেসন প্ল্যানার ব্যবহার করব?'\n- 'কীভাবে প্রোফাইল এডিট করব?'\n\nযেকোনো প্রশ্ন করুন, আমি ধাপে ধাপে সাহায্য করব!";
  }

  // Problem/Error questions
  if (lowerQuestion.includes("সমস্যা") || lowerQuestion.includes("error") || lowerQuestion.includes("কাজ করছে না")) {
    return "যদি কোনো সমস্যা হয়, এই ধাপগুলো চেষ্টা করুন:\n\n১. পেজটি রিফ্রেশ করুন (F5 চাপুন)\n২. ব্রাউজার ক্যাশ ক্লিয়ার করুন\n৩. ইন্টারনেট সংযোগ চেক করুন\n৪. লগ আউট করে আবার লগইন করুন\n৫. অন্য ব্রাউজার চেষ্টা করুন (Chrome/Firefox)\n\nনির্দিষ্ট কোনো সমস্যা হলে বিস্তারিত বলুন, আমি সাহায্য করব।";
  }

  // Where/Location questions
  if (lowerQuestion.includes("কোথায়") || lowerQuestion.includes("where")) {
    return "পোর্টালে সবকিছু খুঁজে পাওয়া সহজ!\n\n**নিচের নেভিগেশন বার থেকে**:\n• হোম - ড্যাশবোর্ড\n• AI টুলস - লেসন প্ল্যানার ও সহায়িকা\n• রিপোর্ট - মার্কস ও পারফরম্যান্স\n• প্রশিক্ষণ - শিক্ষক কোর্স\n• প্রোফাইল - আপনার তথ্য\n\n**ড্যাশবোর্ডের দ্রুত অ্যাক্সেস থেকে**:\n• শিক্ষার্থী তালিকা\n• কমিউনিটি\n• লেসন প্ল্যান\n\nকোন নির্দিষ্ট জিনিস খুঁজছেন? বলুন!";
  }

  // Default helpful response
  return `আপনার প্রশ্নের উত্তর দিতে চাই! পোর্টাল সম্পর্কে যেকোনো কিছু জানতে চাইলে জিজ্ঞাসা করুন।

**জনপ্রিয় প্রশ্ন**:
• "কীভাবে শিক্ষার্থী যোগ করব?"
• "কীভাবে মার্কস/নম্বর দেব?"
• "দ্বিতীয় টপিক কীভাবে আনলক করব?"
• "লেসন প্ল্যানার কীভাবে ব্যবহার করব?"
• "প্রোফাইল ছবি কীভাবে বদলাব?"
• "রিপোর্ট কোথায় দেখব?"

যেকোনো প্রশ্ন করুন, আমি সাহায্য করব! 😊`;
}

export async function POST(request: NextRequest) {
  try {
    const { question, chatHistory } = await request.json();

    if (!question) {
      return new Response(
        JSON.stringify({ error: "Question is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey && apiKey.length > 20) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
          model: "models/gemini-2.0-flash",
          systemInstruction: PORTAL_GUIDE_SYSTEM_PROMPT,
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 1000,
          }
        });

        const historyForGemini = (chatHistory || []).map((msg: { role: string; content: string }) => ({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.content }],
        }));

        const chat = model.startChat({ history: historyForGemini });
        // Use non-streaming API for better reliability with Next.js (with 45s timeout)
        const result = await withTimeout(
          chat.sendMessage(question),
          45000,
          "সময় শেষ হয়ে গেছে, আবার চেষ্টা করুন"
        );
        const text = result.response.text();

        // Manually chunk the response for streaming effect
        const encoder = new TextEncoder();
        const readableStream = new ReadableStream({
          async start(controller) {
            const chars = text.split("");
            for (let i = 0; i < chars.length; i++) {
              controller.enqueue(encoder.encode(chars[i]));
              // Small delay for smooth streaming effect
              await new Promise(resolve => setTimeout(resolve, 3 + Math.random() * 5));
            }
            controller.close();
          },
        });

        return new Response(readableStream, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Transfer-Encoding": "chunked",
          },
        });
      } catch (apiError) {
        console.error("Gemini API failed, using mock response:", apiError);
        // Fall through to mock response
      }
    }

    // Use mock response (simulated streaming)
    console.log("Using mock portal guide response");
    const mockResponse = generateMockResponse(question);

    const encoder = new TextEncoder();
    const readableStream = new ReadableStream({
      async start(controller) {
        // Simulate streaming by sending character by character
        for (let i = 0; i < mockResponse.length; i++) {
          controller.enqueue(encoder.encode(mockResponse[i]));
          await new Promise(resolve => setTimeout(resolve, 15 + Math.random() * 25));
        }
        controller.close();
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });

  } catch (error) {
    console.error("Portal guide API error:", error);

    return new Response(
      "দুঃখিত, এই মুহূর্তে উত্তর দিতে পারছি না। অনুগ্রহ করে আবার চেষ্টা করুন।",
      { headers: { "Content-Type": "text/plain; charset=utf-8" } }
    );
  }
}
