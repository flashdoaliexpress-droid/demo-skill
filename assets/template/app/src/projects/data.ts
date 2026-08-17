import { conteudo } from "../conteudo";

export type ProjectCategory = "residencial" | "interiores" | "comercial";
export type ProjectCategoryFilter = "todos" | ProjectCategory;

export type Project = {
  slug: string;
  title: string;
  subtitle?: string;
  location: string;
  city: string;
  year: string;
  category: ProjectCategory;
  client?: string;
  area?: string;
  status?: string;
  description: string[];
  cover: string;
  gallery: string[];
};

export const PROJECTS: Project[] = (conteudo.projetos.itens ?? []).map((p) => ({
  slug: p.slug,
  title: p.titulo,
  subtitle: p.subtitulo,
  location: p.local,
  city: p.cidade,
  year: p.ano,
  category: p.categoria,
  client: p.cliente,
  area: p.area,
  status: p.status,
  description: p.descricao,
  cover: p.capa,
  gallery: p.galeria,
}));

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  residencial: "RESIDENCIAL",
  interiores: "DESIGN DE INTERIORES",
  comercial: "COMERCIAL",
};

const FILTER_LABELS: Record<ProjectCategory, string> = {
  residencial: "RESIDENCIAIS",
  interiores: "DESIGN DE INTERIORES",
  comercial: "COMERCIAIS",
};

const CATEGORY_ORDER: ProjectCategory[] = ["residencial", "interiores", "comercial"];

export const CATEGORIES: { value: ProjectCategoryFilter; label: string }[] = [
  { value: "todos", label: "TODOS" },
  ...CATEGORY_ORDER.filter((category) =>
    PROJECTS.some((project) => project.category === category)
  ).map((category) => ({ value: category, label: FILTER_LABELS[category] })),
];

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function getProjectNeighbors(slug: string): { prev: Project; next: Project } {
  const index = PROJECTS.findIndex((project) => project.slug === slug);
  const length = PROJECTS.length;
  return {
    prev: PROJECTS[(index - 1 + length) % length],
    next: PROJECTS[(index + 1) % length],
  };
}

export function filterProjects(filter: ProjectCategoryFilter): Project[] {
  return filter === "todos"
    ? PROJECTS
    : PROJECTS.filter((project) => project.category === filter);
}
