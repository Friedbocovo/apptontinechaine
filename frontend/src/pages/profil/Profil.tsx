import React from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar";
import BottomNav from "../../components/layout/BottomNav";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import ProgressBar from "../../components/ui/ProgressBar";
import Button from "../../components/ui/Button";

const getScoreLabel = (score: number) => {
  if (score >= 80) return { label: "Excellent payeur", variant: "success" as const };
  if (score >= 50) return { label: "Payeur moyen", variant: "warning" as const };
  return { label: "Payeur en risque", variant: "danger" as const };
};

const getKycBadge = (statut: string) => {
  const map: Record<string, any> = {
    valide: { label: "Vérifié ✓", variant: "success" },
    en_attente: { label: "En attente", variant: "warning" },
    rejete: { label: "Rejeté", variant: "danger" },
    non_soumis: { label: "Non soumis", variant: "default" },
  };
  return map[statut] || map.non_soumis;
};

const Profil: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();


  const dashPath = user.role === "organisateur" ? "/organisateur" : "/membre";
  const navItems = [
    { to: dashPath, label: "Dashboard", icon: "��" },
    { to: dashPath + "/notifications", label: "Notifications", icon: "🔔" },
    { to: "/profil", label: "Profil", icon: "👤" },
  ];

  const scoreInfo = getScoreLabel(user.scoreFiabilite);
  const kycInfo = getKycBadge(user.kyc.statut);

  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar items={navItems} user={user || undefined} />
      <main className="flex-1 pb-20 md:pb-0">
        <div className="max-w-5xl mx-auto p-4 lg:p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Mon profil</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Colonne gauche */}
            <div className="lg:col-span-1 space-y-4">
              {/* Avatar + infos principales */}
              <div className="bg-white rounded-2xl p-6 flex flex-col items-center text-center">
                <Avatar nom={user.nom} prenom={user.prenom} src={user.photoProfil} size="xl" />
                <h2 className="text-xl font-bold text-gray-900 mt-4">{user.prenom} {user.nom}</h2>
                <p className="text-gray-500 text-sm mt-1">{user.telephone}</p>
                <div className="flex gap-2 mt-3 flex-wrap justify-center">
                  <Badge variant={kycInfo.variant}>{kycInfo.label}</Badge>
                  <Badge variant="info" className="capitalize">{user.role}</Badge>
                </div>
                <button onClick={() => navigate("/profil/photo")}
                  className="mt-4 text-xs text-primary font-medium hover:underline">
                  Modifier la photo
                </button>
              </div>

              {/* Actions */}
              <div className="bg-white rounded-2xl p-5 space-y-3">
                {user.kyc.statut === "rejete" && (
                  <Button variant="outline" fullWidth onClick={() => navigate("/inscription/kyc")}>
                    🔄 Vérifier mon identité
                  </Button>
                )}
                <Button variant="danger" fullWidth onClick={logout}>
                  🚪 Se déconnecter
                </Button>
              </div>
            </div>

            {/* Colonne droite */}
            <div className="lg:col-span-2 space-y-4">
              {/* Score fiabilité */}
              <div className="bg-white rounded-2xl p-5">
                <div className="flex justify-between items-center mb-3">
                  <h2 className="font-semibold text-gray-900">Score de fiabilité</h2>
                  <Badge variant={scoreInfo.variant}>{scoreInfo.label}</Badge>
                </div>
                <ProgressBar value={user.scoreFiabilite} showLabel size="lg"
                  color={user.scoreFiabilite >= 80 ? "bg-green-500" : user.scoreFiabilite >= 50 ? "bg-yellow-500" : "bg-red-500"} />
                <p className="text-3xl font-black text-gray-900 mt-3">{user.scoreFiabilite}<span className="text-lg font-normal text-gray-400">/100</span></p>
              </div>

              {/* Informations */}
              <div className="bg-white rounded-2xl p-5">
                <h2 className="font-semibold text-gray-900 mb-4">Informations personnelles</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: "Prénom", value: user.prenom },
                    { label: "Nom", value: user.nom },
                    { label: "Téléphone", value: user.telephone },
                    { label: "Ville", value: user.ville },
                    { label: "Email", value: user.email || "—" },
                    { label: "Rôle", value: user.role, capitalize: true },
                  ].map(item => (
                    <div key={item.label} className="bg-gray-50 rounded-xl p-3">
                      <p className="text-xs text-gray-500">{item.label}</p>
                      <p className={"font-medium text-gray-900 mt-0.5 " + (item.capitalize ? "capitalize" : "")}>{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Wallet */}
              {user.walletAddress && (
                <div className="bg-white rounded-2xl p-5">
                  <h2 className="font-semibold text-gray-900 mb-3">Wallet Blockchain</h2>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-500">Adresse</p>
                    <p className="font-mono text-sm text-gray-900 mt-0.5 break-all">{user.walletAddress}</p>
                  </div>
                </div>
              )}

              {/* Statut KYC */}
              <div className="bg-white rounded-2xl p-5">
                <h2 className="font-semibold text-gray-900 mb-3">Vérification d'identité</h2>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{user.kyc.statut === "valide" ? "✅" : user.kyc.statut === "en_attente" ? "⏳" : user.kyc.statut === "rejete" ? "❌" : "📋"}</span>
                  <div>
                    <p className="font-medium text-gray-900 capitalize">{user.kyc.statut.replace("_", " ")}</p>
                    <p className="text-xs text-gray-500">{user.kyc.nombreTentatives} tentative(s)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <BottomNav items={navItems} />
      </main>
    </div>
  );
};

export default Profil;
