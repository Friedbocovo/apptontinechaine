import cron from 'node-cron';
import Tontine from '../tontine/tontine.model';
import User from '../user/user.entity';
import { smsService } from '../utils/sms';
import { decrypt } from '../config/encryption';

export const startLiberationJob = () => {
  // Chaque nuit à minuit
  cron.schedule('0 0 * * *', async () => {
    console.log('[CRON] Vérification libérations...');
    try {
      const now = new Date();
      const tontines = await Tontine.find({
        statut: 'actif',
        prochaineLiberationDate: { $lte: now },
      });

      for (const tontine of tontines) {
        if (tontine.tourActuel >= tontine.membres.length) {
          tontine.statut = 'termine';
          await tontine.save();
          continue;
        }

        const membreOrdonne = tontine.membres
          .filter(m => m.statut !== 'exclu')
          .sort((a, b) => a.ordre - b.ordre);

        const beneficiaire = membreOrdonne.find(m => !m.aRecu);
        if (!beneficiaire) continue;

        beneficiaire.aRecu = true;
        tontine.tourActuel++;

        // Avancer la prochaine libération
        const prochaine = new Date(tontine.prochaineLiberationDate);
        if (tontine.frequence === 'hebdomadaire') {
          prochaine.setDate(prochaine.getDate() + 7);
        } else {
          prochaine.setMonth(prochaine.getMonth() + 1);
        }
        tontine.prochaineLiberationDate = prochaine;

        if (tontine.tourActuel >= membreOrdonne.length) {
          tontine.statut = 'termine';
        }

        await tontine.save();

        // Notifier le bénéficiaire
        const user = await User.findById(beneficiaire.userId);
        if (user) {
          const tel = decrypt(user.telephoneChiffre);
          const prenom = decrypt(user.prenomChiffre);
          await smsService.cagnotteLiberee(tel, prenom, tontine.cagnotteActuelle, tontine.nom);
        }

        console.log(`[CRON] Libération tontine ${tontine._id} tour ${tontine.tourActuel}`);
      }

      // Rappels J-1
      const demain = new Date(now);
      demain.setDate(demain.getDate() + 1);
      const tontinesRappel = await Tontine.find({
        statut: 'actif',
        prochaineLiberationDate: {
          $gte: demain,
          $lt: new Date(demain.getTime() + 24 * 60 * 60 * 1000),
        },
      });

      for (const tontine of tontinesRappel) {
        for (const membre of tontine.membres) {
          if (membre.statut === 'exclu') continue;
          const user = await User.findById(membre.userId);
          if (user) {
            const tel = decrypt(user.telephoneChiffre);
            const prenom = decrypt(user.prenomChiffre);
            await smsService.rappelPaiement(tel, prenom, tontine.montantCotisation, tontine.nom);
          }
        }
      }

      console.log('[CRON] Libérations traitées');
    } catch (err) {
      console.error('[CRON] Erreur libération:', err);
    }
  });
};
