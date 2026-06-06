# ✨ Activation des données dynamiques

Votre application **CareFlow Matrix** est maintenant entièrement dynamique ! Toutes les données viennent de Supabase en temps réel.

## 🚀 Étape 1 : Configurer votre Service Role Key

Pour que le script de peuplement fonctionne, vous devez ajouter votre clé de service Supabase :

1. Allez sur https://app.supabase.com
2. Sélectionnez votre projet
3. Cliquez sur **Settings** → **API**
4. Copiez la **Service Role Key** (⚠️ garder secrète !)
5. Ajoutez à votre `.env.local` :
   ```bash
   SUPABASE_SERVICE_ROLE_KEY=votre-clé-copiée-ici
   ```

## 🌱 Étape 2 : Remplir la base de données avec des données de test

Exécutez le script de peuplement :

```bash
bun seed-data.ts
```

Cela va créer :
- ✅ 6 patients de test
- ✅ 4 demandes de tests (2 en attente, 2 complétées)
- ✅ 3 résultats de laboratoire
- ✅ 5 messages de conversation

## 📊 Étape 3 : Visualiser les données en temps réel

Le dashboard affiche maintenant :
- **Total patients** - Nombre de tous les patients
- **Pending requests** - Demandes en attente
- **Ready results** - Résultats disponibles
- **Unread messages** - Messages non lus des patients
- **Recent patient activity** - Derniers patients enregistrés
- **Recent messages** - Derniers messages échangés

Les données se rafraîchissent **automatiquement** toutes les 30 secondes !

## 🔄 Mise à jour automatique

Les données sont maintenant :
- ✅ **Dynamiques** - Actualisées depuis Supabase
- ✅ **En temps réel** - Rafraîchissement automatique
- ✅ **Relationnelles** - Les messages affichent les noms des patients
- ✅ **Réelles** - Basées sur votre base de données

## 📝 Ajouter plus de données

### Via l'interface de l'application :
- **Patients** : Cliquez sur "Add patient" dans la page Patients
- **Messages** : Les messages sont envoyés via la page Messages
- **Résultats** : Cliquez sur "Add result" dans la page Results
- **Demandes** : Créez une demande en sélectionnant un patient

### Via Supabase Dashboard :
1. Allez sur https://app.supabase.co
2. Sélectionnez votre projet
3. Ouvrez le "SQL Editor"
4. Exécutez des requêtes INSERT pour ajouter des données

## 🧪 Vérifier que tout fonctionne

1. Ouvrez le navigateur à `http://localhost:5173`
2. Connectez-vous 
3. Allez au **Dashboard**
4. Vérifiez que les nombres sont > 0
5. Consultez les sections "Recent patient activity" et "Recent messages"

## 🐛 Troubleshooting

### Si les données n'apparaissent pas :
- ✓ Vérifiez que `SUPABASE_SERVICE_ROLE_KEY` est ajoutée à `.env.local`
- ✓ Redémarrez le serveur dev : `Ctrl+C` puis `bun run dev`
- ✓ Ouvrez la console du navigateur (F12) pour les erreurs
- ✓ Vérifiez que RLS n'est pas trop restrictif

### Pour réinitialiser la base de données :
```bash
# Supprimer tous les clients Supabase et relancer
bun run dev
```

---

**Vous avez des données réelles et dynamiques ! 🎉**
