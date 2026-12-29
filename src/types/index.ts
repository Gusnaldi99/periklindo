export type MemberCategory =
  | 'Roda 2'
  | 'Roda 4'
  | 'Komponen & Baterai'
  | 'Infrastruktur';

export interface MemberBrand {
  id: string;
  name: string;
  logoUrl: string;
  category: MemberCategory;
  websiteUrl?: string;
  /** Data lama / default server. Form admin C10 tidak lagi mengisi field ini. */
  isFeatured?: boolean;
  order: number;
  /** Mock tanpa field ini dianggap aktif / tampil di publik. */
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type NewsCategory =
  | 'Kegiatan PERIKLINDO'
  | 'Industri EV'
  | 'Kebijakan & Regulasi'
  | 'Kerja Sama'
  | 'Siaran Pers Resmi';

export interface NewsPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnailUrl: string;
  category: NewsCategory;
  publishedAt: string;
  author: string;
  isFeatured?: boolean;
  mediaType?: 'article' | 'video';
  externalUrl?: string;
  sourceName?: string;
  /** Mock tanpa field ini dianggap published. */
  isPublished?: boolean;
  updatedAt?: string;
}

export interface SocialMediaPost {
  id: string;
  platform: 'Instagram';
  caption: string;
  mediaUrl: string;
  externalUrl: string;
  postedAt: string;
  isActive: boolean;
}

export type OrgMemberLevel =
  | 'Dewan Pengawas'
  | 'Dewan Pembina'
  | 'Dewan Penasihat'
  | 'Pimpinan Inti'
  | 'Wakil Ketua Umum'
  | 'Kesekjenan & Bendahara'
  | 'Sekretariat'
  | 'Bidang Kepengurusan';

export type OrgMemberCategory =
  | 'pengawas'
  | 'pembina'
  | 'penasihat'
  | 'ketua-umum'
  | 'wakil-ketua-umum'
  | 'kesekjenan'
  | 'bendahara'
  | 'sekretariat'
  | 'ketua-bidang'
  | 'anggota-bidang';

export type OrgDivisionCode = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII' | 'VIII';

export interface OrgMember {
  id: string;
  fullName: string;
  position: string;
  level: OrgMemberLevel;
  category: OrgMemberCategory;
  divisionCode?: OrgDivisionCode;
  divisionName?: string;
  photoUrl?: string;
  order: number;
  description?: string;
}

export interface ContactChannel {
  label: string;
  number: string;
  waUrl: string;
  telUrl?: string;
}

export interface ContactInfo {
  address: {
    building: string;
    street: string;
    district: string;
    city: string;
    postalCode: string;
    full: string;
  };
  email: string;
  phone: {
    secretariat: ContactChannel;
  };
  officeHours: {
    days: string;
    hours: string;
    note: string;
  };
  socialMedia: {
    instagram: string;
  };
}

export type GalleryCategory =
  | 'PEVS (Pameran)'
  | 'PEVC (Konferensi)'
  | 'Audiensi Pemerintah'
  | 'Rapat Organisasi'
  | 'Kunjungan Industri'
  | 'Kerja Sama Nasional/Internasional'
  | 'Kegiatan Lainnya';

export interface GallerySubGroup {
  id: string;
  label: string;
  count: number;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  width: number;
  height: number;
  subGroup?: string;
}

export type GalleryStorage = 'local' | 'r2';

export interface GalleryAlbumSummary {
  id: string;
  slug: string;
  title: string;
  category: GalleryCategory;
  year: number;
  description: string;
  dateLabel?: string;
  location?: string;
  coverImageUrl: string;
  photoCount: number;
  storage: GalleryStorage;
  subGroups?: GallerySubGroup[];
}

export interface GalleryAlbum {
  id: string;
  slug: string;
  title: string;
  category: GalleryCategory;
  description: string;
  dateLabel?: string;
  location?: string;
  coverImageUrl: string;
  subGroups?: GallerySubGroup[];
  photos: GalleryPhoto[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
  sentAt: string;
  isRead: boolean;
}
