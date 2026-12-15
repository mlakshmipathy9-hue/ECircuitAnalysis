/**
 * Institutional, author profile, and contact configuration for the ECA educational website.
 * Author details are sourced directly from Dr. M. Lakshmipathy's verified VIDWAN CV.
 */

export interface AuthorQualification {
  degree: string;
  specialization?: string;
  institution: string;
  year: string;
}

export interface AuthorExperience {
  role: string;
  department?: string;
  institution: string;
  period: string;
}

export interface AuthorHonour {
  title: string;
  organization: string;
  year: string;
}

export interface AuthorPublication {
  title: string;
  year: string;
  venue?: string;
  authors?: string;
  details?: string;
  doi?: string;
}

export interface AuthorProject {
  title: string;
  period: string;
  status: string;
  amount: string;
}

export interface AuthorPatent {
  title: string;
  coInventor?: string;
  jurisdiction: string;
}

export interface AuthorMembership {
  acronym: string;
  fullName: string;
  grade: string;
  memberId?: string;
}

export interface AuthorCommittee {
  name: string;
  role: string;
}

export interface AuthorResearchProfile {
  label: string;
  value: string;
  url?: string;
}

export interface AuthorProfile {
  name: string;
  designation: string;
  department: string;
  institution: string;
  location: string;
  vidwanId: string;
  expertise: string;
  academicEmail: string;
  photoUrl: string;
  cvPdfUrl: string;
  qualifications: AuthorQualification[];
  experience: AuthorExperience[];
  honours: AuthorHonour[];
  researchProfiles: AuthorResearchProfile[];
  publications: AuthorPublication[];
  projects: AuthorProject[];
  patents: AuthorPatent[];
  memberships: AuthorMembership[];
  committees: AuthorCommittee[];
}

export interface SiteContactConfig {
  email: string;
  secondaryEmail: string;
  phone: string;
  officeHours: string;
  department: string;
  institution: string;
}

const env = import.meta.env as Record<string, string | undefined>;

export const AUTHOR_PROFILE: AuthorProfile = {
  name: 'Dr. M. Lakshmipathy',
  designation: 'Associate Professor',
  department: 'Department of Electronics and Communication Engineering',
  institution: 'Kuppam Engineering College',
  location: 'Kuppam, Chittoor',
  vidwanId: '529835',
  expertise: 'Telecommunications',
  academicEmail: 'lakshmipathiece@gmail.com',
  photoUrl: '/assets/aistudio/dr_m_lakshmipathy_photo.jpg',
  cvPdfUrl: '/assets/aistudio/Dr_M_Lakshmipathy_51d79978.pdf',
  qualifications: [
    {
      degree: 'Doctor of Philosophy (Ph.D.)',
      institution: 'Visvesvaraya Technological University, Belagavi, Karnataka',
      year: '2025',
    },
    {
      degree: 'Master of Technology (M.Tech)',
      specialization: 'Electronic Design and Technology',
      institution: 'National Institute of Technology Calicut (NIT Calicut), Kerala',
      year: '2011',
    },
    {
      degree: 'Bachelor of Technology (B.Tech)',
      specialization: 'Electronics and Communication Engineering (ECE)',
      institution:
        'Sree Vidhyaniketan Engineering College, Tirupati, Andhra Pradesh',
      year: '2007',
    },
  ],
  experience: [
    {
      role: 'Associate Professor',
      department: 'Department of Electronics and Communication Engineering',
      institution: 'Kuppam Engineering College, Chittoor',
      period: 'Aug 2018 – Present',
    },
    {
      role: 'Assistant Professor',
      department: 'Department of Electronics and Communication Engineering',
      institution: 'Kuppam Engineering College, Chittoor',
      period: 'Jun 2011 – Aug 2018',
    },
    {
      role: 'Assistant Professor',
      institution: 'Gokula Krishna College of Engineering',
      period: 'Jun 2007 – Jul 2009',
    },
  ],
  honours: [
    {
      title: 'Ratified as Assistant Professor in ECE',
      organization: 'JNTU Anantapur',
      year: '2012',
    },
    {
      title: 'GATE Qualified in ECE',
      organization: 'Indian Institute of Technology (IIT)',
      year: '2009',
    },
  ],
  researchProfiles: [
    {
      label: 'VIDWAN ID',
      value: '529835',
      url: 'https://vidwan.inflibnet.ac.in/profile/529835',
    },
    {
      label: 'ORCID',
      value: '0000-0002-1901-917X',
      url: 'https://orcid.org/0000-0002-1901-917X',
    },
    {
      label: 'Scopus ID',
      value: '58528607900',
      url: 'https://www.scopus.com/authid/detail.uri?authorId=58528607900',
    },
    {
      label: 'Google Scholar',
      value: 'kPCrtqsAAAAJ',
      url: 'https://scholar.google.com/citations?user=kPCrtqsAAAAJ',
    },
    {
      label: 'ResearcherID',
      value: 'OEM-7753-2025',
    },
    {
      label: 'LinkedIn',
      value: 'in/mlakshmipathy',
      url: 'https://www.linkedin.com/in/mlakshmipathy/',
    },
  ],
  publications: [
    {
      title: 'Intelligent Dust Forecasting System Using IoT and ML Techniques',
      year: '2026',
      authors: 'M. Lakshmipathy, Santhosh B. Panjagal, D. Rachana',
      details: 'pp. 1848–1853',
      doi: '10.1109/ictmim68190.2026.11507719',
    },
    {
      title:
        'Deep Feature Extraction-based Speech and Speaker Recognition System using Heuristic Adopted Transformer Bidirectional Long Short Term Memory with Attention Mechanism',
      year: '2026',
      venue: 'Journal of Information Systems Engineering and Management',
      authors:
        'B. S. Sukumar, Sendamarai P., Kavya S., Pavithra S. G., M. Lakshmipathy',
    },
    {
      title: 'Touch and Travel: The Educational Map Journey',
      year: '2026',
      authors: 'M. Lakshmipathy, S. B. Panjagal, B. S. Sukumar',
      details: 'pp. 293–296',
      doi: '10.1201/9781042001767-67',
    },
    {
      title:
        'IoT Based Three-Level Soil Moisture Monitoring in Precision Agriculture',
      year: '2026',
      authors: 'S. B. Panjagal, M. Lakshmipathy, Sumalatha',
      details: 'pp. 289–292',
      doi: '10.1201/9781042001767-66',
    },
    {
      title:
        'Health and Ecological Risk Assessment-Based Air Quality Prediction Framework Using Ensemble Learning Network with Optimal Weighted Prediction Score',
      year: '2025',
      venue: 'International Journal of Image and Graphics',
      authors:
        'M. Lakshmipathy, Santhosh B. Panjagal, M. J. Shanthi Prasad, G. N. Kodandaramaiah',
      details: 'Article 2750060',
      doi: '10.1142/s0219467827500604',
    },
    {
      title:
        'Advanced ambient air quality prediction through weighted feature selection and improved reptile search ensemble learning',
      year: '2024',
      venue: 'Knowledge and Information Systems',
      authors: 'M. Lakshmipathy, M. J. S. Prasad, G. N. Kodandaramaiah',
      details: 'Vol. 66, Issue 1, pp. 267–305',
      doi: '10.1007/s10115-023-01947-x',
    },
    {
      title:
        'Air quality prediction on IoT real-time sensor using supervised machine learning',
      year: '2024',
      venue: 'AIP Conference Proceedings',
      authors: 'K. Joseph, M. Lakshmipathy',
      details: 'Vol. 3028, 030009',
      doi: '10.1063/5.0216495',
    },
    {
      title:
        'An adaptive serial cascaded autoencoder and LSTM with multivariate regression for ambient air quality prediction with improved flow direction algorithm',
      year: '2023',
      venue:
        'Energy Sources, Part A: Recovery, Utilization, and Environmental Effects',
      authors:
        'M. Lakshmipathy, S. P. Mysore Jeevandharakumar, G. N. Kodandaramaiah',
      details: 'Vol. 45, Issue 4, pp. 10304–10329',
      doi: '10.1080/15567036.2023.2243273',
    },
    {
      title:
        'IoT Based Lightning Prediction System and Measurement of Different Weather Parameters',
      year: '2019',
      venue:
        'International Journal of Recent Technology and Engineering (IJRTE)',
      authors: 'N. Sarala, M. Lakshmipathy, S. Nandha Kishore',
    },
    {
      title: 'Real Time Sign Language Number Recognition System',
      year: '2017',
      authors:
        'K. Jyothishree, S. Nanda Kishore, M. Lakshmipathy, G. N. Kodandaramaiah',
    },
    {
      title: 'Portable Object Identification for Blind through Android',
      year: '2016',
    },
    {
      title:
        'Design of Soil Condition Management System in Precision Agriculture Using Autonomous Wireless Sensing Nodes',
      year: '2016',
    },
    {
      title: 'E-Bike System',
      year: '2015',
    },
    {
      title:
        'Design and Implementation of Home Automation System Using Raspberry Pi',
      year: '2014',
    },
    {
      title:
        'Patient Health Monitoring using Real-Time Bluetooth Communication Between an FPGA Based Embedded System and an Android Phone',
      year: '2014',
    },
    {
      title: 'Advanced Display System for Public Bus Transportation',
      year: '2013',
      authors: 'M. Lakshmipathy, Santosh B. Panjagal, S. Manjula Kumar',
      details: 'Vol. 6, Issue 1, pp. 302–310',
      doi: '10.24297/ijct.v6i1.4453',
    },
    {
      title:
        'Mobile Data Acquisition for Air Pollution Monitoring Using Embedded System',
      year: '2013',
      authors:
        'S. Manjula, P. Ajay Kumar Reddy, M. Lakshmipathy, K. Bhaskar Reddy',
    },
    {
      title:
        'Design of SCADA systems for Medical & Industrial Applications using Arduino ATMEGA8 & MATLAB',
      year: '2013',
    },
    {
      title:
        'Design and Implementation of Advanced Security System Based on One-Time Password for Highly Secure Zones',
      year: '2013',
    },
  ],
  projects: [
    {
      title: 'Automated Solar Dryer',
      period: '2022 – 2023',
      status: 'Completed',
      amount: '₹2,50,000',
    },
    {
      title: 'Poultry Racking',
      period: '2021 – 2022',
      status: 'Completed',
      amount: '₹2,50,000',
    },
    {
      title: 'Automatic Siren',
      period: '2019 – 2021',
      status: 'Completed',
      amount: '₹2,50,000',
    },
    {
      title: 'Entrepreneurship Development Program',
      period: '2018 – 2019',
      status: 'Completed',
      amount: '₹2,50,000',
    },
    {
      title: 'Entrepreneurship Awareness Camp',
      period: '2018 – 2019',
      status: 'Completed',
      amount: '₹1,00,000',
    },
    {
      title:
        'Automated Temperature Monitoring and Controlling System for Poultry Farm',
      period: '2018 – 2019',
      status: 'Completed',
      amount: '₹2,50,000',
    },
    {
      title: 'Smart Bin',
      period: '2017 – 2018',
      status: 'Completed',
      amount: '₹2,50,000',
    },
  ],
  patents: [
    {
      title:
        'Compact and Effective Infant Monitoring System Using Embedded Boards',
      coInventor: 'G. N. Kodandaramaiah',
      jurisdiction: 'Patent · India',
    },
  ],
  memberships: [
    {
      acronym: 'IEEE',
      fullName: 'Institute of Electrical and Electronics Engineers',
      grade: 'Member',
      memberId: '92728499',
    },
    {
      acronym: 'ISTE',
      fullName: 'Indian Society for Technical Education',
      grade: 'Life Time Member',
      memberId: 'LM 90505',
    },
    {
      acronym: 'IAENG',
      fullName: 'International Association of Engineers',
      grade: 'Professional Member',
      memberId: '210831',
    },
    {
      acronym: 'ISOC',
      fullName: 'Internet Society',
      grade: 'Global Member',
      memberId: '2342690',
    },
    {
      acronym: 'ISRD',
      fullName: 'Institute of Social Research and Development',
      grade: 'Life Time Member',
      memberId: 'M4150903077',
    },
  ],
  committees: [
    { name: 'Research and Development Cell', role: 'Member' },
    { name: 'Research Project Monitoring Committee', role: 'Project Coordinator' },
    { name: 'Laboratory Infrastructure Committee', role: 'Lab Incharge' },
    { name: 'Entrepreneurship Development Cell', role: 'Member' },
    { name: 'Technical Fest / Project Expo Committee', role: 'Coordinator' },
    {
      name: 'Community Outreach / Extension Activities Committee',
      role: 'Member',
    },
  ],
};

export const SITE_CONTACT_CONFIG: SiteContactConfig = {
  email: (env.VITE_CONTACT_EMAIL ?? 'mlakshmipathy9@gmail.com').trim(),
  secondaryEmail: AUTHOR_PROFILE.academicEmail,
  phone: (env.VITE_CONTACT_PHONE ?? '9666413937').trim(),
  officeHours: (env.VITE_CONTACT_OFFICE_HOURS ?? '').trim(),
  department: AUTHOR_PROFILE.department,
  institution: `${AUTHOR_PROFILE.institution}, ${AUTHOR_PROFILE.location}`,
};
