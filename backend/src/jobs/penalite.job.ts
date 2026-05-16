import cron from 'node-cron';
import Tontine from '../tontine/tontine.model';
import Paiement from '../paiement/paiement.model';
import User from '../user/user.entity';
import { smsService } from '../utils/sms';
import { decrypt } from '../config/encryption';

export const startPenaliteJob = () => {
  // Toutes les heures
  cron.schedule('0 * * * *', async () => {
    console.log('[CRON] Vérification pénalités...');
    try {
      const now = new Date();
      const tontinesActives = await Tontine.find({ statut: 'actif' });

      for (const tontine of tontinesActives) {
        for (const membre of tontine.membres) {
          if (membre.statut === 'exclu') continue;

          const paiement = await Paiement.findOne({
            tontineId: tontine._id,
            membreId: membre.userId,
            tourNumero: tontine.tourActuel,
            statut: { $in: ['en_attente', 'en_retard'] },
          });

          if (!paiement) continue;

          const joursRetard = Math.floor((now.getTime() - paiement.dateEcheance.getTime()) / (1000 * 60 * 60 * 24));
          if (joursRetard <= 0) continue;

          paiement.joursRetard = joursRetard;
          paiement.statut = 'en_retard';
          await paiement.save();

          // Appliquer pénalités selon les règles
          for (const regle of tontine.reglesPenalites) {
            if (joursRetard >= regle.delaiJours) {
              const user = await User.findById(membre.userId);
              if (!user) continue;

              if (regle.sanction === 'suppression') {
                membre.statut = 'exclu';
                membre.nombrePenalites++;
                user.blacklist.estBlackliste = true;
                user.blacklist.detteTotal += tontine.montantCotisation;
                user.statut = 'blackliste';
                await user.save();
                const tel = decrypt(user.telephoneChiffre);
                const prenom = decrypt(user.prenomChiffre);
                await smsService.membreExclu(tel, prenom, tontine.nom);
              } else if (regle.sanction === 'avertissement') {
                membre.statut = 'averti';
                membre.nombrePenalites++;
                const user2 = await User.findById(membre.userId);
                if (user2) {
                  const tel = decrypt(user2.telephoneChiffre);
                  const prenom = decrypt(user2.prenomChiffre);
                  await smsService.penaliteAppliquee(tel, prenom, 'avertissement', tontine.nom);
                }
              }
              break;
            }
          }
        }
        await tontine.save();
      }
      console.log('[CRON] Pénalités traitées');
    } catch (err) {
      console.error('[CRON] Erreur pénalités:', err);
    }
  });
};
