import { api } from "./api";

const openBlob = async (id, inline) => {
  const res = await api(`/documents/${id}/download`, { params: { inline } , raw: true });
  return { blob: await res.blob() };
};

export const documentsApi = {
  list: (params) => api("/documents", { params }),
  upload: ({ file, caseId, clientId, docType }) => {
    const form = new FormData();
    form.append("file", file);
    if (caseId) form.append("case_id", caseId);
    if (clientId) form.append("client_id", clientId);
    form.append("doc_type", docType || "Other");
    return api("/documents", { method: "POST", form });
  },
  remove: (id) => api(`/documents/${id}`, { method: "DELETE" }),
  async download(doc) {
    const { blob } = await openBlob(doc.id, false);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = doc.filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
  async view(doc) {
    const { blob } = await openBlob(doc.id, true);
    window.open(URL.createObjectURL(blob), "_blank", "noopener");
  },
};
