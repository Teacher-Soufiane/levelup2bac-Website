import type { Locale } from "@/i18n/config";

/**
 * Privacy policy and terms of use, copied from the teacher's draft doc
 * "Level UP 2BAC: privacy policy and terms (drafts)". The CNDP declaration
 * number is left out until the teacher receives it.
 */
export type LegalBlock =
  | { h: string }
  | { p: string }
  | { ul: { b?: string; t: string }[] };

export type LegalDoc = { title: string; updated: string; blocks: LegalBlock[] };

export const CONTACT_EMAIL = "levelup2bac@gmail.com";

const privacy: Record<Locale, LegalDoc> = {
  en: {
    title: "Privacy policy",
    updated: "Last updated: 11 December 2026",
    blocks: [
      {
        p: "Level-UP 2BAC (www.levelup2bac.com) is an online English course for Moroccan 2BAC students, run by Soufiane Ghassmi. This page explains what personal data we collect, why, and what you can do about it. We follow Moroccan Law 09-08 on the protection of personal data.",
      },
      { h: "What we collect" },
      {
        ul: [
          { b: "Account details:", t: "your name, email address and password. Your password is stored scrambled, so we can never read it. If you sign in with Google, we receive your name and email address from Google." },
          { b: "Learning data:", t: "the lessons you open and finish, video watch time, quiz answers and scores, and the certificates you earn." },
          { b: "Payment details:", t: "the receipt you upload after paying by bank transfer or CashPlus. We never ask for or store card numbers." },
          { b: "Delivery details:", t: "your phone number and address, only if you order something we send by post." },
          { b: "Technical data:", t: "small files (cookies) that keep you signed in and remember your language. We use no advertising or tracking cookies." },
        ],
      },
      { h: "Why we use it" },
      {
        ul: [
          { t: "To create your account and let you sign in." },
          { t: "To show your progress, mark quizzes and issue certificates." },
          { t: "To check your payment and unlock the courses you paid for." },
          { t: "To deliver what you ordered." },
          { t: "To answer your messages and keep the site safe." },
        ],
      },
      { p: "We do not sell your data, and we do not use it for advertising." },
      { h: "Who else handles it" },
      { p: "We use a few trusted services to run the site. They handle your data only to provide their service to us:" },
      {
        ul: [
          { b: "Supabase:", t: "stores accounts, learning data and uploaded receipts, and handles sign-in." },
          { b: "Vercel:", t: "hosts the website." },
          { b: "Bunny:", t: "streams the course videos." },
          { b: "Google:", t: "only if you choose \"Sign in with Google\"." },
          { t: "An email service: sends sign-up confirmations and password reset emails." },
        ],
      },
      { p: "Some of these services store data on servers outside Morocco. These services protect your data with security measures of their own." },
      { h: "Students under 18" },
      { p: "Many of our students are under 18. If you are under 18, please ask a parent or guardian to read this page and agree before you create an account. A parent or guardian can contact us at any time to see or delete their child's data." },
      { h: "How long we keep it" },
      { p: "We keep your data while your account is open. If you close your account, we delete your data within 30 days, except payment records, which we keep as long as Moroccan accounting and tax law requires." },
      { h: "Your rights" },
      { p: "Under Law 09-08 you can ask to see your data, correct it, or have it deleted, and you can object to its use for a legitimate reason. Write to us at levelup2bac@gmail.com and we will answer within 30 days. You can also complain to the CNDP (Commission Nationale de contrôle de la protection des Données à caractère Personnel)." },
      { h: "How we protect it" },
      { p: "The site uses an encrypted connection (HTTPS). Each student can only see their own data, and only the site owner can reach the admin pages, protected by two-step login." },
      { h: "Changes" },
      { p: "If we change this policy, we will update the date at the top and tell you on the site before the change applies." },
      { h: "Contact" },
      { p: "Soufiane Ghassmi, Level-UP 2BAC, levelup2bac@gmail.com" },
    ],
  },
  fr: {
    title: "Politique de confidentialité",
    updated: "Dernière mise à jour : 11 décembre 2026",
    blocks: [
      {
        p: "Level-UP 2BAC (www.levelup2bac.com) est un cours d'anglais en ligne pour les élèves marocains de 2BAC, géré par Soufiane Ghassmi. Cette page explique quelles données personnelles nous collectons, pourquoi, et quels sont vos droits. Nous respectons la loi marocaine n° 09-08 relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel.",
      },
      { h: "Ce que nous collectons" },
      {
        ul: [
          { b: "Données de compte :", t: "votre nom, votre adresse e-mail et votre mot de passe. Le mot de passe est enregistré sous forme chiffrée : nous ne pouvons jamais le lire. Si vous vous connectez avec Google, Google nous transmet votre nom et votre adresse e-mail." },
          { b: "Données d'apprentissage :", t: "les leçons ouvertes et terminées, le temps de visionnage des vidéos, vos réponses et notes aux quiz, et les certificats obtenus." },
          { b: "Données de paiement :", t: "le reçu que vous téléversez après un virement bancaire ou un paiement CashPlus. Nous ne demandons et ne conservons jamais de numéro de carte." },
          { b: "Données de livraison :", t: "votre numéro de téléphone et votre adresse, uniquement si vous commandez un article envoyé par la poste." },
          { b: "Données techniques :", t: "de petits fichiers (cookies) qui vous gardent connecté et retiennent votre langue. Nous n'utilisons aucun cookie publicitaire ou de suivi." },
        ],
      },
      { h: "Pourquoi nous les utilisons" },
      {
        ul: [
          { t: "Créer votre compte et vous permettre de vous connecter." },
          { t: "Afficher votre progression, corriger les quiz et délivrer les certificats." },
          { t: "Vérifier votre paiement et ouvrir les cours achetés." },
          { t: "Livrer votre commande." },
          { t: "Répondre à vos messages et protéger le site." },
        ],
      },
      { p: "Nous ne vendons pas vos données et ne les utilisons pas à des fins publicitaires." },
      { h: "Qui d'autre les traite" },
      { p: "Nous utilisons quelques services de confiance pour faire fonctionner le site. Ils traitent vos données uniquement pour nous fournir leur service :" },
      {
        ul: [
          { b: "Supabase :", t: "stocke les comptes, les données d'apprentissage et les reçus, et gère la connexion." },
          { b: "Vercel :", t: "héberge le site." },
          { b: "Bunny :", t: "diffuse les vidéos des cours." },
          { b: "Google :", t: "uniquement si vous choisissez « Se connecter avec Google »." },
          { t: "Un service d'e-mail : envoie les e-mails de confirmation d'inscription et de réinitialisation du mot de passe." },
        ],
      },
      { p: "Certains de ces services stockent des données sur des serveurs situés hors du Maroc. Ces services protègent vos données par leurs propres mesures de sécurité." },
      { h: "Élèves de moins de 18 ans" },
      { p: "Beaucoup de nos élèves ont moins de 18 ans. Si c'est votre cas, demandez à un parent ou tuteur de lire cette page et de donner son accord avant de créer un compte. Un parent ou tuteur peut nous contacter à tout moment pour consulter ou supprimer les données de son enfant." },
      { h: "Durée de conservation" },
      { p: "Nous conservons vos données tant que votre compte est ouvert. Si vous fermez votre compte, nous les supprimons sous 30 jours, sauf les justificatifs de paiement, que nous gardons aussi longtemps que la loi comptable et fiscale marocaine l'exige." },
      { h: "Vos droits" },
      { p: "Selon la loi 09-08, vous pouvez demander l'accès à vos données, leur rectification ou leur suppression, et vous opposer à leur traitement pour un motif légitime. Écrivez-nous à levelup2bac@gmail.com ; nous répondrons sous 30 jours. Vous pouvez aussi saisir la CNDP (Commission Nationale de contrôle de la protection des Données à caractère Personnel)." },
      { h: "Sécurité" },
      { p: "Le site utilise une connexion chiffrée (HTTPS). Chaque élève ne voit que ses propres données, et seul le responsable du site accède aux pages d'administration, protégées par une connexion en deux étapes." },
      { h: "Modifications" },
      { p: "Si nous modifions cette politique, nous mettrons à jour la date ci-dessus et vous en informerons sur le site avant l'entrée en vigueur." },
      { h: "Contact" },
      { p: "Soufiane Ghassmi, Level-UP 2BAC, levelup2bac@gmail.com" },
    ],
  },
  ar: {
    title: "سياسة الخصوصية",
    updated: "آخر تحديث: 11 دجنبر 2026",
    blocks: [
      {
        p: "Level-UP 2BAC (www.levelup2bac.com) دروس إنجليزية عبر الإنترنت لتلاميذ الثانية باكالوريا بالمغرب، يشرف عليها الأستاذ سفيان غصمي. توضح هذه الصفحة المعطيات الشخصية التي نجمعها، ولماذا نجمعها، وما هي حقوقك. نلتزم بالقانون المغربي رقم 09-08 المتعلق بحماية الأشخاص الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي.",
      },
      { h: "ما الذي نجمعه" },
      {
        ul: [
          { b: "معطيات الحساب:", t: "اسمك وبريدك الإلكتروني وكلمة المرور. تُحفظ كلمة المرور بشكل مشفّر، فلا يمكننا قراءتها أبداً. إذا سجّلت الدخول عبر Google، يرسل لنا Google اسمك وبريدك الإلكتروني." },
          { b: "معطيات التعلّم:", t: "الدروس التي تفتحها وتُنهيها، ومدة مشاهدة الفيديوهات، وأجوبتك ونقطك في الاختبارات، والشهادات التي تحصل عليها." },
          { b: "معطيات الأداء:", t: "وصل الأداء الذي ترفعه بعد التحويل البنكي أو عبر CashPlus. لا نطلب أبداً رقم البطاقة البنكية ولا نحتفظ به." },
          { b: "معطيات التوصيل:", t: "رقم هاتفك وعنوانك، فقط إذا طلبت شيئاً نرسله عبر البريد." },
          { b: "معطيات تقنية:", t: "ملفات صغيرة (كوكيز) تُبقيك متصلاً وتتذكّر لغتك. لا نستعمل أي كوكيز للإشهار أو للتتبّع." },
        ],
      },
      { h: "لماذا نستعملها" },
      {
        ul: [
          { t: "لإنشاء حسابك وتمكينك من تسجيل الدخول." },
          { t: "لعرض تقدّمك وتصحيح الاختبارات ومنح الشهادات." },
          { t: "للتحقق من أدائك وفتح الدروس التي اشتريتها." },
          { t: "لتوصيل طلبك." },
          { t: "للرد على رسائلك وحماية الموقع." },
        ],
      },
      { p: "لا نبيع معطياتك ولا نستعملها لأغراض إشهارية." },
      { h: "من يعالجها غيرنا" },
      { p: "نستعمل بعض الخدمات الموثوقة لتشغيل الموقع، ولا تعالج معطياتك إلا لتقديم خدمتها لنا:" },
      {
        ul: [
          { b: "Supabase:", t: "يحفظ الحسابات ومعطيات التعلّم ووصولات الأداء، ويتكفّل بتسجيل الدخول." },
          { b: "Vercel:", t: "يستضيف الموقع." },
          { b: "Bunny:", t: "يبثّ فيديوهات الدروس." },
          { b: "Google:", t: "فقط إذا اخترت «تسجيل الدخول عبر Google»." },
          { t: "خدمة بريد إلكتروني: ترسل رسائل تأكيد التسجيل وإعادة تعيين كلمة المرور." },
        ],
      },
      { p: "بعض هذه الخدمات تحفظ المعطيات على خوادم خارج المغرب. وتحمي هذه الخدمات المعطيات بإجراءات أمان خاصة بها." },
      { h: "التلاميذ دون 18 سنة" },
      { p: "كثير من تلاميذنا دون 18 سنة. إذا كنت كذلك، اطلب من أحد والديك أو وليّ أمرك قراءة هذه الصفحة والموافقة عليها قبل إنشاء الحساب. يمكن للوالدين أو وليّ الأمر التواصل معنا في أي وقت للاطلاع على معطيات أبنائهم أو حذفها." },
      { h: "مدة الاحتفاظ" },
      { p: "نحتفظ بمعطياتك ما دام حسابك مفتوحاً. إذا أغلقت حسابك، نحذفها خلال 30 يوماً، باستثناء وثائق الأداء التي نحتفظ بها طوال المدة التي يفرضها القانون المحاسبي والضريبي المغربي." },
      { h: "حقوقك" },
      { p: "يمنحك القانون 09-08 الحق في الاطلاع على معطياتك وتصحيحها وحذفها، والتعرّض على معالجتها لسبب مشروع. راسلنا على levelup2bac@gmail.com وسنجيبك خلال 30 يوماً. ويمكنك أيضاً تقديم شكاية إلى اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي (CNDP)." },
      { h: "كيف نحميها" },
      { p: "يستعمل الموقع اتصالاً مشفّراً (HTTPS). لا يرى كل تلميذ إلا معطياته الخاصة، ولا يدخل إلى صفحات الإدارة إلا المسؤول عن الموقع، وهي محمية بتسجيل دخول على خطوتين." },
      { h: "التعديلات" },
      { p: "إذا عدّلنا هذه السياسة، سنحدّث التاريخ أعلاه ونُخبرك على الموقع قبل أن يبدأ العمل بالتعديل." },
      { h: "التواصل" },
      { p: "الأستاذ سفيان غصمي، Level-UP 2BAC، levelup2bac@gmail.com" },
    ],
  },
};

const terms: Record<Locale, LegalDoc> = {
  en: {
    title: "Terms of use",
    updated: "Last updated: 11 December 2026",
    blocks: [
      { p: "These terms apply to everyone who uses Level-UP 2BAC (www.levelup2bac.com), run by Soufiane Ghassmi. By creating an account, you agree to them. If you are under 18, a parent or guardian must read and accept them with you." },
      { h: "Your account" },
      {
        ul: [
          { t: "One account per person. Give your real name and an email address you use." },
          { t: "Keep your password private. You are responsible for what happens on your account." },
          { t: "Sharing your account or your login with other people is not allowed." },
        ],
      },
      { h: "Courses and access" },
      {
        ul: [
          { t: "Free lessons are open to every signed-in student." },
          { t: "A paid course opens once we have checked your payment receipt. This usually takes up to 48 hours." },
          { t: "You keep access to a paid course until the end of the current school year, after the national 2BAC exam." },
        ],
      },
      { h: "Payment and refunds" },
      {
        ul: [
          { t: "Prices are shown on the site in Moroccan dirhams (MAD)." },
          { t: "You pay by bank transfer or CashPlus to the details shown at checkout and upload your receipt, or you pay cash on delivery where it is offered." },
          { t: "You can ask for a full refund within 7 days of payment if you have watched less than 20% of the course. After that, payments are not refunded." },
        ],
      },
      { h: "Course content" },
      { p: "All lessons, videos, quizzes, PDFs and booklets belong to Level-UP 2BAC. You may use them for your own study only. You may not copy, record, download, share, sell or publish them anywhere else." },
      { h: "Behaviour" },
      { p: "Use the site honestly. Do not try to reach other students' data, get around payment, or disrupt the site. Be respectful in any message you send." },
      { h: "Certificates" },
      { p: "Certificates show that you completed a course on Level-UP 2BAC. They are not an official diploma from the Ministry of Education." },
      { h: "What we can and can't promise" },
      { p: "We work hard to keep the site running and the content accurate, but we can't promise the site will never be down or that you will get a particular exam result. Your result depends on your own work." },
      { h: "Closing an account" },
      { p: "You can ask us to close your account at any time. We may suspend or close an account that breaks these terms, for example by sharing paid content. If we do, we will tell you why." },
      { h: "Changes" },
      { p: "If we change these terms, we will update the date at the top and tell you on the site before the change applies." },
      { h: "Law" },
      { p: "These terms follow Moroccan law. Any dispute goes to the competent courts of Morocco." },
      { h: "Contact" },
      { p: "Soufiane Ghassmi, Level-UP 2BAC, levelup2bac@gmail.com" },
    ],
  },
  fr: {
    title: "Conditions d'utilisation",
    updated: "Dernière mise à jour : 11 décembre 2026",
    blocks: [
      { p: "Ces conditions s'appliquent à toute personne qui utilise Level-UP 2BAC (www.levelup2bac.com), géré par Soufiane Ghassmi. En créant un compte, vous les acceptez. Si vous avez moins de 18 ans, un parent ou tuteur doit les lire et les accepter avec vous." },
      { h: "Votre compte" },
      {
        ul: [
          { t: "Un compte par personne. Indiquez votre vrai nom et une adresse e-mail que vous utilisez." },
          { t: "Gardez votre mot de passe secret. Vous êtes responsable de ce qui se passe sur votre compte." },
          { t: "Il est interdit de partager votre compte ou vos identifiants avec d'autres personnes." },
        ],
      },
      { h: "Cours et accès" },
      {
        ul: [
          { t: "Les leçons gratuites sont ouvertes à tout élève connecté." },
          { t: "Un cours payant s'ouvre une fois votre reçu de paiement vérifié, en général sous 48 heures." },
          { t: "Vous gardez l'accès à un cours payant jusqu'à la fin de l'année scolaire en cours, après l'examen national du 2BAC." },
        ],
      },
      { h: "Paiement et remboursement" },
      {
        ul: [
          { t: "Les prix sont affichés sur le site en dirhams marocains (MAD)." },
          { t: "Vous payez par virement bancaire ou CashPlus aux coordonnées indiquées lors du paiement et vous téléversez votre reçu, ou vous payez à la livraison lorsque c'est proposé." },
          { t: "Vous pouvez demander un remboursement complet dans les 7 jours suivant le paiement si vous avez regardé moins de 20 % du cours. Passé ce délai, les paiements ne sont pas remboursés." },
        ],
      },
      { h: "Contenu des cours" },
      { p: "Toutes les leçons, vidéos, quiz, PDF et livrets appartiennent à Level-UP 2BAC. Vous pouvez les utiliser uniquement pour votre propre apprentissage. Il est interdit de les copier, enregistrer, télécharger, partager, vendre ou publier ailleurs." },
      { h: "Comportement" },
      { p: "Utilisez le site honnêtement. N'essayez pas d'accéder aux données d'autres élèves, de contourner le paiement ou de perturber le site. Restez respectueux dans vos messages." },
      { h: "Certificats" },
      { p: "Les certificats attestent que vous avez terminé un cours sur Level-UP 2BAC. Ce ne sont pas des diplômes officiels du ministère de l'Éducation nationale." },
      { h: "Ce que nous pouvons promettre" },
      { p: "Nous faisons tout pour que le site fonctionne et que le contenu soit exact, mais nous ne pouvons pas garantir que le site ne sera jamais interrompu, ni un résultat précis à l'examen. Votre résultat dépend de votre travail." },
      { h: "Fermeture d'un compte" },
      { p: "Vous pouvez demander la fermeture de votre compte à tout moment. Nous pouvons suspendre ou fermer un compte qui ne respecte pas ces conditions, par exemple en partageant du contenu payant. Dans ce cas, nous vous en expliquerons la raison." },
      { h: "Modifications" },
      { p: "Si nous modifions ces conditions, nous mettrons à jour la date ci-dessus et vous en informerons sur le site avant l'entrée en vigueur." },
      { h: "Droit applicable" },
      { p: "Ces conditions sont soumises au droit marocain. Tout litige relève des tribunaux marocains compétents." },
      { h: "Contact" },
      { p: "Soufiane Ghassmi, Level-UP 2BAC, levelup2bac@gmail.com" },
    ],
  },
  ar: {
    title: "شروط الاستخدام",
    updated: "آخر تحديث: 11 دجنبر 2026",
    blocks: [
      { p: "تسري هذه الشروط على كل من يستعمل Level-UP 2BAC (www.levelup2bac.com)، الذي يشرف عليه الأستاذ سفيان غصمي. بإنشائك حساباً فإنك توافق عليها. إذا كان عمرك أقل من 18 سنة، يجب أن يقرأها أحد والديك أو وليّ أمرك ويوافق عليها معك." },
      { h: "حسابك" },
      {
        ul: [
          { t: "حساب واحد لكل شخص. استعمل اسمك الحقيقي وبريداً إلكترونياً تستعمله فعلاً." },
          { t: "احتفظ بكلمة المرور لنفسك، فأنت مسؤول عمّا يحدث في حسابك." },
          { t: "يُمنع مشاركة حسابك أو معلومات الدخول مع أشخاص آخرين." },
        ],
      },
      { h: "الدروس والولوج" },
      {
        ul: [
          { t: "الدروس المجانية متاحة لكل تلميذ مسجّل." },
          { t: "يُفتح الدرس المؤدّى عنه بعد التحقق من وصل الأداء، وغالباً خلال 48 ساعة." },
          { t: "يبقى لك الولوج إلى الدرس المؤدّى عنه حتى نهاية السنة الدراسية الجارية، بعد الامتحان الوطني للباكالوريا." },
        ],
      },
      { h: "الأداء والاسترجاع" },
      {
        ul: [
          { t: "الأسعار معروضة على الموقع بالدرهم المغربي." },
          { t: "تؤدي عبر التحويل البنكي أو CashPlus إلى المعلومات المعروضة عند الأداء ثم ترفع وصل الأداء، أو تؤدي عند التسليم حين يكون ذلك متاحاً." },
          { t: "يمكنك طلب استرجاع كامل المبلغ خلال 7 أيام من الأداء إذا شاهدت أقل من 20% من الدرس. بعد ذلك لا يُسترجع المبلغ." },
        ],
      },
      { h: "محتوى الدروس" },
      { p: "جميع الدروس والفيديوهات والاختبارات وملفات PDF والكتيّبات ملك لـ Level-UP 2BAC. يمكنك استعمالها لمراجعتك الشخصية فقط، ويُمنع نسخها أو تسجيلها أو تحميلها أو مشاركتها أو بيعها أو نشرها في أي مكان آخر." },
      { h: "السلوك" },
      { p: "استعمل الموقع بنزاهة. لا تحاول الوصول إلى معطيات تلاميذ آخرين، أو التحايل على الأداء، أو تعطيل الموقع. احترم الآخرين في رسائلك." },
      { h: "الشهادات" },
      { p: "تُثبت الشهادات أنك أنهيت درساً على Level-UP 2BAC، وليست شهادة رسمية صادرة عن وزارة التربية الوطنية." },
      { h: "ما يمكننا أن نعد به" },
      { p: "نبذل جهدنا ليعمل الموقع بشكل جيد ويكون المحتوى صحيحاً، لكن لا يمكننا أن نضمن ألّا يتوقف الموقع أبداً، ولا أن نضمن نتيجة معيّنة في الامتحان. نتيجتك تعتمد على عملك أنت." },
      { h: "إغلاق الحساب" },
      { p: "يمكنك طلب إغلاق حسابك في أي وقت. ويمكننا إيقاف أو إغلاق أي حساب يخالف هذه الشروط، كمشاركة المحتوى المؤدّى عنه، وسنخبرك بالسبب." },
      { h: "التعديلات" },
      { p: "إذا عدّلنا هذه الشروط، سنحدّث التاريخ أعلاه ونُخبرك على الموقع قبل أن يبدأ العمل بالتعديل." },
      { h: "القانون المطبّق" },
      { p: "تخضع هذه الشروط للقانون المغربي، ويُعرض أي نزاع على المحاكم المغربية المختصة." },
      { h: "التواصل" },
      { p: "الأستاذ سفيان غصمي، Level-UP 2BAC، levelup2bac@gmail.com" },
    ],
  },
};

export function legalDoc(kind: "privacy" | "terms", locale: Locale): LegalDoc {
  return (kind === "privacy" ? privacy : terms)[locale];
}
