import { api } from "../../services/api";

export async function download(report) {
  const url = URL.createObjectURL(await api.get(`/records/lab-reports/${report.id}/download/`, { auth: true, blob: true }));
  const link = Object.assign(document.createElement("a"), { href: url, download: report.title });
  link.click();
  URL.revokeObjectURL(url);
}
