import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  Factory,
  Users,
  Boxes,
  Cog,
  Package,
  ClipboardList,
  AlertTriangle,
  Settings,
  Menu,
  X,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  LogOut,
  Plus,
  RefreshCw,
  Wrench,
  Truck,
  Layers,
  ClipboardCheck,
  ShoppingCart,
  Activity,
  TrendingUp,
  Info,
  BookOpen,
  Sparkles,
  ChevronRight,
  Pencil,
  Trash2,
  Save,
} from "lucide-react";

const API_URL = "http://localhost:3000/api";
const ENDPOINTS = {
  responsablesAteliers: "/responsables-ateliers",
  ateliers: "/ateliers",
  responsablesEquipes: "/responsables-equipes",
  equipes: "/equipes",
  operateurs: "/operateurs",
  lignes: "/lignes-production",
  machines: "/machines",
  interventions: "/interventions",
  pieces: "/pieces-rechange",
  consommations: "/consommations-pieces",
  fournisseurs: "/fournisseurs",
  approvisionnements: "/approvisionnements",
  compositions: "/compositions-pieces",
  produits: "/produits",
  lots: "/lots-production",
  typesIncidents: "/types-incidents",
  incidents: "/incidents",
  commandes: "/commandes",
};
const LIST_KEYS = Object.keys(ENDPOINTS);
const EMPTY = {};
const menu = [
  ["Vue générale", LayoutDashboard],
  ["Ateliers", Factory],
  ["Lignes de production", Boxes],
  ["Équipes", Users],
  ["Opérateurs", Users],
  ["Machines", Cog],
  ["Interventions", Wrench],
  ["Pièces de rechange", Package],
  ["Consommations", ClipboardCheck],
  ["Fournisseurs", Truck],
  ["Approvisionnements", ShoppingCart],
  ["Compositions de pièces", Layers],
  ["Produits", Package],
  ["Lots de production", Boxes],
  ["Types d'incidents", AlertTriangle],
  ["Incidents", AlertTriangle],
  ["Commandes", ClipboardList],
].map(([label, icon]) => ({ label, icon }));

const GUIDES = {
  "Vue générale": {
    intro:
      "Le poste de pilotage rassemble les principaux indicateurs de l'usine.",
    role: "Consulter rapidement les volumes enregistrés et repérer les éléments qui demandent une attention.",
    steps: [
      "Consultez les indicateurs et les volumes par module.",
      "Actualisez les données après une opération importante.",
      "Ouvrez un module dans le menu pour créer ou consulter ses enregistrements.",
    ],
    tip: "Les graphiques représentent les données actuellement disponibles, pas un historique temporel.",
  },
  Ateliers: {
    intro:
      "Un atelier est une grande zone de l'usine qui regroupe des lignes de production.",
    role: "Structurer l'organisation physique de l'usine et désigner la personne responsable de chaque atelier.",
    steps: [
      "Créez d'abord le compte du responsable d'atelier.",
      "Attribuez un numéro unique et un libellé explicite à l'atelier.",
      "Sélectionnez le responsable qui pilotera cet atelier.",
    ],
    tip: "Exemple : Atelier 1 — Assemblage. Un responsable doit être créé avant de pouvoir lui affecter un atelier.",
  },
  "Lignes de production": {
    intro:
      "Une ligne de production est un ensemble organisé de postes ou de machines qui fabriquent un produit ou réalisent une étape de fabrication.",
    role: "Découper un atelier en lignes identifiables et définir leur capacité humaine prévue.",
    steps: [
      "Choisissez un numéro de ligne unique.",
      "Indiquez le nombre d'opérateurs prévus.",
      "Rattachez la ligne à l'atelier auquel elle appartient.",
    ],
    tip: "Créez d'abord l'atelier auquel la ligne sera rattachée.",
  },
  Équipes: {
    intro:
      "Une équipe rassemble les opérateurs qui travaillent ensemble sur une activité ou une ligne.",
    role: "Organiser les effectifs et identifier la personne chargée de coordonner l'équipe.",
    steps: [
      "Créez le compte du responsable d'équipe.",
      "Donnez un numéro et un libellé à l'équipe.",
      "Choisissez son atelier et son responsable.",
    ],
    tip: "Le responsable d'équipe doit exister avant son affectation.",
  },
  Opérateurs: {
    intro:
      "Un opérateur est un membre du personnel qui participe aux opérations de production ou de maintenance.",
    role: "Créer son compte de connexion et l'associer à une équipe pour suivre ses participations.",
    steps: [
      "Saisissez ses informations personnelles et son identifiant.",
      "Choisissez une date d'embauche.",
      "Affectez-le à une équipe existante. Le matricule est généré automatiquement.",
    ],
    tip: "Utilisez un mot de passe initial d'au moins 8 caractères et communiquez-le de manière sécurisée.",
  },
  Machines: {
    intro: "Une machine est un équipement utilisé sur une ligne de production.",
    role: "Inventorier les équipements et savoir sur quelle ligne ils sont installés.",
    steps: [
      "Sélectionnez la ligne de production concernée.",
      "Enregistrez la machine.",
      "Retrouvez son identifiant dans la liste pour le suivi des interventions.",
    ],
    tip: "Créez d'abord la ligne de production.",
  },
  Interventions: {
    intro:
      "Une intervention correspond à une opération de maintenance ou de réparation réalisée sur une machine.",
    role: "Tracer les interventions et les opérateurs qui y ont participé ainsi que leur durée.",
    steps: [
      "Choisissez la machine concernée et la date de début.",
      "Cochez les opérateurs participants.",
      "Saisissez la durée de participation de chacun puis enregistrez.",
    ],
    tip: "Les opérateurs proposés doivent déjà être créés. Une intervention sert aussi de référence aux consommations de pièces.",
  },
  "Pièces de rechange": {
    intro:
      "Une pièce de rechange est un article utilisé pour entretenir ou réparer une machine.",
    role: "Constituer le catalogue des pièces et suivre leur stock et leur valeur d'achat unitaire.",
    steps: [
      "Attribuez une référence unique.",
      "Donnez un libellé facile à reconnaître.",
      "Renseignez le prix unitaire hors taxes et le stock initial.",
    ],
    tip: "Exemple : REF-FLT-001 — Filtre à huile. Enregistrez la pièce avant de créer une composition ou une consommation.",
  },
  Consommations: {
    intro:
      "Une consommation indique quelle pièce a été utilisée pendant une intervention et par quel opérateur.",
    role: "Tracer l'utilisation des pièces et tenir le stock à jour.",
    steps: [
      "Sélectionnez l'intervention.",
      "Choisissez un opérateur ayant participé à cette intervention.",
      "Sélectionnez la pièce et indiquez la quantité utilisée.",
    ],
    tip: "Le stock de la pièce est diminué automatiquement lors de l'enregistrement.",
  },
  Fournisseurs: {
    intro:
      "Un fournisseur est une entreprise auprès de laquelle l'usine achète des pièces ou du matériel.",
    role: "Conserver les coordonnées des partenaires pour relier les achats aux fournisseurs.",
    steps: [
      "Attribuez un code fournisseur unique.",
      "Saisissez sa raison sociale.",
      "Ajoutez son adresse et son téléphone.",
    ],
    tip: "Créez le fournisseur avant d'enregistrer un approvisionnement.",
  },
  Approvisionnements: {
    intro:
      "Un approvisionnement enregistre l'achat d'une quantité de pièces auprès d'un fournisseur.",
    role: "Tracer les entrées de stock, le prix d'achat et la provenance des pièces.",
    steps: [
      "Sélectionnez une pièce et un fournisseur.",
      "Saisissez le prix d'achat HT et la date d'achat.",
      "Indiquez la quantité achetée puis enregistrez.",
    ],
    tip: "Vérifiez la référence de la pièce et la quantité avant validation.",
  },
  "Compositions de pièces": {
    intro:
      "Une composition décrit les pièces ou sous-ensembles qui constituent une pièce principale.",
    role: "Documenter la nomenclature d'un ensemble afin de connaître ses composants et les quantités nécessaires.",
    steps: [
      "Sélectionnez la pièce principale.",
      "Choisissez une autre pièce comme composant.",
      "Indiquez combien d'unités du composant sont nécessaires.",
    ],
    tip: "La pièce principale ne peut pas être son propre composant. Elle est automatiquement exclue de la deuxième liste.",
  },
  Produits: {
    intro:
      "Un produit est un article fabriqué par l'usine et susceptible d'être stocké ou vendu.",
    role: "Créer le catalogue des produits finis avec leur référence, leur prix et leur stock initial.",
    steps: [
      "Attribuez une référence unique.",
      "Saisissez la désignation du produit.",
      "Renseignez le prix de vente et la quantité initiale en stock.",
    ],
    tip: "Exemple : PRD-001 — Table métallique. Le produit pourra ensuite être associé à un lot de production.",
  },
  "Lots de production": {
    intro:
      "Un lot regroupe une quantité de production réalisée à une date donnée sur une ligne pour un produit.",
    role: "Relier les produits fabriqués, les lignes et les opérateurs ayant participé à la fabrication.",
    steps: [
      "Choisissez la date de production, le produit et la ligne.",
      "Sélectionnez au moins un opérateur participant.",
      "Enregistrez le lot.",
    ],
    tip: "Les lots permettent notamment de rattacher les incidents de production à une fabrication précise.",
  },
  "Types d'incidents": {
    intro:
      "Un type d'incident est une catégorie utilisée pour classer les problèmes rencontrés pendant la production.",
    role: "Uniformiser le classement des incidents pour faciliter leur analyse.",
    steps: [
      "Créez un code court et unique.",
      "Ajoutez un libellé compréhensible.",
      "Utilisez ensuite ce type lors de l'enregistrement d'un incident.",
    ],
    tip: "Exemples : PANNE, QUALITE, MATIERE.",
  },
  Incidents: {
    intro:
      "Un incident est un événement ayant perturbé un lot de production, par exemple une panne ou un défaut qualité.",
    role: "Mesurer les perturbations et leur durée d'arrêt afin d'aider à identifier les causes de pertes de production.",
    steps: [
      "Sélectionnez le lot concerné.",
      "Choisissez le type d'incident.",
      "Indiquez la durée d'arrêt en minutes.",
    ],
    tip: "Créez les types d'incidents avant de déclarer un incident.",
  },
  Commandes: {
    intro:
      "Cette section permet de suivre les commandes passées par les clients.",
    role: "Contrôler les commandes en attente, confirmer ou annuler une commande et enregistrer un paiement.",
    steps: [
      "Consultez le client, la date et les lignes de la commande.",
      "Confirmez la commande si elle peut être traitée.",
      "Enregistrez le paiement lorsqu'il a été reçu ou annulez la commande si nécessaire.",
    ],
    tip: "Vérifiez le statut et le statut de paiement avant toute action.",
  },
};

const field = (name, label, type = "text", extra = {}) => ({
  name,
  label,
  type,
  ...extra,
});
const CONFIG = {
  "Lignes de production": {
    endpoint: ENDPOINTS.lignes,
    list: "lignes",
    editFields: [
      field("nombreOperateurs", "Nombre d'opérateurs prévus", "number", { min: 1 }),
      field("atelierNumero", "Atelier", "select", { optionsKey: "ateliers", optionValue: "numero", optionLabel: (x) => `#${x.numero} — ${x.libelle}` }),
    ],
    fields: [
      field("numero", "Numéro de ligne", "number", { min: 1 }),
      field("nombreOperateurs", "Nombre d'opérateurs prévus", "number", {
        min: 1,
      }),
      field("atelierNumero", "Atelier", "select", {
        optionsKey: "ateliers",
        optionValue: "numero",
        optionLabel: (x) => `#${x.numero} — ${x.libelle}`,
      }),
    ],
    columns: [
      { label: "Numéro", key: "numero" },
      { label: "Opérateurs prévus", key: "nombreOperateurs" },
      {
        label: "Atelier",
        render: (x) =>
          x.atelier?.libelle
            ? `#${x.atelier.numero} — ${x.atelier.libelle}`
            : x.atelierNumero,
      },
    ],
  },
  Machines: {
    endpoint: ENDPOINTS.machines,
    list: "machines",
    editFields: [
      field("ligneNumero", "Ligne de production", "select", { optionsKey: "lignes", optionValue: "numero", optionLabel: (x) => `Ligne ${x.numero} — ${x.atelier?.libelle || "Atelier"}` }),
    ],
    fields: [
      field("ligneNumero", "Ligne de production", "select", {
        optionsKey: "lignes",
        optionValue: "numero",
        optionLabel: (x) =>
          `Ligne ${x.numero} — ${x.atelier?.libelle || "Atelier"}`,
      }),
    ],
    columns: [
      { label: "Machine", render: (x) => `Machine #${x.id}` },
      { label: "Ligne", render: (x) => x.ligne?.numero ?? x.ligneNumero },
      { label: "Atelier", render: (x) => x.ligne?.atelier?.libelle || "—" },
    ],
  },
  "Pièces de rechange": {
    endpoint: ENDPOINTS.pieces,
    list: "pieces",
    editFields: [
      field("libelle", "Libellé"),
      field("prixUnitaireHT", "Prix unitaire HT", "number", { min: 0, step: "0.01" }),
    ],
    fields: [
      field("reference", "Référence"),
      field("libelle", "Libellé"),
      field("prixUnitaireHT", "Prix unitaire HT", "number", {
        min: 0,
        step: "0.01",
      }),
      field("quantiteStock", "Stock initial", "number", { min: 0 }),
    ],
    columns: [
      { label: "Référence", key: "reference" },
      { label: "Libellé", key: "libelle" },
      { label: "Prix HT", key: "prixUnitaireHT" },
      { label: "Stock", key: "quantiteStock" },
    ],
  },
  Fournisseurs: {
    endpoint: ENDPOINTS.fournisseurs,
    list: "fournisseurs",
    editFields: [
      field("raisonSociale", "Raison sociale"),
      field("adresse", "Adresse"),
      field("telephone", "Téléphone", "tel"),
    ],
    fields: [
      field("code", "Code fournisseur"),
      field("raisonSociale", "Raison sociale"),
      field("adresse", "Adresse"),
      field("telephone", "Téléphone", "tel"),
    ],
    columns: [
      { label: "Code", key: "code" },
      { label: "Raison sociale", key: "raisonSociale" },
      { label: "Adresse", key: "adresse" },
      { label: "Téléphone", key: "telephone" },
    ],
  },
  Produits: {
    endpoint: ENDPOINTS.produits,
    list: "produits",
    editFields: [
      field("designation", "Désignation"),
      field("prixVente", "Prix de vente", "number", { min: 0, step: "0.01" }),
    ],
    fields: [
      field("reference", "Référence"),
      field("designation", "Désignation"),
      field("prixVente", "Prix de vente", "number", { min: 0, step: "0.01" }),
      field("quantiteStock", "Stock initial", "number", { min: 0 }),
    ],
    columns: [
      { label: "Référence", key: "reference" },
      { label: "Désignation", key: "designation" },
      { label: "Prix", key: "prixVente" },
      { label: "Stock", key: "quantiteStock" },
    ],
  },
  "Types d'incidents": {
    endpoint: ENDPOINTS.typesIncidents,
    list: "typesIncidents",
    editFields: [field("libelle", "Libellé")],
    fields: [field("code", "Code"), field("libelle", "Libellé")],
    columns: [
      { label: "Code", key: "code" },
      { label: "Libellé", key: "libelle" },
    ],
  },
  Approvisionnements: {
    endpoint: ENDPOINTS.approvisionnements,
    list: "approvisionnements",
    fields: [
      field("pieceReference", "Pièce", "select", {
        optionsKey: "pieces",
        optionValue: "reference",
        optionLabel: (x) =>
          `${x.reference} — ${x.libelle} (stock : ${x.quantiteStock})`,
      }),
      field("fournisseurCode", "Fournisseur", "select", {
        optionsKey: "fournisseurs",
        optionValue: "code",
        optionLabel: (x) => `${x.code} — ${x.raisonSociale}`,
      }),
      field("prixAchatHT", "Prix d'achat HT", "number", {
        min: 0,
        step: "0.01",
      }),
      field("dateAchat", "Date d'achat", "date"),
      field("quantite", "Quantité achetée", "number", { min: 1 }),
    ],
    columns: [
      { label: "Date", render: (x) => dateText(x.dateAchat) },
      { label: "Pièce", render: (x) => x.piece?.reference || x.pieceReference },
      {
        label: "Fournisseur",
        render: (x) => x.fournisseur?.raisonSociale || x.fournisseurCode,
      },
      { label: "Prix HT", key: "prixAchatHT" },
      { label: "Quantité", render: (x) => x.quantite ?? "—" },
    ],
  },
  "Compositions de pièces": {
    endpoint: ENDPOINTS.compositions,
    list: "compositions",
    editFields: [field("quantite", "Quantité du composant", "number", { min: 1 })],
    fields: [
      field("pieceParentReference", "Pièce principale", "select", {
        optionsKey: "pieces",
        optionValue: "reference",
        optionLabel: (x) => `${x.reference} — ${x.libelle}`,
      }),
      field("pieceComposantReference", "Pièce composante", "select", {
        optionsKey: "pieces",
        optionValue: "reference",
        optionLabel: (x) => `${x.reference} — ${x.libelle}`,
      }),
      field("quantite", "Quantité du composant", "number", { min: 1 }),
    ],
    columns: [
      {
        label: "Pièce principale",
        render: (x) =>
          x.pieceParent?.libelle
            ? `${x.pieceParentReference} — ${x.pieceParent.libelle}`
            : x.pieceParentReference,
      },
      {
        label: "Composant",
        render: (x) =>
          x.pieceComposant?.libelle
            ? `${x.pieceComposantReference} — ${x.pieceComposant.libelle}`
            : x.pieceComposantReference,
      },
      { label: "Quantité", key: "quantite" },
    ],
  },
};

function dateText(value) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString("fr-FR");
}
function dateTimeLocal(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
function readToken() {
  return sessionStorage.getItem("token");
}
async function api(path, options = {}) {
  const token = readToken();
  if (!token) throw new Error("Session expirée. Reconnectez-vous.");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
  const raw = await response.text();
  let data = {};
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    data = { message: raw };
  }
  if (!response.ok)
    throw new Error(data.message || `Erreur HTTP ${response.status}`);
  return data;
}
function rowsOf(data, key) {
  if (Array.isArray(data)) return data;
  if (key === "commandes") return data.commandes || [];
  return [];
}
function useAdminData() {
  const [data, setData] = useState(EMPTY),
    [loading, setLoading] = useState(false),
    [loadError, setLoadError] = useState("");
  const refresh = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    const entries = await Promise.allSettled(
      LIST_KEYS.map(async (key) => [key, await api(ENDPOINTS[key])]),
    );
    const next = {},
      errors = [];
    entries.forEach((r, i) => {
      if (r.status === "fulfilled") {
        const [key, value] = r.value;
        next[key] = rowsOf(value, key);
      } else {
        next[LIST_KEYS[i]] = [];
        errors.push(`${LIST_KEYS[i]} : ${r.reason?.message || "erreur"}`);
      }
    });
    setData(next);
    if (errors.length)
      setLoadError(
        `Certaines listes n'ont pas pu être chargées : ${errors.join(" · ")}`,
      );
    setLoading(false);
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);
  return { data, refresh, loading, loadError };
}
function Message({ message, type = "erreur" }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className={`rounded-xl border p-3 text-sm font-semibold ${type === "succes" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"}`}
    >
      {message}
    </div>
  );
}
function Field({ field: f, value, onChange, data, excludeValue }) {
  const cls =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-yellow-400 focus:ring-4 focus:ring-yellow-100";
  let options = f.optionsKey ? data[f.optionsKey] || [] : [];
  if (excludeValue !== undefined && excludeValue !== "")
    options = options.filter(
      (x) => String(x[f.optionValue || "id"]) !== String(excludeValue),
    );
  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-sm font-bold text-slate-700">
        {f.label}
      </span>
      {f.type === "select" ? (
        <select
          className={cls}
          value={value ?? ""}
          required={f.required !== false}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">Sélectionner…</option>
          {options.map((item) => (
            <option
              key={item[f.optionValue || "id"]}
              value={item[f.optionValue || "id"]}
            >
              {f.optionLabel
                ? f.optionLabel(item)
                : `${item[f.optionValue || "id"]} — ${item[f.optionText || "libelle"] || item.nom || ""}`}
            </option>
          ))}
        </select>
      ) : (
        <input
          className={cls}
          type={f.type || "text"}
          value={value ?? ""}
          required={f.required !== false}
          min={f.min}
          step={f.step}
          minLength={f.minLength}
          placeholder={f.placeholder || ""}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </label>
  );
}
function DataTable({
  rows,
  columns,
  empty = "Aucun enregistrement pour le moment.",
  actions,
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-100">
      <table className="w-full min-w-[620px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            {columns.map((c) => (
              <th key={c.label} className="px-4 py-3 font-extrabold">{c.label}</th>
            ))}
            {actions && <th className="px-4 py-3 font-extrabold">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (actions ? 1 : 0)} className="px-4 py-10 text-center text-slate-400">
                {empty}
              </td>
            </tr>
          ) : rows.map((row, i) => (
            <tr
              key={row.id ?? row.numero ?? row.reference ?? row.code ?? row.matricule ?? i}
              className="border-t border-slate-100 transition hover:bg-yellow-50/40"
            >
              {columns.map((c) => (
                <td key={c.label} className="px-4 py-3 text-slate-700">
                  {c.render ? c.render(row) : (row[c.key] ?? "—")}
                </td>
              ))}
              {actions && <td className="px-4 py-3">{actions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function RecordActions({
  endpoint,
  recordId,
  recordPath,
  fields,
  data,
  initial,
  refresh,
  transform = (values) => values,
  deleteLabel = "cet enregistrement",
}) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const startEdit = () => {
    setValues({ ...initial });
    setMessage("");
    setOpen(true);
  };
  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await api(`${endpoint}/${recordPath ?? encodeURIComponent(recordId)}`, {
        method: "PUT",
        body: JSON.stringify(transform(values)),
      });
      setOpen(false);
      await refresh();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    if (!window.confirm(`Voulez-vous vraiment supprimer ${deleteLabel} ?`)) return;
    setBusy(true);
    setMessage("");
    try {
      await api(`${endpoint}/${recordPath ?? encodeURIComponent(recordId)}`, { method: "DELETE" });
      await refresh();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <div className="flex items-center gap-2">
        {fields?.length > 0 && (
          <button type="button" onClick={startEdit} title="Modifier"
            className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100">
            <Pencil size={14} /> Modifier
          </button>
        )}
        <button type="button" onClick={remove} disabled={busy} title="Supprimer"
          className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50">
          <Trash2 size={14} /> Supprimer
        </button>
      </div>
      {message && <p className="mt-2 max-w-xs text-xs font-semibold text-red-600">{message}</p>}
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4">
          <form onSubmit={save} className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h3 className="text-lg font-black text-slate-950">Modifier les informations</h3>
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                <X size={19} />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((f) => (
                <Field key={f.name} field={f} value={values[f.name] ?? ""}
                  onChange={(value) => setValues((old) => ({ ...old, [f.name]: value }))}
                  data={data} />
              ))}
            </div>
            <Message message={message} />
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">
                Annuler
              </button>
              <button disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-extrabold text-yellow-300 hover:bg-slate-800 disabled:opacity-50">
                <Save size={16} /> {busy ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

function FormCard({
  title,
  description,
  fields,
  data,
  onSubmit,
  busy,
  message,
  type,
  initial = {},
}) {
  const [values, setValues] = useState(initial);
  const update = (name, value) =>
    setValues((old) => ({ ...old, [name]: value }));
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          values.pieceParentReference &&
          values.pieceParentReference === values.pieceComposantReference
        )
          return;
        const ok = await onSubmit(values);
        if (ok) setValues(initial);
      }}
      className="rounded-3xl border border-slate-100 bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.05)] sm:p-6"
    >
      <div className="mb-5">
        <h3 className="text-lg font-black text-slate-900">{title}</h3>
        {description && (
          <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <Field
            key={f.name}
            field={f}
            value={values[f.name] ?? ""}
            onChange={(v) => update(f.name, v)}
            data={data}
            excludeValue={
              f.name === "pieceComposantReference"
                ? values.pieceParentReference
                : undefined
            }
          />
        ))}
      </div>
      {values.pieceParentReference &&
        values.pieceComposantReference &&
        values.pieceParentReference === values.pieceComposantReference && (
          <p className="mt-3 text-sm font-semibold text-red-600">
            Choisissez une pièce composante différente de la pièce principale.
          </p>
        )}
      <div className="mt-5 space-y-3">
        <Message message={message} type={type} />
        <button
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-extrabold text-yellow-300 shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:opacity-50"
        >
          <Plus size={17} />
          {busy ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
function useSubmit(refresh) {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [type, setType] = useState("");
  const submit = async (url, values, transform = (x) => x) => {
    setBusy(true);
    setMessage("");
    setType("");
    try {
      const result = await api(url, {
        method: "POST",
        body: JSON.stringify(transform(values)),
      });
      setMessage(result.message || "Enregistrement effectué avec succès.");
      setType("succes");
      await refresh();
      return true;
    } catch (e) {
      setMessage(e.message);
      setType("erreur");
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, message, type, submit };
}
function ModuleIntro({ title }) {
  const guide = GUIDES[title];
  if (!guide) return null;
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-3xl border border-yellow-200 bg-gradient-to-br from-slate-950 via-blue-950 to-sky-900 p-6 text-white shadow-xl shadow-blue-950/10 sm:p-7"
    >
      <div className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-yellow-300/15 blur-3xl" />
      <div className="relative grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-yellow-300/30 bg-yellow-300/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-yellow-300">
            <BookOpen size={13} /> Guide du module
          </span>
          <h2 className="mt-4 text-2xl font-black sm:text-3xl">
            À quoi sert cette section ?
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-sky-100">
            {guide.intro}
          </p>
          <p className="mt-4 text-sm leading-6 text-white/80">
            <strong className="text-yellow-300">Son rôle :</strong> {guide.role}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
          <p className="mb-3 flex items-center gap-2 text-sm font-extrabold text-yellow-300">
            <Sparkles size={16} /> Comment procéder
          </p>
          <ol className="space-y-3">
            {guide.steps.map((step, i) => (
              <li
                key={step}
                className="flex gap-3 text-sm leading-6 text-sky-50"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-yellow-300 text-xs font-black text-slate-950">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <p className="mt-4 rounded-xl bg-sky-300/10 p-3 text-xs leading-5 text-sky-100">
            <strong className="text-yellow-300">Conseil :</strong> {guide.tip}
          </p>
        </div>
      </div>
    </motion.section>
  );
}
function Section({ title, children }) {
  return (
    <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.04)] sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-slate-900">{title}</h3>
        </div>
        <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-extrabold text-slate-800">
          Données enregistrées
        </span>
      </div>
      {children}
    </section>
  );
}
function BasicModule({ title, dataState }) {
  const config = CONFIG[title],
    { data, refresh } = dataState,
    s = useSubmit(refresh),
    list = data[config.list] || [];
  const numeric = [
    "numero",
    "nombreOperateurs",
    "atelierNumero",
    "prixUnitaireHT",
    "prixVente",
    "prixAchatHT",
    "quantiteStock",
    "quantite",
  ];
  return (
    <div className="space-y-6">
      <ModuleIntro title={title} />
      <FormCard
        title={`Ajouter — ${title}`}
        fields={config.fields}
        data={data}
        busy={s.busy}
        message={s.message}
        type={s.type}
        onSubmit={(v) =>
          s.submit(config.endpoint, v, (x) =>
            Object.fromEntries(
              Object.entries(x).map(([k, val]) => [
                k,
                numeric.includes(k) ? Number(val) : val,
              ]),
            ),
          )
        }
      />
      {title === "Approvisionnements" && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          <strong>Historique protégé :</strong> un approvisionnement augmente le stock.
          Il ne peut pas être modifié ou supprimé directement afin de conserver la traçabilité des entrées.
        </div>
      )}
      <Section title={`${title} enregistrés`}>
        <div className="mb-4 flex justify-end">
          <button
            onClick={refresh}
            className="inline-flex items-center gap-2 rounded-xl bg-yellow-100 px-3 py-2 text-xs font-extrabold text-slate-900 hover:bg-yellow-200"
          >
            <RefreshCw size={15} /> Actualiser
          </button>
        </div>
        <DataTable
          rows={list}
          columns={config.columns}
          actions={config.editFields ? (x) => {
            const recordPath = title === "Compositions de pièces"
              ? `${encodeURIComponent(x.pieceParentReference)}/${encodeURIComponent(x.pieceComposantReference)}`
              : undefined;
            const recordId =
              title === "Lignes de production" ? x.numero :
              title === "Machines" ? x.id :
              title === "Pièces de rechange" ? x.reference :
              title === "Fournisseurs" ? x.code :
              title === "Produits" ? x.reference :
              title === "Types d'incidents" ? x.code :
              title === "Compositions de pièces" ? "composition" : x.id;
            const initial =
              title === "Lignes de production"
                ? { nombreOperateurs: String(x.nombreOperateurs ?? ""), atelierNumero: String(x.atelierNumero ?? x.atelier?.numero ?? "") }
                : title === "Machines"
                ? { ligneNumero: String(x.ligneNumero ?? x.ligne?.numero ?? "") }
                : title === "Pièces de rechange"
                ? { libelle: x.libelle, prixUnitaireHT: String(x.prixUnitaireHT ?? "") }
                : title === "Fournisseurs"
                ? { raisonSociale: x.raisonSociale, adresse: x.adresse, telephone: x.telephone }
                : title === "Produits"
                ? { designation: x.designation, prixVente: String(x.prixVente ?? "") }
                : title === "Types d'incidents"
                ? { libelle: x.libelle }
                : title === "Compositions de pièces"
                ? { quantite: String(x.quantite ?? "") }
                : {};
            return (
              <RecordActions
                endpoint={config.endpoint}
                recordId={recordId}
                recordPath={recordPath}
                fields={config.editFields}
                data={data}
                initial={initial}
                refresh={refresh}
                transform={(values) => Object.fromEntries(
                  Object.entries(values).map(([k, v]) => [
                    k,
                    ["nombreOperateurs", "atelierNumero", "ligneNumero", "prixUnitaireHT", "prixVente", "quantite"].includes(k) ? Number(v) : v
                  ])
                )}
                deleteLabel={
                  title === "Lignes de production" ? `la ligne ${x.numero}` :
                  title === "Machines" ? `la machine #${x.id}` :
                  title === "Pièces de rechange" ? `la pièce ${x.reference}` :
                  title === "Fournisseurs" ? `le fournisseur ${x.code}` :
                  title === "Produits" ? `le produit ${x.reference}` :
                  title === "Types d'incidents" ? `le type ${x.code}` :
                  "cette composition"
                }
              />
            );
          } : undefined}
        />
      </Section>
    </div>
  );
}
function GestionAteliers({ dataState }) {
  const { data, refresh } = dataState,
    resp = useSubmit(refresh),
    atelier = useSubmit(refresh);
  return (
    <div className="space-y-6">
      <ModuleIntro title="Ateliers" />
      <div className="grid gap-6 xl:grid-cols-2">
        <FormCard title="Créer un responsable d'atelier"
          description="Crée un compte de connexion avec le rôle Responsable d'atelier."
          fields={[
            field("nomUtilisateur", "Nom d'utilisateur"),
            field("motDePasse", "Mot de passe initial", "password", { minLength: 8 }),
            field("nom", "Nom"), field("prenom", "Prénom"),
          ]} data={data} busy={resp.busy} message={resp.message} type={resp.type}
          onSubmit={(v) => resp.submit(ENDPOINTS.responsablesAteliers, v)} />
        <FormCard title="Créer un atelier"
          description="L'atelier représente une zone de production de l'usine."
          fields={[
            field("numero", "Numéro", "number", { min: 1 }),
            field("libelle", "Libellé"),
            field("responsableAtelierId", "Responsable disponible", "select", {
              optionsKey: "responsablesAteliers", optionValue: "id",
              optionLabel: (x) => `${x.prenom} ${x.nom}`,
            }),
          ]} data={data} busy={atelier.busy} message={atelier.message} type={atelier.type}
          onSubmit={(v) => atelier.submit(ENDPOINTS.ateliers, {
            ...v, numero: Number(v.numero), responsableAtelierId: Number(v.responsableAtelierId),
          })} />
      </div>
      <Section title="Ateliers enregistrés">
        <DataTable rows={data.ateliers || []}
          columns={[
            { label: "Numéro", render: (x) => `#${x.numero}` },
            { label: "Libellé", key: "libelle" },
            { label: "Responsable", render: (x) => x.responsable ? `${x.responsable.prenom} ${x.responsable.nom}` : "—" },
          ]}
          actions={(x) => <RecordActions endpoint={ENDPOINTS.ateliers} recordId={x.numero}
            fields={[field("libelle", "Libellé")]} data={data}
            initial={{ libelle: x.libelle }} refresh={refresh} deleteLabel={`l'atelier #${x.numero}`} />}
        />
      </Section>
      <Section title="Responsables d'atelier">
        <DataTable rows={data.responsablesAteliers || []}
          columns={[
            { label: "Nom", render: (x) => `${x.prenom} ${x.nom}` },
            { label: "Identifiant", render: (x) => x.utilisateur?.nomUtilisateur || "—" },
            { label: "Atelier affecté", render: (x) => x.atelier ? `#${x.atelier.numero} — ${x.atelier.libelle}` : "Non affecté" },
          ]}
          actions={(x) => <RecordActions endpoint={ENDPOINTS.responsablesAteliers} recordId={x.id}
            fields={[
              field("nom", "Nom"), field("prenom", "Prénom"),
              field("nomUtilisateur", "Nom d'utilisateur"),
              field("motDePasse", "Nouveau mot de passe (facultatif)", "password", { required: false, minLength: 8 }),
            ]} data={data}
            initial={{ nom: x.nom, prenom: x.prenom, nomUtilisateur: x.utilisateur?.nomUtilisateur || "", motDePasse: "" }}
            transform={(v) => { const { motDePasse, ...rest } = v; return motDePasse ? { ...rest, motDePasse } : rest; }}
            refresh={refresh} deleteLabel={`le responsable ${x.prenom} ${x.nom}`} />}
        />
      </Section>
    </div>
  );
}
function GestionEquipes({ dataState }) {
  const { data, refresh } = dataState,
    resp = useSubmit(refresh),
    equipe = useSubmit(refresh);
  return (
    <div className="space-y-6">
      <ModuleIntro title="Équipes" />
      <div className="grid gap-6 xl:grid-cols-2">
        <FormCard title="Créer un responsable d'équipe"
          fields={[
            field("nomUtilisateur", "Nom d'utilisateur"),
            field("motDePasse", "Mot de passe initial", "password", { minLength: 8 }),
            field("nom", "Nom"), field("prenom", "Prénom"),
          ]} data={data} busy={resp.busy} message={resp.message} type={resp.type}
          onSubmit={(v) => resp.submit(ENDPOINTS.responsablesEquipes, v)} />
        <FormCard title="Créer une équipe"
          fields={[
            field("numero", "Numéro", "number", { min: 1 }),
            field("libelle", "Libellé"),
            field("atelierNumero", "Atelier", "select", { optionsKey: "ateliers", optionValue: "numero", optionLabel: (x) => `#${x.numero} — ${x.libelle}` }),
            field("responsableEquipeId", "Responsable", "select", { optionsKey: "responsablesEquipes", optionValue: "id", optionLabel: (x) => `${x.prenom} ${x.nom}` }),
          ]} data={data} busy={equipe.busy} message={equipe.message} type={equipe.type}
          onSubmit={(v) => equipe.submit(ENDPOINTS.equipes, {
            ...v, numero: Number(v.numero), atelierNumero: Number(v.atelierNumero), responsableEquipeId: Number(v.responsableEquipeId),
          })} />
      </div>
      <Section title="Équipes enregistrées">
        <DataTable rows={data.equipes || []}
          columns={[
            { label: "Numéro", key: "numero" },
            { label: "Libellé", key: "libelle" },
            { label: "Atelier", render: (x) => x.atelier?.libelle || x.atelierNumero },
            { label: "Responsable", render: (x) => x.responsable ? `${x.responsable.prenom} ${x.responsable.nom}` : "—" },
          ]}
          actions={(x) => <RecordActions endpoint={ENDPOINTS.equipes} recordId={x.numero}
            fields={[
              field("libelle", "Libellé"),
              field("atelierNumero", "Atelier", "select", { optionsKey: "ateliers", optionValue: "numero", optionLabel: (a) => `#${a.numero} — ${a.libelle}` }),
              field("responsableEquipeId", "Responsable", "select", { optionsKey: "responsablesEquipes", optionValue: "id", optionLabel: (r) => `${r.prenom} ${r.nom}`, required: false }),
            ]} data={data}
            initial={{ libelle: x.libelle, atelierNumero: String(x.atelierNumero ?? x.atelier?.numero ?? ""), responsableEquipeId: String(x.responsable?.id ?? "") }}
            transform={(v) => ({ libelle: v.libelle, atelierNumero: Number(v.atelierNumero), ...(v.responsableEquipeId ? { responsableEquipeId: Number(v.responsableEquipeId) } : {}) })}
            refresh={refresh} deleteLabel={`l'équipe #${x.numero}`} />}
        />
      </Section>
      <Section title="Responsables d'équipe">
        <DataTable rows={data.responsablesEquipes || []}
          columns={[
            { label: "Nom", render: (x) => `${x.prenom} ${x.nom}` },
            { label: "Identifiant", render: (x) => x.utilisateur?.nomUtilisateur || "—" },
            { label: "Équipe affectée", render: (x) => x.equipe ? `#${x.equipe.numero} — ${x.equipe.libelle}` : "Non affecté" },
          ]}
          actions={(x) => <RecordActions endpoint={ENDPOINTS.responsablesEquipes} recordId={x.id}
            fields={[
              field("nom", "Nom"), field("prenom", "Prénom"),
              field("nomUtilisateur", "Nom d'utilisateur"),
              field("motDePasse", "Nouveau mot de passe (facultatif)", "password", { required: false, minLength: 8 }),
            ]} data={data}
            initial={{ nom: x.nom, prenom: x.prenom, nomUtilisateur: x.utilisateur?.nomUtilisateur || "", motDePasse: "" }}
            transform={(v) => { const { motDePasse, ...rest } = v; return motDePasse ? { ...rest, motDePasse } : rest; }}
            refresh={refresh} deleteLabel={`le responsable ${x.prenom} ${x.nom}`} />}
        />
      </Section>
    </div>
  );
}
function GestionOperateurs({ dataState }) {
  const { data, refresh } = dataState, s = useSubmit(refresh);
  return (
    <div className="space-y-6">
      <ModuleIntro title="Opérateurs" />
      <FormCard title="Créer un opérateur"
        description="Le matricule est attribué automatiquement par le serveur (OP-0001, OP-0002…)."
        fields={[
          field("nomUtilisateur", "Nom d'utilisateur"),
          field("motDePasse", "Mot de passe initial", "password", { minLength: 8 }),
          field("nom", "Nom"), field("prenom", "Prénom"),
          field("dateEmbauche", "Date d'embauche", "date"),
          field("equipeNumero", "Équipe", "select", { optionsKey: "equipes", optionValue: "numero", optionLabel: (x) => `#${x.numero} — ${x.libelle}` }),
        ]} data={data} busy={s.busy} message={s.message} type={s.type}
        onSubmit={(v) => s.submit(ENDPOINTS.operateurs, { ...v, equipeNumero: Number(v.equipeNumero) })} />
      <Section title="Opérateurs enregistrés">
        <DataTable rows={data.operateurs || []}
          columns={[
            { label: "Matricule", key: "matricule" },
            { label: "Nom", render: (x) => `${x.prenom} ${x.nom}` },
            { label: "Date d'embauche", render: (x) => dateText(x.dateEmbauche) },
            { label: "Équipe", render: (x) => x.equipe?.libelle || x.equipeNumero },
            { label: "Identifiant", render: (x) => x.utilisateur?.nomUtilisateur || "—" },
          ]}
          actions={(x) => <RecordActions endpoint={ENDPOINTS.operateurs} recordId={x.matricule}
            fields={[
              field("nom", "Nom"), field("prenom", "Prénom"),
              field("dateEmbauche", "Date d'embauche", "date"),
              field("equipeNumero", "Équipe", "select", { optionsKey: "equipes", optionValue: "numero", optionLabel: (e) => `#${e.numero} — ${e.libelle}` }),
              field("nomUtilisateur", "Nom d'utilisateur"),
              field("motDePasse", "Nouveau mot de passe (facultatif)", "password", { required: false, minLength: 8 }),
            ]} data={data}
            initial={{ nom: x.nom, prenom: x.prenom, dateEmbauche: x.dateEmbauche ? new Date(x.dateEmbauche).toISOString().slice(0, 10) : "", equipeNumero: String(x.equipeNumero ?? x.equipe?.numero ?? ""), nomUtilisateur: x.utilisateur?.nomUtilisateur || "", motDePasse: "" }}
            transform={(v) => { const { motDePasse, ...rest } = v; return { ...rest, equipeNumero: Number(v.equipeNumero), ...(motDePasse ? { motDePasse } : {}) }; }}
            refresh={refresh} deleteLabel={`l'opérateur ${x.matricule}`} />}
        />
      </Section>
    </div>
  );
}
function MultiParticipantForm({
  title,
  description,
  data,
  fields,
  endpoint,
  refresh,
  participantMode,
}) {
  const s = useSubmit(refresh),
    [base, setBase] = useState({}),
    [selected, setSelected] = useState([]),
    people = data.operateurs || [];
  const toggle = (m, checked) =>
    setSelected((old) => (checked ? [...old, m] : old.filter((x) => x !== m)));
  const submit = async (e) => {
    e.preventDefault();
    const participants = selected.map((matricule) =>
      participantMode === "lot"
        ? { matricule }
        : { matricule, dureeMinutes: Number(base[`duree_${matricule}`]) },
    );
    const payload = { ...base, participants };
    for (const f of fields)
      if (f.type === "number") payload[f.name] = Number(payload[f.name]);
    if (participantMode === "lot") payload.dateProduction = base.dateProduction;
    const ok = await s.submit(endpoint, payload);
    if (ok) {
      setBase({});
      setSelected([]);
    }
  };
  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
    >
      <h3 className="text-lg font-black text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <Field
            key={f.name}
            field={f}
            value={base[f.name] ?? ""}
            onChange={(v) => setBase((old) => ({ ...old, [f.name]: v }))}
            data={data}
          />
        ))}
      </div>
      <div className="mt-6">
        <p className="mb-3 text-sm font-extrabold text-slate-700">
          Opérateurs participants (au moins un)
        </p>
        {people.length ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {people.map((p) => (
              <div
                key={p.matricule}
                className="rounded-xl border border-slate-100 p-3 transition hover:border-yellow-300"
              >
                <label className="flex items-center gap-2 text-sm">
                  <input
                    className="accent-yellow-400"
                    type="checkbox"
                    checked={selected.includes(p.matricule)}
                    onChange={(e) => toggle(p.matricule, e.target.checked)}
                  />
                  <span className="font-semibold text-slate-700">
                    {p.matricule} — {p.prenom} {p.nom}
                  </span>
                </label>
                {participantMode !== "lot" &&
                  selected.includes(p.matricule) && (
                    <input
                      type="number"
                      min="1"
                      required
                      placeholder="Durée en minutes"
                      className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      value={base[`duree_${p.matricule}`] || ""}
                      onChange={(e) =>
                        setBase((old) => ({
                          ...old,
                          [`duree_${p.matricule}`]: e.target.value,
                        }))
                      }
                    />
                  )}
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            Aucun opérateur disponible. Créez d'abord les opérateurs.
          </p>
        )}
      </div>
      <div className="mt-5 space-y-3">
        <Message message={s.message} type={s.type} />
        <button
          disabled={s.busy || selected.length === 0}
          className="w-full rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-extrabold text-yellow-300 disabled:opacity-50"
        >
          {s.busy ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
function GestionInterventions({ dataState }) {
  const { data, refresh } = dataState;
  return (
    <div className="space-y-6">
      <ModuleIntro title="Interventions" />
      <MultiParticipantForm
        title="Créer une intervention"
        description="Sélectionnez une machine, la date de début et les opérateurs avec leur durée de participation."
        data={data}
        refresh={refresh}
        endpoint={ENDPOINTS.interventions}
        participantMode="intervention"
        fields={[
          field("machineId", "Machine", "select", {
            optionsKey: "machines",
            optionValue: "id",
            optionLabel: (x) =>
              `Machine #${x.id} — Ligne ${x.ligne?.numero || x.ligneNumero || "—"}`,
          }),
          field("dateDebut", "Date et heure de début", "datetime-local"),
        ]}
      />
      <Section title="Interventions enregistrées">
        <DataTable
          rows={data.interventions || []}
          columns={[
            { label: "ID", key: "id" },
            {
              label: "Date",
              render: (x) =>
                x.dateDebut
                  ? new Date(x.dateDebut).toLocaleString("fr-FR")
                  : "—",
            },
            { label: "Machine", render: (x) => `#${x.machineId}` },
            { label: "Ligne", render: (x) => x.machine?.ligne?.numero || "—" },
            {
              label: "Participants",
              render: (x) =>
                (x.participants || []).map((p) => p.matricule).join(", "),
            },
          ]}
          actions={(x) => (
            <RecordActions
              endpoint={ENDPOINTS.interventions}
              recordId={x.id}
              fields={[
                field("machineId", "Machine", "select", {
                  optionsKey: "machines",
                  optionValue: "id",
                  optionLabel: (m) => `Machine #${m.id} — Ligne ${m.ligne?.numero || m.ligneNumero || "—"}`,
                }),
                field("dateDebut", "Date et heure de début", "datetime-local"),
              ]}
              data={data}
              initial={{ machineId: String(x.machineId), dateDebut: dateTimeLocal(x.dateDebut) }}
              transform={(v) => ({ machineId: Number(v.machineId), dateDebut: v.dateDebut })}
              refresh={refresh}
              deleteLabel={`l'intervention #${x.id}`}
            />
          )}
        />
      </Section>
    </div>
  );
}
function GestionLots({ dataState }) {
  const { data, refresh } = dataState;
  return (
    <div className="space-y-6">
      <ModuleIntro title="Lots de production" />
      <MultiParticipantForm
        title="Créer un lot de production"
        description="Un lot doit être associé à un produit, une ligne et au moins un opérateur."
        data={data}
        refresh={refresh}
        endpoint={ENDPOINTS.lots}
        participantMode="lot"
        fields={[
          field("dateProduction", "Date de production", "date"),
          field("produitReference", "Produit", "select", {
            optionsKey: "produits",
            optionValue: "reference",
            optionLabel: (x) => `${x.reference} — ${x.designation}`,
          }),
          field("ligneNumero", "Ligne de production", "select", {
            optionsKey: "lignes",
            optionValue: "numero",
            optionLabel: (x) =>
              `Ligne ${x.numero} — ${x.atelier?.libelle || ""}`,
          }),
        ]}
      />
      <Section title="Lots de production">
        <DataTable
          rows={data.lots || []}
          columns={[
            { label: "Lot", render: (x) => `#${x.id}` },
            { label: "Date", render: (x) => dateText(x.dateProduction) },
            {
              label: "Produit",
              render: (x) => x.produit?.designation || x.produitReference,
            },
            { label: "Ligne", key: "ligneNumero" },
            {
              label: "Participants",
              render: (x) =>
                (x.participants || []).map((p) => p.matricule).join(", "),
            },
          ]}
          actions={(x) => (
            <RecordActions
              endpoint={ENDPOINTS.lots}
              recordId={x.id}
              fields={[
                field("dateProduction", "Date de production", "date"),
                field("produitReference", "Produit", "select", {
                  optionsKey: "produits", optionValue: "reference",
                  optionLabel: (p) => `${p.reference} — ${p.designation}`,
                }),
                field("ligneNumero", "Ligne de production", "select", {
                  optionsKey: "lignes", optionValue: "numero",
                  optionLabel: (l) => `Ligne ${l.numero} — ${l.atelier?.libelle || ""}`,
                }),
              ]}
              data={data}
              initial={{
                dateProduction: String(x.dateProduction || "").slice(0, 10),
                produitReference: x.produitReference,
                ligneNumero: String(x.ligneNumero),
              }}
              transform={(v) => ({ ...v, ligneNumero: Number(v.ligneNumero) })}
              refresh={refresh}
              deleteLabel={`le lot #${x.id}`}
            />
          )}
        />
      </Section>
    </div>
  );
}
function GestionConsommations({ dataState }) {
  const { data, refresh } = dataState,
    s = useSubmit(refresh),
    [form, setForm] = useState({
      interventionId: "",
      matricule: "",
      pieceReference: "",
      quantite: "",
    }),
    intervention = (data.interventions || []).find(
      (x) => String(x.id) === String(form.interventionId),
    ),
    participants = intervention?.participants || [];
  return (
    <div className="space-y-6">
      <ModuleIntro title="Consommations" />
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const ok = await s.submit(ENDPOINTS.consommations, {
            ...form,
            interventionId: Number(form.interventionId),
            quantite: Number(form.quantite),
          });
          if (ok)
            setForm({
              interventionId: "",
              matricule: "",
              pieceReference: "",
              quantite: "",
            });
        }}
        className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
      >
        <h3 className="text-lg font-black text-slate-900">
          Enregistrer une consommation de pièce
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          La consommation diminue automatiquement le stock de la pièce.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field
            field={field("interventionId", "Intervention", "select", {
              optionsKey: "interventions",
              optionValue: "id",
              optionLabel: (x) =>
                `#${x.id} — ${new Date(x.dateDebut).toLocaleString("fr-FR")}`,
            })}
            value={form.interventionId}
            onChange={(v) =>
              setForm((x) => ({ ...x, interventionId: v, matricule: "" }))
            }
            data={data}
          />
          <Field
            field={field("matricule", "Opérateur participant", "select", {
              optionsKey: "participants",
              optionValue: "matricule",
              optionLabel: (x) =>
                `${x.matricule} — ${x.operateur?.prenom || ""} ${x.operateur?.nom || ""}`,
            })}
            value={form.matricule}
            onChange={(v) => setForm((x) => ({ ...x, matricule: v }))}
            data={{ ...data, participants }}
          />
          <Field
            field={field("pieceReference", "Pièce", "select", {
              optionsKey: "pieces",
              optionValue: "reference",
              optionLabel: (x) =>
                `${x.reference} — ${x.libelle} (stock ${x.quantiteStock})`,
            })}
            value={form.pieceReference}
            onChange={(v) => setForm((x) => ({ ...x, pieceReference: v }))}
            data={data}
          />
          <Field
            field={field("quantite", "Quantité", "number", { min: 1 })}
            value={form.quantite}
            onChange={(v) => setForm((x) => ({ ...x, quantite: v }))}
            data={data}
          />
        </div>
        <div className="mt-5 space-y-3">
          <Message message={s.message} type={s.type} />
          <button
            disabled={s.busy}
            className="w-full rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-extrabold text-yellow-300 disabled:opacity-50"
          >
            {s.busy ? "Enregistrement…" : "Enregistrer la consommation"}
          </button>
        </div>
      </form>
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
        <strong>Historique protégé :</strong> les consommations diminuent le stock.
        Elles ne sont pas supprimables directement afin de préserver la traçabilité.
        Une correction de stock doit être enregistrée par une opération corrective.
      </div>
      <Section title="Consommations enregistrées">
        <DataTable
          rows={data.consommations || []}
          columns={[
            { label: "Intervention", key: "interventionId" },
            { label: "Opérateur", key: "matricule" },
            {
              label: "Pièce",
              render: (x) => x.piece?.libelle || x.pieceReference,
            },
            { label: "Quantité", key: "quantite" },
          ]}
        />
      </Section>
    </div>
  );
}
function GestionIncidents({ dataState }) {
  const { data, refresh } = dataState,
    type = useSubmit(refresh),
    incident = useSubmit(refresh);
  return (
    <div className="space-y-6">
      <ModuleIntro title="Incidents" />
      <div className="grid gap-6 xl:grid-cols-2">
        <FormCard
          title="Ajouter un type d'incident"
          fields={[field("code", "Code"), field("libelle", "Libellé")]}
          data={data}
          busy={type.busy}
          message={type.message}
          type={type.type}
          onSubmit={(v) => type.submit(ENDPOINTS.typesIncidents, v)}
        />
        <FormCard
          title="Enregistrer un incident"
          fields={[
            field("lotId", "Lot de production", "select", {
              optionsKey: "lots",
              optionValue: "id",
              optionLabel: (x) =>
                `Lot #${x.id} — ${x.produit?.designation || x.produitReference}`,
            }),
            field("typeCode", "Type d'incident", "select", {
              optionsKey: "typesIncidents",
              optionValue: "code",
              optionLabel: (x) => `${x.code} — ${x.libelle}`,
            }),
            field("dureeArretMinutes", "Durée d'arrêt (minutes)", "number", {
              min: 1,
            }),
          ]}
          data={data}
          busy={incident.busy}
          message={incident.message}
          type={incident.type}
          onSubmit={(v) =>
            incident.submit(ENDPOINTS.incidents, {
              ...v,
              lotId: Number(v.lotId),
              dureeArretMinutes: Number(v.dureeArretMinutes),
            })
          }
        />
      </div>
      <Section title="Incidents enregistrés">
        <DataTable
          rows={data.incidents || []}
          columns={[
            { label: "Numéro", key: "numero" },
            { label: "Lot", render: (x) => `#${x.lotId}` },
            { label: "Type", render: (x) => x.type?.libelle || x.typeCode },
            { label: "Arrêt (min)", key: "dureeArretMinutes" },
            {
              label: "Produit",
              render: (x) => x.lot?.produit?.designation || "—",
            },
          ]}
          actions={(x) => (
            <RecordActions
              endpoint={ENDPOINTS.incidents}
              recordId={x.numero}
              fields={[
                field("lotId", "Lot de production", "select", {
                  optionsKey: "lots", optionValue: "id",
                  optionLabel: (lot) => `Lot #${lot.id} — ${lot.produit?.designation || lot.produitReference}`,
                }),
                field("typeCode", "Type d'incident", "select", {
                  optionsKey: "typesIncidents", optionValue: "code",
                  optionLabel: (type) => `${type.code} — ${type.libelle}`,
                }),
                field("dureeArretMinutes", "Durée d'arrêt (minutes)", "number", { min: 1 }),
              ]}
              data={data}
              initial={{ lotId: String(x.lotId), typeCode: x.typeCode, dureeArretMinutes: String(x.dureeArretMinutes) }}
              transform={(v) => ({ ...v, lotId: Number(v.lotId), dureeArretMinutes: Number(v.dureeArretMinutes) })}
              refresh={refresh}
              deleteLabel={`l'incident #${x.numero}`}
            />
          )}
        />
      </Section>
    </div>
  );
}
function GestionCommandes({ dataState }) {
  const { data, refresh } = dataState,
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState("");
  const action = async (id, verb) => {
    const labels = {
      confirmer: "confirmer",
      annuler: "annuler",
      payer: "marquer comme payée",
    };
    if (!window.confirm(`Voulez-vous ${labels[verb]} la commande #${id} ?`))
      return;
    setBusy(`${id}-${verb}`);
    setMessage("");
    try {
      const r = await api(`/commandes/${id}/${verb}`, { method: "PATCH" });
      setMessage(r.message || "Commande mise à jour.");
      await refresh();
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy("");
    }
  };
  return (
    <div className="space-y-6">
      <ModuleIntro title="Commandes" />
      <Section title="Commandes clients">
        <div className="mb-4 flex justify-end">
          <button
            onClick={refresh}
            className="inline-flex items-center gap-2 rounded-xl bg-yellow-100 px-3 py-2 text-xs font-extrabold text-slate-900"
          >
            <RefreshCw size={15} /> Actualiser
          </button>
        </div>
        <Message message={message} type="succes" />
        <div className="space-y-4">
          {(data.commandes || []).length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">
              Aucune commande.
            </p>
          ) : (
            (data.commandes || []).map((c) => (
              <article
                key={c.id}
                className="rounded-2xl border border-slate-100 p-4 transition hover:border-yellow-300"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-black text-slate-900">
                      Commande #{c.id}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {dateText(c.dateCommande)} · {c.client?.prenom}{" "}
                      {c.client?.nom} ·{" "}
                      {c.client?.utilisateur?.nomUtilisateur || ""}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-blue-900">
                      {c.statut}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${c.statutPaiement === "PAYE" ? "bg-emerald-100 text-emerald-800" : "bg-yellow-100 text-amber-900"}`}
                    >
                      {c.statutPaiement}
                    </span>
                  </div>
                </div>
                <div className="mt-3 space-y-1 text-sm text-slate-600">
                  {(c.lignes || []).map((l) => (
                    <p key={l.produitReference}>
                      {l.produit?.designation || l.produitReference} —{" "}
                      {l.quantite} × {l.prixUnitaire}
                    </p>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {c.statut === "EN_ATTENTE" && (
                    <button
                      disabled={!!busy}
                      onClick={() => action(c.id, "confirmer")}
                      className="rounded-lg bg-slate-950 px-3 py-2 text-xs font-bold text-yellow-300 disabled:opacity-50"
                    >
                      {busy === `${c.id}-confirmer` ? "…" : "Confirmer"}
                    </button>
                  )}
                  {c.statut !== "ANNULEE" && (
                    <button
                      disabled={!!busy}
                      onClick={() => action(c.id, "annuler")}
                      className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-50"
                    >
                      Annuler
                    </button>
                  )}
                  {c.statut !== "ANNULEE" && c.statutPaiement !== "PAYE" && (
                    <button
                      disabled={!!busy}
                      onClick={() => action(c.id, "payer")}
                      className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 disabled:opacity-50"
                    >
                      Marquer payée
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </Section>
    </div>
  );
}
function StatCard({ title, value, unit, icon: Icon, index, accent }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22, rotateX: -7 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ delay: index * 0.07, duration: 0.45 }}
      whileHover={{ y: -6, rotateX: 2, rotateY: -2, scale: 1.015 }}
      style={{ transformPerspective: 900 }}
      className="rounded-3xl border border-slate-100 bg-white p-5 shadow-[0_15px_35px_rgba(15,23,42,0.06)]"
    >
      <div className="flex items-center justify-between">
        <div className={`rounded-2xl p-3 ${accent}`}>
          <Icon size={21} />
        </div>
        <ArrowUpRight size={18} className="text-slate-300" />
      </div>
      <p className="mt-5 text-sm font-semibold text-slate-500">{title}</p>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-3xl font-black tracking-tight text-slate-950">
          {value}
        </span>
        <span className="text-xs text-slate-400">{unit}</span>
      </div>
    </motion.div>
  );
}
function BarChart({ data }) {
  const max = Math.max(1, ...data.map((x) => x.value));
  return (
    <div className="space-y-4">
      {data.map((x, i) => (
        <div key={x.label}>
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="font-semibold text-slate-600">{x.label}</span>
            <strong className="text-slate-900">{x.value}</strong>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${Math.max(x.value ? 3 : 0, (x.value / max) * 100)}%`,
              }}
              transition={{ duration: 0.8, delay: i * 0.06 }}
              className={`h-full rounded-full ${["bg-yellow-400", "bg-sky-500", "bg-red-400", "bg-emerald-500", "bg-blue-700"][i % 5]}`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
function Donut({ values }) {
  const total = values.reduce((s, x) => s + x.value, 0);
  let offset = 0;
  const colors = ["#facc15", "#0ea5e9", "#f97316", "#10b981", "#1d4ed8"];
  const segments = values.map((v, i) => {
    const pct = total ? (v.value / total) * 100 : 0;
    const part = { ...v, pct, offset, color: colors[i % colors.length] };
    offset += pct;
    return part;
  });
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-44 w-44 shrink-0">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle
            cx="60"
            cy="60"
            r="44"
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="14"
          />
          {segments.map((s) => (
            <circle
              key={s.label}
              cx="60"
              cy="60"
              r="44"
              fill="none"
              stroke={s.color}
              strokeWidth="14"
              strokeDasharray={`${s.pct * 2.764} ${276.4 - s.pct * 2.764}`}
              strokeDashoffset={-s.offset * 2.764}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <strong className="text-3xl font-black text-slate-950">
            {total}
          </strong>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            total
          </span>
        </div>
      </div>
      <div className="w-full space-y-3">
        {segments.map((s) => (
          <div
            key={s.label}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span className="flex items-center gap-2 text-slate-600">
              <i
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: s.color }}
              />
              {s.label}
            </span>
            <strong className="text-slate-900">{s.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
function Dashboard({ dataState }) {
  const { data, refresh, loading, loadError } = dataState;
  const stats = [
    {
      title: "Ateliers",
      value: (data.ateliers || []).length,
      unit: "enregistrés",
      icon: Factory,
      accent: "bg-yellow-100 text-amber-900",
    },
    {
      title: "Opérateurs",
      value: (data.operateurs || []).length,
      unit: "enregistrés",
      icon: Users,
      accent: "bg-sky-100 text-sky-800",
    },
    {
      title: "Machines",
      value: (data.machines || []).length,
      unit: "enregistrées",
      icon: Cog,
      accent: "bg-orange-100 text-orange-800",
    },
    {
      title: "Commandes en attente",
      value: (data.commandes || []).filter((x) => x.statut === "EN_ATTENTE")
        .length,
      unit: "à traiter",
      icon: ClipboardList,
      accent: "bg-emerald-100 text-emerald-800",
    },
  ];
  const chartData = [
    { label: "Ateliers", value: (data.ateliers || []).length },
    { label: "Lignes", value: (data.lignes || []).length },
    { label: "Équipes", value: (data.equipes || []).length },
    { label: "Opérateurs", value: (data.operateurs || []).length },
    { label: "Machines", value: (data.machines || []).length },
  ];
  const production = [
    { label: "Lots de production", value: (data.lots || []).length },
    { label: "Interventions", value: (data.interventions || []).length },
    { label: "Incidents", value: (data.incidents || []).length },
    { label: "Commandes", value: (data.commandes || []).length },
  ];
  return (
    <div className="space-y-6">
      <Message message={loadError} />
      <div className="flex justify-end">
        <button
          onClick={refresh}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-800 shadow-sm hover:border-yellow-300"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />{" "}
          Actualiser les données
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s, i) => (
          <StatCard key={s.title} {...s} index={i} />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="Répartition des ressources">
          <p className="mb-5 text-sm text-slate-500">
            Nombre d'éléments enregistrés par catégorie.
          </p>
          <BarChart data={chartData} />
        </Section>
        <Section title="Activité enregistrée">
          <p className="mb-5 text-sm text-slate-500">
            Volumes cumulés disponibles dans la base.
          </p>
          <Donut values={production} />
        </Section>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
        <Section title="État des modules">
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries({
              Ateliers: "ateliers",
              Lignes: "lignes",
              Équipes: "equipes",
              Opérateurs: "operateurs",
              Machines: "machines",
              Interventions: "interventions",
              Pièces: "pieces",
              Produits: "produits",
              Lots: "lots",
              Incidents: "incidents",
              Commandes: "commandes",
            }).map(([label, key]) => (
              <div
                key={key}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-3"
              >
                <span className="text-sm font-semibold text-slate-600">
                  {label}
                </span>
                <strong className="rounded-lg bg-white px-3 py-1 text-sm font-black text-slate-900 shadow-sm">
                  {(data[key] || []).length}
                </strong>
              </div>
            ))}
          </div>
        </Section>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-sky-800 p-6 text-white shadow-xl">
          <div className="absolute -right-12 -top-10 h-48 w-48 rounded-full bg-yellow-300/20 blur-3xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full bg-yellow-300 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-slate-950">
              <Activity size={13} /> Pilotage industriel
            </span>
            <h3 className="mt-5 text-2xl font-black">
              Votre industrie, en un seul regard.
            </h3>
            <p className="mt-3 text-sm leading-7 text-sky-100">
              Suivez les ressources, la production, la maintenance et les
              commandes depuis votre espace d'administration.
            </p>
            <div className="mt-6 flex items-center gap-2 text-sm font-bold">
              <CheckCircle2 size={18} className="text-emerald-300" /> Données
              chargées depuis votre API
            </div>
            <p className="mt-5 border-t border-white/15 pt-4 text-xs leading-5 text-sky-200">
              Les graphiques montrent les volumes actuels. Pour afficher des
              courbes d'évolution dans le temps, il faudra disposer de
              statistiques historiques datées côté API.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
function Sidebar({ active, setActive, open, setOpen }) {
  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <div>
            <h1 className="text-xl font-black tracking-tight text-slate-950">
              GS<span className="text-yellow-400">.</span> INDUSTRIE
            </h1>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[2px] text-slate-400">
              Management System
            </p>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 pt-6">
          <p className="mb-3 px-3 text-[10px] font-black uppercase tracking-[2px] text-slate-400">
            Menu principal
          </p>
          <nav className="space-y-1">
            {menu.map((item) => {
              const Icon = item.icon,
                selected = active === item.label;
              return (
                <button
                  key={item.label}
                  onClick={() => {
                    setActive(item.label);
                    setOpen(false);
                  }}
                  className={`group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold transition-all ${selected ? "bg-slate-950 text-yellow-300 shadow-lg shadow-slate-950/15" : "text-slate-500 hover:bg-yellow-50 hover:text-slate-950"}`}
                >
                  <Icon size={18} />
                  {item.label}
                  {selected && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-yellow-300" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
        <div className="p-4">
          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4">
            <div className="mb-2 flex items-center gap-2">
              <Settings size={16} className="text-slate-900" />
              <span className="text-sm font-extrabold text-slate-900">
                Espace administrateur
              </span>
            </div>
            <p className="text-xs leading-5 text-slate-600">
              Utilisez les guides de chaque section pour comprendre les
              opérations à effectuer.
            </p>
          </div>
          <button
            onClick={() => {
              sessionStorage.removeItem("token");
              sessionStorage.removeItem("utilisateur");
              window.location.href = "/";
            }}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50"
          >
            <LogOut size={18} />
            Déconnexion
          </button>
        </div>
      </aside>
    </>
  );
}
function AdminPage() {
  const [active, setActive] = useState("Vue générale"),
    [open, setOpen] = useState(false);
  const utilisateur = useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem("utilisateur") || "{}");
    } catch {
      return {};
    }
  }, []);
  const dataState = useAdminData(),
    { loading, loadError } = dataState;
  let content;
  if (active === "Vue générale") content = <Dashboard dataState={dataState} />;
  else if (active === "Ateliers")
    content = <GestionAteliers dataState={dataState} />;
  else if (active === "Équipes")
    content = <GestionEquipes dataState={dataState} />;
  else if (active === "Opérateurs")
    content = <GestionOperateurs dataState={dataState} />;
  else if (active === "Interventions")
    content = <GestionInterventions dataState={dataState} />;
  else if (active === "Consommations")
    content = <GestionConsommations dataState={dataState} />;
  else if (active === "Lots de production")
    content = <GestionLots dataState={dataState} />;
  else if (active === "Incidents")
    content = <GestionIncidents dataState={dataState} />;
  else if (active === "Commandes")
    content = <GestionCommandes dataState={dataState} />;
  else if (CONFIG[active])
    content = <BasicModule title={active} dataState={dataState} />;
  else
    content = (
      <div className="rounded-2xl bg-white p-8 text-center text-slate-500">
        Module non configuré.
      </div>
    );
  return (
    <div className="min-h-screen bg-[#f7f9fc] text-slate-900">
      <Sidebar
        active={active}
        setActive={setActive}
        open={open}
        setOpen={setOpen}
      />
      <main className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              className="rounded-xl p-2 text-slate-800 hover:bg-yellow-50 lg:hidden"
            >
              <Menu size={22} />
            </button>
            <div>
              <p className="text-xs font-semibold text-slate-400">
                Administration <ChevronRight size={11} className="inline" />
              </p>
              <h2 className="font-black text-slate-950">{active}</h2>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-black text-slate-950">
                {utilisateur.nomUtilisateur || "Administrateur"}
              </p>
              <p className="text-xs font-semibold text-slate-400">
                Administrateur
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-yellow-300 font-black text-slate-950 shadow-md shadow-yellow-300/30">
              {(utilisateur.nomUtilisateur || "A").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.32 }}
          >
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-orange-600">
                  Bonjour, {utilisateur.nomUtilisateur || "Administrateur"} 👋
                </p>
                <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                  {active === "Vue générale" ? "Vue d'ensemble" : active}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  Un espace de gestion clair pour comprendre chaque opération et
                  piloter votre activité industrielle.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-600 shadow-sm">
                <span
                  className={`h-2 w-2 rounded-full ${loading ? "animate-pulse bg-orange-400" : "bg-emerald-500"}`}
                />
                {loading ? "Actualisation…" : "Données synchronisées"}
              </div>
            </div>
            {loadError && active !== "Vue générale" && (
              <div className="mb-5">
                <Message message={loadError} />
              </div>
            )}
            {content}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
export default AdminPage;
