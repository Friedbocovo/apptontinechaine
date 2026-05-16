import AfricasTalking from 'africastalking';

const at = AfricasTalking({
  apiKey: process.env.AT_API_KEY || '',
  username: process.env.AT_USERNAME || '',
});

const sms = at.SMS;
const SENDER_ID = process.env.AT_SENDER_ID || 'TontineChain';
const IS_SANDBOX = process.env.AT_ENV === 'sandbox';

const send = async (to: string, message: string): Promise<void> => {
  if (IS_SANDBOX) {
    console.log(`[SMS SANDBOX] To: ${to} | Message: ${message}`);
    return;
  }
  try {
    await sms.send({ to: [to], message, from: SENDER_ID });
  } catch (err) {
    console.error('SMS send error:', err);
  }
};

// 12 templates SMS
export const smsService = {
  // 1. OTP inscription
  envoyerOtpInscription: (tel: string, code: string) =>
    send(tel, `TontineChain: Votre code de vérification est ${code}. Valable 10 minutes.`),

  // 2. OTP reset PIN
  envoyerOtpResetPin: (tel: string, code: string) =>
    send(tel, `TontineChain: Code de réinitialisation PIN: ${code}. Valable 10 minutes.`),

  // 3. KYC validé
  kycValide: (tel: string, prenom: string) =>
    send(tel, `Félicitations ${prenom}! Votre identité a été vérifiée. Vous pouvez maintenant utiliser TontineChain.`),

  // 4. KYC rejeté
  kycRejete: (tel: string, prenom: string, raison: string) =>
    send(tel, `${prenom}, votre vérification KYC a été rejetée. Raison: ${raison}. Veuillez resoumettre.`),

  // 5. Invitation tontine
  invitationTontine: (tel: string, nomTontine: string, code: string, organisateur: string) =>
    send(tel, `${organisateur} vous invite à rejoindre la tontine "${nomTontine}". Code: ${code}. Téléchargez TontineChain.`),

  // 6. Rappel paiement J-1
  rappelPaiement: (tel: string, prenom: string, montant: number, nomTontine: string) =>
    send(tel, `${prenom}, rappel: votre cotisation de ${montant} FCFA pour "${nomTontine}" est due demain.`),

  // 7. Paiement confirmé
  paiementConfirme: (tel: string, prenom: string, montant: number, txHash: string) =>
    send(tel, `${prenom}, paiement de ${montant} FCFA confirmé. Ref blockchain: ${txHash.slice(0, 10)}...`),

  // 8. Pénalité appliquée
  penaliteAppliquee: (tel: string, prenom: string, sanction: string, nomTontine: string) =>
    send(tel, `${prenom}, une pénalité (${sanction}) a été appliquée dans "${nomTontine}" pour retard de paiement.`),

  // 9. Cagnotte libérée (bénéficiaire)
  cagnotteLiberee: (tel: string, prenom: string, montant: number, nomTontine: string) =>
    send(tel, `${prenom}, félicitations! Vous recevez ${montant} FCFA de la tontine "${nomTontine}".`),

  // 10. Membre exclu
  membreExclu: (tel: string, prenom: string, nomTontine: string) =>
    send(tel, `${prenom}, vous avez été exclu de la tontine "${nomTontine}" suite à des retards répétés.`),

  // 11. Tontine dissoute
  tontineDissoute: (tel: string, prenom: string, nomTontine: string, montant: number) =>
    send(tel, `${prenom}, la tontine "${nomTontine}" a été dissoute. Remboursement de ${montant} FCFA en cours.`),

  // 12. Dette remboursée / blacklist levée
  blacklistLevee: (tel: string, prenom: string) =>
    send(tel, `${prenom}, votre dette a été remboursée. Votre compte TontineChain est réactivé.`),
};

export default smsService;
