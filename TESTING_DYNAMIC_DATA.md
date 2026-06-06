# 🧪 Guide de test - Vérifier les données dynamiques

## ⚡ Quick Start (2 minutes)

### 1. Ajouter la clé Supabase
```bash
# Dans votre .env.local, ajoutez :
SUPABASE_SERVICE_ROLE_KEY=votre-clé-depuis-https://app.supabase.co/project/_/settings/api
```

### 2. Remplir la BD avec des données de test
```bash
bun seed-data.ts
```

### 3. Redémarrer le serveur
```bash
Ctrl+C  # Arrêter le serveur
bun run dev  # Redémarrer
```

### 4. Vérifier le dashboard
Ouvrez http://localhost:5173/dashboard et vous devriez voir :
- ✅ Total patients: **6**
- ✅ Pending requests: **2**
- ✅ Ready results: **3**
- ✅ Unread messages: **≥3**

---

## 🔍 Tests manuels

### Test 1: Ajouter un patient
1. Allez à http://localhost:5173/patients
2. Cliquez "Add patient"
3. Remplissez le formulaire
4. Cliquez "Save"
5. ✅ Retournez au dashboard → "Total patients" augmente

### Test 2: Ajouter un message
1. Allez à http://localhost:5173/messages
2. Sélectionnez un patient
3. Tapez un message
4. Cliquez "Send"
5. ✅ Le dashboard affiche le nouveau message dans "Recent messages"

### Test 3: Ajouter un résultat
1. Allez à http://localhost:5173/results
2. Cliquez "Add result"
3. Sélectionnez un patient et une URL
4. Cliquez "Save"
5. ✅ Le dashboard "Ready results" augmente

### Test 4: Rafraîchissement automatique
1. Ouvrez 2 onglets du dashboard
2. Dans l'onglet 1, allez à Patients et ajoutez un patient
3. ✅ L'onglet 2 montre automatiquement le nouveau compte après 30 secondes

---

## 📋 Checklist de validation

- [ ] Dashboard affiche "Total patients" > 0
- [ ] Dashboard affiche "Pending requests" > 0
- [ ] Dashboard affiche "Ready results" > 0
- [ ] Section "Recent patient activity" affiche des patients
- [ ] Section "Recent messages" affiche des messages avec noms
- [ ] Ajouter un patient → Dashboard se met à jour
- [ ] Ajouter un message → "Recent messages" se met à jour
- [ ] Rafraîchir la page → Les données restent
- [ ] Ouvrir 2 onglets → Les mises à jour se synchronisent

---

## 🐛 Dépannage

### Le dashboard affiche 0 partout
**Solution** :
1. Vérifiez `.env.local` a `SUPABASE_SERVICE_ROLE_KEY`
2. Exécutez `bun seed-data.ts`
3. Redémarrez le serveur
4. Ouvrez la console du navigateur (F12) pour voir les erreurs

### Les données n'apparaissent pas après ajout
**Solution** :
1. Attendez 30 secondes pour le rafraîchissement automatique
2. Ou cliquez "F5" pour rafraîchir manuellement
3. Vérifiez la console (F12) pour les erreurs

### "Error: Service Role Key not found"
**Solution** :
1. Allez sur https://app.supabase.co
2. Sélectionnez votre projet
3. Settings → API
4. Copiez "Service Role Key"
5. Ajoutez à `.env.local` sous `SUPABASE_SERVICE_ROLE_KEY`
6. Redémarrez le serveur

---

## 📱 Pages dynamiques testées

- ✅ Dashboard - Affiche les statistiques en temps réel
- ✅ Patients - Liste dynami que avec recherche
- ✅ Messages - Chat en temps réel
- ✅ Results - Gestion des résultats
- ✅ Patient Details - Historique complet

---

## ✨ Résultat attendu

Après avoir suivi les étapes, vous devriez voir :

```
Dashboard
=========
Total patients        [6]
Pending requests      [2]
Ready results         [3]
Unread messages       [3]

Recent patient activity
- Ahmed Mohamed       18 minutes ago
- Fatima Zahra       30 minutes ago
- Hassan Ali         about 1 hour ago

Recent messages
- Ahmed: Hello, I have received my...    18 minutes ago
- Fatima: When will my test results...   25 minutes ago
- Hassan: I'm experiencing some di...    30 minutes ago
```

**Si vous voyez cela, tout fonctionne ! 🎉**

---

## 📞 Support

Si quelque chose ne fonctionne pas :
1. Vérifiez les erreurs dans la console (F12)
2. Vérifiez `.env.local` a toutes les clés
3. Vérifiez que l'URL Supabase est correcte
4. Redémarrez le serveur
5. Videz le cache du navigateur (Ctrl+Shift+Delete)
