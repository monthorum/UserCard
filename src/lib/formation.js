// Spec 14: the kinds of training in profile.json, in the order they are shown (site and CV):
// certifications first, then diploma programmes, then courses.
export const CERT_TYPES = ['certificación', 'diplomado', 'curso'];

export const byCertType = (certifications) => [...certifications].sort((a, b) => CERT_TYPES.indexOf(a.type) - CERT_TYPES.indexOf(b.type));
