# GitHub Actions Setup - Build APK Automat

## ✅ De ce GitHub Actions?

- ✅ **Gratuit** - Inclus în GitHub (2000 min/luna)
- ✅ **Automat** - Se compilează la fiecare push
- ✅ **Cloud** - Nu trebuie nimic pe calculatorul tău
- ✅ **Easy** - Tu doar scrii cod și faci push

---

## 🚀 Pași Setup (5-10 minute)

### **Pas 1: Creează cont GitHub**
1. Merge pe https://github.com
2. Sign up (email, password, username)
3. Confirm email (check inbox)

### **Pas 2: Creează Repository**
1. Click "+" → "New Repository"
2. Nume: `InvestMoneyTracker`
3. Descriere: "Mobile investment tracker app"
4. Public (să poți descărca APK-ul ușor)
5. Click "Create Repository"

### **Pas 3: Inicializează Git Local**

Din terminal în folder `d:\personal\Programming\InvestMoneyTracker`:

```powershell
cd d:\personal\Programming\InvestMoneyTracker

# Inițializează repo local
git init

# Add toate fișierele
git add .

# Commit inițial
git commit -m "Initial commit: InvestMoneyTracker project"

# Adaugă remote (GitHub URL)
git remote add origin https://github.com/YOUR_USERNAME/InvestMoneyTracker.git

# Push pe main branch
git branch -M main
git push -u origin main
```

**Înlocuiește `YOUR_USERNAME` cu username-ul tău GitHub!**

### **Pas 4: GitHub Actions se Activează Automat**

După push:
1. Merge pe GitHub în repository
2. Click tab "Actions"
3. Ar trebui să vezi "Build APK" running
4. Asteaptă 2-3 minute ca să finalizeze

---

## 📥 Descarcă APK-ul

### După Build Successfully (verde ✅)

1. Merge pe tab "Actions"
2. Click pe "Build APK" (ultima run)
3. Scroll jos → "Artifacts"
4. Click pe "app-debug" → Download
5. Se descarcă `app-debug.apk`

---

## 📱 Instalează pe Telefon

### Metoda 1: Cu Cablu USB
```powershell
# Conectează telefonul
# Copiază APK-ul pe telefon sau:
adb install app-debug.apk
```

### Metoda 2: Fără Cablu
1. Trimite APK-ul pe telefon (email, Bluetooth, cloud)
2. Deschide pe telefon
3. Instaleaza (permitere pentru app necunoscut)

---

## 🔄 După ce Schimbi Codul

```powershell
# Faci schimbări în cod
# Testezi local în web

# Deci faci commit
git add .
git commit -m "Descrierea schimbărilor"

# Push pe GitHub
git push

# GitHub Actions compilează din nou automat!
# Descărci APK-ul nou din Actions
```

---

## ⚠️ Dacă Build Fails

**Verifica log-ul:**
1. Actions → Build APK (ultima run)
2. Click pe "build"
3. Scroll la erori (roșu)

**Erori comune:**
- `google-services.json not found` → Plasează în `android/app/google-services.json`
- `Gradle not found` → Verifică fișierul build.gradle (ar trebui ok)

---

## 🔐 Google Services JSON (Firebase)

**Trebuie să plasezi `google-services.json` înainte de push:**

1. Creezi proiect Firebase (https://console.firebase.google.com/)
2. Download `google-services.json`
3. Plasezi în `android/app/google-services.json`
4. `git add .` și `git commit`
5. `git push`

**NU UPLOADĂ PE GITHUB dacă vrei secret!** 
(firebase keys vor fi public pe GitHub)

**Alternative:**
- Folosire GitHub Secrets (avansat)
- Build local în Android Studio dacă vrei secret

---

## 💡 Pași Rapizi

```powershell
# 1. Setare inițială (o singură dată)
git init
git add .
git commit -m "Initial"
git remote add origin https://github.com/USERNAME/InvestMoneyTracker.git
git branch -M main
git push -u origin main

# 2. După ce schimbi codul (repeți)
git add .
git commit -m "Descrierea schimbării"
git push

# 3. Descarcă APK din GitHub Actions
# (fără altă comandă, e automat!)
```

---

## ✅ Checklist

- [ ] Creat cont GitHub
- [ ] Creat repository
- [ ] `git init` local
- [ ] `git push` pe main
- [ ] GitHub Actions a compilat (Actions tab → verde ✅)
- [ ] Downloaded APK
- [ ] Instalat pe telefon
- [ ] App se deschide pe telefon

---

## 🎯 Rezultat Final

```
Calculatorul Tău (VS Code)
  ├─ Scrii cod Kotlin
  ├─ Testezi web (HTML)
  └─ git push

        ↓

GitHub Actions (Cloud - automat)
  ├─ Compilează APK
  ├─ Testează (dacă setup)
  └─ Salvează APK

        ↓

Tu descărci APK din GitHub

        ↓

Instalezi pe Telefon (USB sau Bluetooth)

        ↓

APK rulează pe telefon! 🎉
```

---

## 🆘 Probleme?

**Git not recognized:**
- Instalează Git: https://git-scm.com/download/win
- Restart terminal
- Reîncercă

**Push rejected:**
- Verifica că username/password sunt corecte
- Sau folosește GitHub token (avansat)

**APK not downloading:**
- Verifica dacă Actions build a succedat (verde)
- Scroll în Actions la "Artifacts"

---

## 🚀 Gata!

Acum:
1. Push codul pe GitHub
2. GitHub compilează APK automat
3. Tu descărci și testezi pe telefon
4. Firebase sync funcționează
5. Poți da APK-ul altei persoane! 🎉

Sunt aici dacă ai orice issue! 💬
