import { portfolioSections } from "./portfolioContent";

export type Project = typeof portfolioSections[number]["projects"][number];
export const themes = portfolioSections.find(group => group.title === "Custom Dialer Themes")!.projects;
export const projects = portfolioSections.flatMap(group => group.projects);

export function filterProjects(category: string) {
  return category ? portfolioSections.find(group => group.title === category)?.projects ?? [] : projects;
}

export function comparisonOptions(current: Project) {
  return themes.filter(project => project.url !== current.url);
}
