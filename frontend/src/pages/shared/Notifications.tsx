import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "../../components/layout/Sidebar";
import BottomNav from "../../components/layout/BottomNav";
import api from "../../services/api";

const Notifications: React.FC = () => {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const dashPath = user?.role === "organisateur" ? "/organisateur" : "/membre";
  const navItems = [
    { to: dashPath, label: "Dashboard", icon: "🏠" },
    { to: dashPath + "/notifications", label: "Notifications", icon: "🔔" },
    { to: "/profil", label: "Profil", icon: "👤" },
  ];

  useEffect(() => {
    api.get("/notifications").then(r => setNotifs(r.data.notifications || [])).finally(() => setLoading(false));
  }, []);

  const marquerLue = async (id: string) => {
    await api.put("/notifications/" + id + "/lue");
    setNotifs(n => n.map(x => x._id === id ? { ...x, lue: true } : x));
  };

  const marquerTout = async () => {
    await api.put("/notifications/tout-lire");
    setNotifs(n => n.map(x => ({ ...x, lue: true })));
  };

  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar items={navItems} user={user || undefined} />
      <main className="flex-1 pb-20 md:pb-0">
        <div className="max-w-2xl mx-auto p-4 lg:p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
              <button onClick={marquerTout} className="text-sm text-primary font-medium">
                Tout marquer comme lu
              </button>
            )}
          </div>
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : notifs.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-5xl mb-3">🔔</p>
              <p className="font-medium">Aucune notification</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifs.map(n => (
                <div key={n._id}
                  className={"bg-white rounded-2xl p-4 shadow-sm border cursor-pointer transition-all " + (n.lue ? "border-gray-100 opacity-70" : "border-primary/20 bg-primary/5")}>
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex-1">
                      <p className={"text-sm " + (n.lue ? "text-gray-600" : "text-gray-900 font-semibold")}>{n.message}</p>
                      <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <BottomNav items={navItems} />
      </main>
    </div>
  );
};

export default Notifications;
