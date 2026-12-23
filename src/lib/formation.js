// Spec 14 and 18: the kinds of training in profile.json, in the order they are shown (site and CV):
// degrees first, then certifications, diploma programmes and courses.
export const CERT_TYPES = ['título', 'certificación', 'diplomado', 'curso'];

export const byCertType = (certifications) => [...certifications].sort((a, b) => CERT_TYPES.indexOf(a.type) - CERT_TYPES.indexOf(b.type));
