import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "../../components/layout/Sidebar";
import BottomNav from "../../components/layout/BottomNav";
import FAB from "../../components/layout/FAB";
import Card, { CardBody } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";
import api from "../../services/api";
import { formatCFA } from "../../utils/formatCFA";

const navItems = [
  { to: "/organisateur", label: "Dashboard", icon: "🏠" },
  { to: "/organisateur/tontines", label: "Tontines", icon: "💰" },
  { to: "/organisateur/notifications", label: "Notifications", icon: "🔔" },
  { to: "/profil", label: "Profil", icon: "👤" },
];

const OrganisateurTontines: React.FC = () => {
  const { user } = useAuth();
  const [tontines, setTontines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const kycOk = user?.kyc?.statut === "valide";

  useEffect(() => {
    api.get("/tontines").then(r => setTontines(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar items={navItems} user={user || undefined} />
      <main className="flex-1 pb-20 md:pb-0">
        <div className="max-w-5xl mx-auto p-4 lg:p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Mes tontines</h1>
            <span className="text-sm text-gray-500">{tontines.length} tontine(s)</span>
          </div>
          {loading ? <Spinner /> : tontines.length === 0 ? (
            <Card><CardBody className="text-center py-12 text-gray-500">
              <p className="text-5xl mb-3">🤝</p>
            </CardBody></Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {tontines.map(t => (
                <Link key={t._id} to={"/organisateur/tontine/" + t._id}>
                  <Card className="hover:shadow-md transition-shadow">
                    <CardBody>
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900">{t.nom}</h3>
                          <p className="text-sm text-gray-500 mt-1">{t.membres?.length || 0} membres · {formatCFA(t.montantCotisation)}</p>
                          <p className="text-xs text-gray-400 mt-1 capitalize">{t.frequence}</p>
                        </div>
                        <Badge variant={t.statut === "actif" ? "success" : t.statut === "en_attente" ? "warning" : "default"}>
                          {t.statut}
                        </Badge>
                      </div>
                    </CardBody>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
        <FAB onClick={() => kycOk ? window.location.href = "/organisateur/creer/regles" : undefined}
          label="Créer une tontine" disabled={!kycOk} />
        <BottomNav items={navItems} />
      </main>
    </div>
  );
};

export default OrganisateurTontines;
