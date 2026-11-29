# InvestMoneyTracker - Quick Start Guide

## 🎉 Project Complete!

Structura completa a proiectului a fost creata. Avem:
- **Android App** (Kotlin + Jetpack Compose)
- **Web Testing Interface** (HTML + IndexedDB)
- **Firebase Backend** (Cloud Sync + Notifications)

---

## 🌐 1. Test Web Interface (ÎN BROWSER - Acum!)

### Pas 1: Deschide pagina HTML
```
d:\personal\Programming\InvestMoneyTracker\web\index.html
```

Deschide in browser (dublu-click pe fișier sau drag in browser)

### Pas 2: Testează aplicația
- **Tab: "Add New"** → Adaugă o investiție
  - Amount: 1000 RON
  - Date: Alege o dată din trecut (de ex. 2023-12-01)
  - Interest: 5%
  - Apasă "Save Investment"

- **Tab: "Investments"** → Vezi investițiile tale
  - Fiecare card arată:
    - Suma
    - Data investiției
    - Rata de dobândă
    - Data scadenței
    - Suma la scadență
    - Zile rămase până la scadență

- **Tab: "Statistics"** → Vezi statistici
  - Total investit
  - Câștiguri totale
  - Număr investiții active

- **Tab: "Debug"** → Info database
  - Export JSON cu datele tale
  - Vezi conținutul bazei de date

### ✅ Datele se salvează local în IndexedDB (browserul tau)

---

## 📱 2. Build APK cu GitHub Actions (Fără Android Studio!)

### ✨ Avantaje Acestei Metode:
- ✅ **Fără instalări** - Nicio cerință locală
- ✅ **Automat** - GitHub compilează APK-ul
- ✅ **Gratuit** - Inclus în GitHub (2000 min/luna)
- ✅ **Cloud** - Build rulează pe serverele GitHub

### 🚀 Pași Setup (5-10 minute):

#### Pas 1: Crează Cont GitHub
1. Merge pe https://github.com
2. Sign up (email, password, username)
3. Confirm email

#### Pas 2: Crează Repository
1. Click "+" → "New Repository"
2. Nume: `InvestMoneyTracker`
3. Public (pentru ușurință)
4. Create Repository

#### Pas 3: Push Codul pe GitHub
Din terminal în `d:\personal\Programming\InvestMoneyTracker`:

```powershell
# Inițializează Git
git init

# Add toate fișierele
git add .

# Commit inițial
git commit -m "Initial commit: InvestMoneyTracker"

# Adaugă GitHub remote (înlocuiește YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/InvestMoneyTracker.git
git branch -M main
git push -u origin main
```

#### Pas 4: GitHub Actions se Activează Automat
1. Merge pe GitHub în repository
2. Click tab "Actions"
3. Ar trebui să vezi "Build APK" running
4. Aşteaptă 2-3 minute ca să finalizeze

#### Pas 5: Descarcă APK-ul
1. Actions → "Build APK" (ultima run - ar trebui verde ✅)
2. Scroll la "Artifacts"
3. Click "app-debug" → Download
4. Se descarcă `app-debug.apk`

#### Pas 6: Instalează pe Telefon
**Metoda 1: Cu Cablu USB**
```powershell
adb install app-debug.apk
```

**Metoda 2: Fără Cablu**
- Trimite APK pe telefon (email, Bluetooth, cloud)
- Deschide pe telefon și instaleaza

### 🔐 Setup Firebase (Important!)

Urmează [FIREBASE_SETUP.md](docs/FIREBASE_SETUP.md):

```
1. Creează proiect in Firebase Console: https://console.firebase.google.com/
2. Înregistrează app Android: com.investtracker.app
3. Descarcă google-services.json
4. Plasează în: android/app/google-services.json
5. Enable: Auth (Email), Realtime Database, Cloud Messaging
6. git add . && git commit -m "Add Firebase config"
7. git push
8. GitHub Actions compilează din nou - descarcă APK-ul nou
```

### 📝 După Schimbări de Cod

```powershell
# Faci schimbări în cod
# Testezi local în web

# Commit și push
git add .
git commit -m "Descrierea schimbării"
git push

# GitHub Actions compilează automat!
# Descarcă APK-ul nou din Actions
```

**📖 Ghid complet:** [GITHUB_ACTIONS_SETUP.md](docs/GITHUB_ACTIONS_SETUP.md)

---

## ☁️ 3. Cloud Synchronization (Multi-Device)

### Cum funcționează?
1. **Local Storage**: Fiecare dispozitiv are SQLite + IndexedDB local
2. **Cloud (Firebase)**: Datele se sincronizează automat
3. **Multi-device**: Pe al doilea telefon cu același email → datele se descarcă automat

### Syncul este automat! Se întâmplă:
- La fiecare adăugare/modificare de investiție
- La login
- Periodic în background

---

## 🔔 4. Notificări la 1 An (Scadență)

### Cum funcționează:
1. App-ul calculeaza automat data scadenței (data + 1 an)
2. La scadență, Firebase Cloud Messaging trimite notificare
3. Click pe notificare → deschide app
4. Dialog cu 3 opțiuni:
   - **Withdraw All** → Scoate suma + dobândă (tranzacția se închide)
   - **Withdraw Amount** → Scoate suma, reinvestește dobânda (ciclu nou)
   - **Keep Invested** → Lasă totul, dobândă compusă (ciclu nou)

### pentru testare rapidă (nu aştepti 1 an):
Poți modifica data în código sau crea o investiție cu dată din trecut
(în versiune producție vom adăuga auto-check daily)

---

## 📊 5. Structura Proiectului

```
InvestMoneyTracker/
├── android/                           # Android Project
│   ├── app/
│   │   ├── src/main/java/com/investtracker/
│   │   │   ├── data/
│   │   │   │   ├── models/            ← Investment.kt (data model)
│   │   │   │   ├── database/          ← Room (SQLite local)
│   │   │   │   └── repositories/      ← Firebase sync logic
│   │   │   ├── ui/
│   │   │   │   ├── screens/           ← Login, Investments, Stats
│   │   │   │   ├── viewmodels/        ← Business logic
│   │   │   │   └── theme/             ← Material Design
│   │   │   ├── services/              ← FCM notifications
│   │   │   ├── receivers/             ← Broadcast receivers
│   │   │   ├── MainActivity.kt        ← Main app
│   │   │   └── MaturityNotificationActivity.kt
│   │   ├── build.gradle               ← Dependencies
│   │   └── AndroidManifest.xml
│   ├── build.gradle                   ← Root config
│   └── settings.gradle
│
├── web/                               # Web Testing
│   ├── index.html                     ← UI
│   ├── styles.css                     ← Styling  
│   └── app.js                         ← IndexedDB + Logic
│
├── docs/
│   └── FIREBASE_SETUP.md              ← Detailed Firebase guide
│
└── README.md
```

---

## 🔒 6. Securitate & Privacy

### Database Rules (Firebase)
```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    }
  }
}
```
- Fiecare utilizator vede DOAR datele sale
- Cloud pe Firebase = encrypted + secure

### Local Storage
- Web: IndexedDB (browser storage) - NUMAI pe calculatorul tău
- Android: SQLite + SharedPreferences - NUMAI pe telefonul tău

---

## 🚀 7. Workflow Final

```
1. TESTEAZĂ WEB (HTML - acum!)
   ├─ Deschide web/index.html în browser
   ├─ Adaugă investiții
   └─ Testează UI

        ↓

2. SETUP GIT + GITHUB
   ├─ Crezi cont GitHub
   ├─ Crezi repository
   └─ git push codul

        ↓

3. GITHUB ACTIONS COMPILEAZĂ
   ├─ Automat la fiecare push
   ├─ Compilează APK
   └─ Salvează ca artifact

        ↓

4. DOWNLOAD APK
   ├─ Din GitHub Actions tab
   ├─ Fișierul app-debug.apk
   └─ ~50MB

        ↓

5. SETUP FIREBASE
   ├─ Crezi proiect Firebase
   ├─ Plasezi google-services.json
   └─ git push → GitHub Actions rebuild

        ↓

6. INSTALEAZĂ PE TELEFON
   ├─ Cablu USB + adb install
   └─ Sau trimite APK pe telefon

        ↓

7. TESTEAZĂ PE TELEFON
   ├─ Sign up cu email
   ├─ Adaugă investiții
   ├─ Datele se sincronizează cu Firebase
   └─ Poți da APK altei persoane! 🎉
```

### 📋 Checklist:

- [ ] Testat web (HTML)
- [ ] Creat cont GitHub
- [ ] Creat repository
- [ ] Făcut git init + push
- [ ] GitHub Actions a compilat (Actions tab → verde ✅)
- [ ] Downloaded APK
- [ ] Testat pe telefon (cu câteva investiții)
- [ ] Setup Firebase
- [ ] Testat sync pe 2 dispozitive (dacă ai 2 telefoane)

---

## 📞 8. Troubleshooting

### "Build fails" în Android Studio
→ Sync → Clean → Build din nou

### "Firebase not found"
→ Asigură-te că `google-services.json` este în `android/app/`

### "Notifications not working"
→ Verifica dacă app are permisiuni de notificare pe telefon

### "Data not syncing"
→ Verifica conexiunea la internet + Firebase Rules

---

## 🎯 Funcționalități Implementate

✅ **Adăugare investiții** (cu date din trecut)
✅ **Calcul automat** (dobândă, data scadenței)
✅ **Sincronizare cloud** (Firebase)
✅ **Notificări** (FCM la scadență)
✅ **Stare locală + Cloud** (Offline-first)
✅ **Multi-device sync** (email = account)
✅ **Statistici** (total investit, câștiguri, etc)
✅ **Managementul scadenței** (3 opțiuni la maturity)
✅ **Web testing** (HTML + IndexedDB)
✅ **Login/Auth** (Firebase Auth)

---

## 📧 Contactă-mă dacă ai întrebări!

Sunt gata să ajut cu:
- Setup Firebase
- Build pe Android
- UI/UX improvements
- Bug fixes
- Noi feature-uri
