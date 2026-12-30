/* EDGE PRODUCTIONS SETTINGS
   This is the only file you need to edit. Save it, then re-upload.
   Put photos and videos in a folder called "media" next to this file. */
window.SITE = {
  // Digits only, with country code, no + or spaces. Example format: 2609XXXXXXXX
  whatsapp: "260773751804",
  phone: "",            // as you want it displayed
  email: "",
  instagram: "https://www.instagram.com/edgeproductionszm/",  // full https:// links
  facebook: "",
  tiktok: "",
  youtube: "",

  // Optional: a form service address (for example from Formspree) so enquiries
  // also arrive by email. Leave empty to send enquiries through WhatsApp.
  formEndpoint: "",

  logo: "",             // e.g. "media/logo.png" (a dark or orange logo works best)

  prices: {
    p1: 3000, p2: 6000, p3: 5000, p4: 8000, p5: 1300, p6: 2600,
    d24: 600, dinstant: 800, dronevideo: 1500, dronephoto: 1000
  },

  hero: { photo: "media/header.jpg", video: "" },   // video: short, muted, under 5 MB

  // Single photos used across the site
  photos: {
    photography: "", videography: "", combined: "", civic: "", drone: "", about: ""
  },

  // Galleries. Example: bridal: ["media/bridal-1.jpg", "media/bridal-2.jpg"]
  gallery: {
    wedding: [], bridal: [], groom: [], ceremony: [], reception: [],
    couple: [], civic: [], drone: [], instagram: []
  },

  // Videos. Example: {title: "A wedding in Lusaka", src: "media/film.mp4", poster: "media/film.jpg"}
  videos: { wedding: [], drone: [] }
};
