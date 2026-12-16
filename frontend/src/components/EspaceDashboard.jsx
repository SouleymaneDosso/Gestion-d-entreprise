import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Box,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Factory,
  HardHat,
  LogOut,
  Menu,
  Package,
  RefreshCw,
  Settings,
  Users,
  Wrench,
  X,
} from "lucide-react";

const API_URL = "http://localhost:3000/api";

const dateFR = (value) => {
  if (!value) return "Date non renseignée";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date non renseignée"
    : date.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
};

const nomComplet = (personne) =>
  [personne?.prenom, personne?.nom].filter(Boolean).join(" ") || "Non renseigné";

const nombre = (value) => Number(value || 0).toLocaleString("fr-FR");

function MetricCard({ icon: Icon, label, value, detail, theme }) {
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">
            {nombre(value)}
          </p>
          <p className="mt-1 text-xs text-slate-400">{detail}</p>
        </div>
        <div
          className="flex h-11 w-11 items-center justify-center rounded-xl"
          style={{ background: theme.soft, color: theme.accent }}
        >
          <Icon size={21} />
        </div>
      </div>
    </article>
  );
}

function Panel({ title, subtitle, icon: Icon, children, theme, action }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ background: theme.soft, color: theme.accent }}
          >
            <Icon size={19} />
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function Empty({ children = "Aucune donnée disponible pour le moment." }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
      {children}
    </div>
  );
}

function InfoLine({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-slate-100 py-3 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-bold text-slate-800">{value || "Non renseigné"}</span>
    </div>
  );
}

function Table({ columns, rows, emptyText }) {
  if (!rows?.length) return <Empty>{emptyText}</Empty>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[580px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
            {columns.map((column) => (
              <th key={column.key} className="px-3 py-3 font-bold">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id ?? row.matricule ?? row.numero ?? index} className="border-b border-slate-50 last:border-0">
              {columns.map((column) => (
                <td key={column.key} className="px-3 py-3.5 font-medium text-slate-700">
                  {column.render ? column.render(row) : row[column.key] ?? "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ActiviteCard({ title, date, description, theme, icon: Icon }) {
  return (
    <div className="flex gap-3 rounded-xl border border-slate-100 p-4">
      <div
        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
        style={{ background: theme.soft, color: theme.accent }}
      >
        <Icon size={17} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-slate-800">{title}</p>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
        <p className="mt-2 text-xs font-semibold text-slate-400">{dateFR(date)}</p>
      </div>
    </div>
  );
}

export default function EspaceDashboard({
  role,
  endpoint,
  title,
  subtitle,
  theme,
  kind,
}) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const utilisateur = useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem("utilisateur") || "{}");
    } catch {
      return {};
    }
  }, []);

  const charger = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = sessionStorage.getItem("token");
      const response = await fetch(`${API_URL}${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || "Impossible de charger votre espace.");
      }
      setData(result);
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    charger();
  }, [charger]);

  const deconnexion = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("utilisateur");
    navigate("/", { replace: true });
  };

  const profil = nomComplet(data);
  const atelier = data?.atelier;
  const equipe = data?.equipe;
  const lignes = atelier?.lignes || [];
  const equipes = atelier?.equipes || [];
  const operateursAtelier = equipes.flatMap((item) =>
    (item.operateurs || []).map((operateur) => ({
      ...operateur,
      _equipeNumero: item.numero,
    }))
  );
  const machines = lignes.flatMap((ligne) => ligne.machines || []);
  const lotsAtelier = lignes.flatMap((ligne) => ligne.lots || []);
  const interventionsAtelier = machines.flatMap((machine) => machine.interventions || []);
  const operateursEquipe = equipe?.operateurs || [];
  const lotsEquipe = operateursEquipe.flatMap((op) => op.participationsLots || []);
  const interventionsEquipe = operateursEquipe.flatMap((op) => op.participationsInterventions || []);
  const lotsOperateur = data?.participationsLots || [];
  const interventionsOperateur = data?.participationsInterventions || [];

  let metrics = [];
  if (kind === "atelier") {
    metrics = [
      { icon: Users, label: "Équipes", value: equipes.length, detail: "Équipes rattachées à votre atelier" },
      { icon: HardHat, label: "Opérateurs", value: operateursAtelier.length, detail: "Effectif de l'atelier" },
      { icon: Settings, label: "Lignes de production", value: lignes.length, detail: "Lignes enregistrées" },
      { icon: Wrench, label: "Machines", value: machines.length, detail: "Machines rattachées aux lignes" },
      { icon: Package, label: "Lots de production", value: lotsAtelier.length, detail: "Lots visibles dans votre atelier" },
      { icon: Activity, label: "Interventions", value: interventionsAtelier.length, detail: "Interventions enregistrées" },
    ];
  } else if (kind === "equipe") {
    metrics = [
      { icon: Users, label: "Opérateurs", value: operateursEquipe.length, detail: "Membres de votre équipe" },
      { icon: Package, label: "Participations aux lots", value: lotsEquipe.length, detail: "Historique de l'équipe" },
      { icon: Wrench, label: "Participations aux interventions", value: interventionsEquipe.length, detail: "Activités de maintenance" },
    ];
  } else {
    metrics = [
      { icon: Package, label: "Lots", value: lotsOperateur.length, detail: "Vos participations enregistrées" },
      { icon: Wrench, label: "Interventions", value: interventionsOperateur.length, detail: "Vos interventions enregistrées" },
      {
        icon: Box,
        label: "Consommations",
        value: interventionsOperateur.reduce((sum, item) => sum + (item.consommations?.length || 0), 0),
        detail: "Consommations associées à vos interventions",
      },
    ];
  }

  const recentActivities = useMemo(() => {
    if (kind === "atelier") {
      return [
        ...lotsAtelier.map((item) => ({
          key: `lot-${item.id ?? item.numero}`,
          title: `Lot de production ${item.numero ?? item.id ?? ""}`,
          date: item.dateProduction,
          description: item.produit?.libelle || item.produit?.nom || "Production enregistrée",
          icon: Package,
        })),
        ...interventionsAtelier.map((item) => ({
          key: `inter-${item.id}`,
          title: "Intervention de maintenance",
          date: item.dateDebut,
          description: item.description || item.machine?.nom || "Intervention enregistrée",
          icon: Wrench,
        })),
      ];
    }
    const participationsLots = kind === "equipe" ? lotsEquipe : lotsOperateur;
    const participationsInterventions = kind === "equipe" ? interventionsEquipe : interventionsOperateur;
    return [
      ...participationsLots.map((item) => {
        const lot = item.lot || {};
        return {
          key: `lot-${item.id ?? lot.id ?? lot.numero}`,
          title: `Participation au lot ${lot.numero ?? lot.id ?? ""}`,
          date: lot.dateProduction,
          description: lot.produit?.libelle || lot.produit?.nom || "Lot de production",
          icon: Package,
        };
      }),
      ...participationsInterventions.map((item) => {
        const intervention = item.intervention || {};
        return {
          key: `inter-${item.id ?? intervention.id}`,
          title: "Participation à une intervention",
          date: intervention.dateDebut,
          description: intervention.description || "Intervention de maintenance",
          icon: Wrench,
        };
      }),
    ];
  }, [kind, lotsAtelier, interventionsAtelier, lotsEquipe, interventionsEquipe, lotsOperateur, interventionsOperateur]);

  const recentSorted = [...recentActivities]
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .slice(0, 6);

  return (
    <div className="min-h-screen" style={{ background: theme.page, color: theme.ink }}>
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-4 sm:px-7">
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ background: theme.gradient }}
            >
              {kind === "atelier" ? <Factory size={22} /> : kind === "equipe" ? <Users size={22} /> : <HardHat size={22} />}
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em]" style={{ color: theme.accent }}>
                GS. INDUSTRIE
              </p>
              <p className="text-sm font-extrabold text-slate-900">{title}</p>
            </div>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <div className="text-right">
              <p className="text-sm font-bold text-slate-900">{profil}</p>
              <p className="text-xs text-slate-400">{utilisateur.nomUtilisateur || role}</p>
            </div>
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl font-black"
              style={{ background: theme.soft, color: theme.accent }}
            >
              {(data?.prenom || utilisateur.nomUtilisateur || "U").charAt(0).toUpperCase()}
            </div>
            <button
              onClick={deconnexion}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
            >
              <LogOut size={16} /> Déconnexion
            </button>
          </div>

          <button
            onClick={() => setMobileMenu((value) => !value)}
            className="rounded-xl border border-slate-200 p-2 md:hidden"
            aria-label="Ouvrir le menu"
          >
            {mobileMenu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {mobileMenu && (
          <div className="border-t border-slate-100 bg-white p-4 md:hidden">
            <p className="mb-3 text-sm font-bold text-slate-800">{profil}</p>
            <button onClick={charger} className="mr-2 rounded-xl px-3 py-2 text-sm font-bold" style={{ background: theme.soft, color: theme.accent }}>
              <RefreshCw className="mr-1 inline" size={15} /> Actualiser
            </button>
            <button onClick={deconnexion} className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-700">
              <LogOut className="mr-1 inline" size={15} /> Déconnexion
            </button>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 sm:py-9">
        <div className="mb-8 overflow-hidden rounded-[28px] p-6 text-white shadow-lg sm:p-9" style={{ background: theme.gradient }}>
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-2xl">
              <p className="mb-3 text-xs font-black uppercase tracking-[0.2em] text-white/75">Tableau de bord personnel</p>
              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                Bonjour {data?.prenom || utilisateur.nomUtilisateur || "et bienvenue"} !
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/85 sm:text-base">{subtitle}</p>
            </div>
            <button
              onClick={charger}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-extrabold shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60"
              style={{ color: theme.ink }}
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Actualiser les données
            </button>
          </div>
          <div className="mt-7 flex flex-wrap gap-3 text-xs font-semibold text-white/85">
            {kind === "atelier" && <span className="rounded-full bg-white/15 px-3 py-2">Atelier : {atelier?.libelle || atelier?.numero || "Non affecté"}</span>}
            {kind === "equipe" && <span className="rounded-full bg-white/15 px-3 py-2">Équipe : {equipe?.libelle || equipe?.numero || "Non affectée"}</span>}
            {kind === "operateur" && <span className="rounded-full bg-white/15 px-3 py-2">Matricule : {data?.matricule || "Non renseigné"}</span>}
            <span className="rounded-full bg-white/15 px-3 py-2">Espace sécurisé · {role.replaceAll("_", " ")}</span>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <span><AlertTriangle className="mr-2 inline" size={17} />{error}</span>
            <button onClick={charger} className="font-extrabold underline">Réessayer</button>
          </div>
        )}

        {loading && !data ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => <div key={item} className="h-32 animate-pulse rounded-2xl bg-white shadow-sm" />)}
          </div>
        ) : data ? (
          <>
            <div className={`mb-7 grid gap-4 ${metrics.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2 xl:grid-cols-3"}`}>
              {metrics.map((metric) => <MetricCard key={metric.label} {...metric} theme={theme} />)}
            </div>

            {kind === "atelier" && (
              <div className="grid gap-6 xl:grid-cols-2">
                <Panel title="Mes équipes" subtitle="Équipes rattachées à votre atelier" icon={Users} theme={theme}>
                  <Table
                    rows={equipes}
                    emptyText="Aucune équipe n'est encore rattachée à cet atelier."
                    columns={[
                      { key: "numero", label: "N° équipe" },
                      { key: "responsable", label: "Responsable", render: (row) => nomComplet(row.responsable) },
                      { key: "effectif", label: "Effectif", render: (row) => `${row.operateurs?.length || 0} opérateur(s)` },
                    ]}
                  />
                </Panel>
                <Panel title="Lignes de production" subtitle="Organisation de votre atelier" icon={Factory} theme={theme}>
                  <Table
                    rows={lignes}
                    emptyText="Aucune ligne de production enregistrée."
                    columns={[
                      { key: "numero", label: "N° ligne" },
                      { key: "nombreOperateurs", label: "Effectif prévu" },
                      { key: "machines", label: "Machines", render: (row) => row.machines?.length || 0 },
                    ]}
                  />
                </Panel>
                <Panel title="Opérateurs de l'atelier" subtitle="Effectif réparti dans les équipes" icon={HardHat} theme={theme}>
                  <Table
                    rows={operateursAtelier}
                    emptyText="Aucun opérateur n'est encore affecté."
                    columns={[
                      { key: "matricule", label: "Matricule" },
                      { key: "nom", label: "Nom", render: nomComplet },
                      { key: "equipe", label: "Équipe", render: (row) => row._equipeNumero || "—" },
                      { key: "statut", label: "Compte", render: (row) => row.utilisateur?.actif === false ? "Inactif" : "Actif" },
                    ]}
                  />
                </Panel>
                <Panel title="Activités récentes" subtitle="Derniers lots et interventions" icon={Activity} theme={theme}>
                  <div className="space-y-3">
                    {recentSorted.length ? recentSorted.map((item) => <ActiviteCard key={item.key} {...item} theme={theme} />) : <Empty />}
                  </div>
                </Panel>
              </div>
            )}

            {kind === "equipe" && (
              <div className="grid gap-6 xl:grid-cols-2">
                <Panel title="Mon équipe" subtitle="Informations de rattachement" icon={Users} theme={theme}>
                  <InfoLine label="Numéro d'équipe" value={equipe?.numero} />
                  <InfoLine label="Atelier" value={equipe?.atelier?.libelle || equipe?.atelier?.numero} />
                  <InfoLine label="Responsable" value={profil} />
                  <InfoLine label="Nombre d'opérateurs" value={operateursEquipe.length} />
                </Panel>
                <Panel title="Mes opérateurs" subtitle="Membres de votre équipe" icon={HardHat} theme={theme}>
                  <Table
                    rows={operateursEquipe}
                    emptyText="Aucun opérateur n'est encore affecté à votre équipe."
                    columns={[
                      { key: "matricule", label: "Matricule" },
                      { key: "nom", label: "Nom", render: nomComplet },
                      { key: "dateEmbauche", label: "Embauche", render: (row) => dateFR(row.dateEmbauche) },
                      { key: "compte", label: "Compte", render: (row) => row.utilisateur?.actif === false ? "Inactif" : "Actif" },
                    ]}
                  />
                </Panel>
                <Panel title="Activité de l'équipe" subtitle="Derniers lots et interventions" icon={Activity} theme={theme}>
                  <div className="space-y-3">
                    {recentSorted.length ? recentSorted.map((item) => <ActiviteCard key={item.key} {...item} theme={theme} />) : <Empty />}
                  </div>
                </Panel>
                <Panel title="Suivi de production" subtitle="Lots auxquels les membres ont participé" icon={ClipboardList} theme={theme}>
                  <Table
                    rows={lotsEquipe.slice(0, 10).map((participation, index) => ({ ...participation, _key: `${participation.operateurMatricule || ""}-${participation.lotId || index}` }))}
                    emptyText="Aucune participation à un lot n'est enregistrée."
                    columns={[
                      { key: "lot", label: "Lot", render: (row) => row.lot?.numero || row.lot?.id || "—" },
                      { key: "produit", label: "Produit", render: (row) => row.lot?.produit?.libelle || row.lot?.produit?.nom || "—" },
                      { key: "date", label: "Date", render: (row) => dateFR(row.lot?.dateProduction) },
                    ]}
                  />
                </Panel>
              </div>
            )}

            {kind === "operateur" && (
              <div className="grid gap-6 xl:grid-cols-2">
                <Panel title="Mon profil professionnel" subtitle="Vos informations personnelles" icon={HardHat} theme={theme}>
                  <InfoLine label="Nom complet" value={profil} />
                  <InfoLine label="Matricule" value={data.matricule} />
                  <InfoLine label="Date d'embauche" value={dateFR(data.dateEmbauche)} />
                  <InfoLine label="Identifiant" value={data.utilisateur?.nomUtilisateur} />
                </Panel>
                <Panel title="Mon affectation" subtitle="Votre rattachement dans l'entreprise" icon={Factory} theme={theme}>
                  <InfoLine label="Équipe" value={equipe?.libelle || equipe?.numero} />
                  <InfoLine label="Atelier" value={equipe?.atelier?.libelle || equipe?.atelier?.numero} />
                  <InfoLine label="Responsable d'équipe" value={nomComplet(equipe?.responsable)} />
                </Panel>
                <Panel title="Mes lots de production" subtitle="Historique de vos participations" icon={Package} theme={theme}>
                  <Table
                    rows={lotsOperateur}
                    emptyText="Vous n'avez pas encore de participation à un lot."
                    columns={[
                      { key: "lot", label: "Lot", render: (row) => row.lot?.numero || row.lot?.id || "—" },
                      { key: "produit", label: "Produit", render: (row) => row.lot?.produit?.libelle || row.lot?.produit?.nom || "—" },
                      { key: "date", label: "Date", render: (row) => dateFR(row.lot?.dateProduction) },
                    ]}
                  />
                </Panel>
                <Panel title="Mes interventions" subtitle="Historique de vos participations" icon={Wrench} theme={theme}>
                  <Table
                    rows={interventionsOperateur}
                    emptyText="Vous n'avez pas encore participé à une intervention."
                    columns={[
                      { key: "intervention", label: "Intervention", render: (row) => row.intervention?.description || `Intervention ${row.intervention?.id || ""}` },
                      { key: "machine", label: "Machine", render: (row) => row.intervention?.machine?.nom || row.intervention?.machine?.id || "—" },
                      { key: "date", label: "Date", render: (row) => dateFR(row.intervention?.dateDebut) },
                    ]}
                  />
                </Panel>
              </div>
            )}

            <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-5 text-xs text-slate-400">
              <span>GS. INDUSTRIE · Espace personnel sécurisé</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} style={{ color: theme.accent }} /> Données chargées depuis le serveur</span>
            </footer>
          </>
        ) : !error ? (
          <Empty>Votre profil n'est pas encore associé à un espace de travail.</Empty>
        ) : null}
      </main>
    </div>
  );
}

