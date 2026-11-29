# 🎯 GitHub Setup în Pași Simpli

## 1️⃣ Crează Cont GitHub (2 min)

Merge pe https://github.com
- Click "Sign up"
- Email: (email personal)
- Username: (apare pe GitHub - ex: john_doe)
- Password: (sigur!)
- Confirm email (check inbox)

✅ Gata!

---

## 2️⃣ Crează Repository (1 min)

Logat pe GitHub:
1. Click "+" din colțul dreapta sus
2. Click "New repository"
3. Name: `InvestMoneyTracker`
4. Description: "Mobile investment tracker"
5. Public (NU private)
6. **CREATE REPOSITORY**

**Copie URL-ul din pagina care apare:**
```
https://github.com/YOUR_USERNAME/InvestMoneyTracker.git
```

✅ Gata!

---

## 3️⃣ Deschide PowerShell

**Windows Start → PowerShell**

```powershell
cd d:\personal\Programming\InvestMoneyTracker
```

---

## 4️⃣ Setup Git Comenzi

Paste aceste comenzi una câte una:

```powershell
git config --global user.name "Your Name"
git config --global user.email "your@email.com"
```

---

## 5️⃣ Initialize Repository Local

Paste aceste comenzi:

```powershell
git init
git add .
git commit -m "Initial commit: InvestMoneyTracker"
```

---

## 6️⃣ Connect la GitHub

**IMPORTANTE: Înlocuiește `YOUR_USERNAME` cu USERNAME-ul tău GitHub!**

```powershell
git remote add origin https://github.com/YOUR_USERNAME/InvestMoneyTracker.git
git branch -M main
git push -u origin main
```

**Se va cere:**
- Username: (USERNAME-ul tău GitHub)
- Password: (PASSWORD-ul tău GitHub sau token - șterg dacă e cere)

---

## ✅ DONE!

Codul tău e pe GitHub!

- Merge pe https://github.com/YOUR_USERNAME/InvestMoneyTracker
- Ar trebui să vezi toate fișierele
- Click tab "Actions"
- Ar trebui "Build APK" running

**Asteaptă 2-3 minute...** ⏳

---

## 📥 Descarcă APK-ul

Odata ce Build succeeds (verde ✅):

1. Click "Actions" tab
2. Click "Build APK" (run-ul cu ✅)
3. Scroll jos → "Artifacts"
4. Click "app-debug" → Download
5. Se descarcă `app-debug.apk`

---

## 📱 Instalează pe Telefon

**Opție 1: Cablu USB**
```powershell
adb install app-debug.apk
```

**Opție 2: Fără cablu**
- Copiază `app-debug.apk` pe telefon (email, cloud)
- Deschide pe telefon
- Instaleaza

---

## 🎉 Gata!

App-ul pe telefon!

- Sign up cu email
- Testează investiții
- Datele se salvează local

Următoare: Setup Firebase pentru cloud sync.

---

## ⚠️ Dacă Ceva Merg Greșit

**Build failed în Actions?**
- Merge pe GitHub → Actions
- Click Build APK (runa cu ❌)
- Scroll la erori (roșu)
- Și eu pot ajuta!

**Push-ul nu merge?**
```powershell
git status  # Vede fișiere
git log     # Vede commits
```

**Git not found?**
- Instalează: https://git-scm.com/download/win
- Restart PowerShell

---

## 🔄 După ce Schimbi Codul

```powershell
git add .
git commit -m "Descrierea schimbării"
git push
```

GitHub Actions compilează din nou automat! 🚀
