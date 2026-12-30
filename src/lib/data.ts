// One made-up class in the layout of the institute's results sheet. Nobody in it is real: the names,
// roll numbers and marks were all invented for this prototype. To use another class, change this file only.

/** Roll number, name, project (25), quiz (15), mid term (25), class participation (10, added live in the demo). */
type Row = [roll: string, name: string, project: number, quiz: number | 'AB', mid: number, cp: number];

export const COURSE = {
  institute: 'INDIAN INSTITUTE OF MANAGEMENT LUCKNOW', template: 'Faculty Results Template', batches: 'PGP42,PhD27,ABM23', year: '2026-27', term: 'Term I',
  name: 'Marketing Management I', sheetName: 'MARKETING MANAGEMENT-I', section: 'E', professor: 'Prof. Leela Raghavan', file: 'MM-I Section E.xlsx',
};

const ROWS: Row[] = [
  ["ABM/23/901", "Devansh Tiwari", 20, 13.125, 10.5, 7.5],
  ["ABM/23/902", "Esha Menon", 22, 9.75, 16.5, 8],
  ["ABM/23/903", "Neha Wagle", 23, 9, 15, 7],
  ["ABM/23/904", "Reyansh Ranganathan", 19, 11.625, 11.5, 8],
  ["ABM/23/905", "Siddhi Saxena", 21, 11.625, 14, 6.5],
  ["ABM/23/906", "Swara Khurana", 20, 9.75, 10.5, 7],
  ["PGP/41/901R", "Aarush Sinha", 20, 13.5, 13, 8],
  ["PGP/42/901", "Aadhya Ahluwalia", 20, 12.75, 16, 9],
  ["PGP/42/902", "Abhinav Swamy", 19, 9, 5, 7],
  ["PGP/42/903", "Advait Bhatia", 20, 12.75, 18.5, 7.5],
  ["PGP/42/904", "Ahana Shenoy", 21, 12.75, 13.5, 6],
  ["PGP/42/905", "Akanksha Khurana", 21, 11.25, 15.5, 7.5],
  ["PGP/42/906", "Amrita Vaidya", 20, 10.125, 11.5, 7.5],
  ["PGP/42/907", "Anirudh Swamy", 22, 9.375, 14, 6.5],
  ["PGP/42/908", "Anvi Chawla", 21, 13.5, 12, 8],
  ["PGP/42/909", "Arjun Joshi", 19, 11.625, 17, 8.5],
  ["PGP/42/910", "Arpan D'Souza", 22, 11.25, 13, 9],
  ["PGP/42/911", "Avni Deshpande", 19, 12, 12, 8],
  ["PGP/42/912", "Charu Gokhale", 21, 14.625, 17, 7],
  ["PGP/42/913", "Daksh Ranganathan", 22, 12.375, 15, 7],
  ["PGP/42/914", "Dhruv Khurana", 22, 13.125, 17, 9],
  ["PGP/42/915", "Diya Sinha", 21, 11.25, 13.5, 10],
  ["PGP/42/916", "Gauri Zaveri", 20, 10.875, 8, 7],
  ["PGP/42/917", "Girish Mhatre", 21, 'AB', 14.5, 7],
  ["PGP/42/918", "Harini Thakkar", 20, 13.5, 15.5, 6.5],
  ["PGP/42/919", "Ishaan Bajaj", 21, 10.875, 13.5, 7],
  ["PGP/42/920", "Janhvi Pai", 21, 12.375, 15.5, 8],
  ["PGP/42/921", "Kabir Thakkar", 22, 13.125, 14, 6],
  ["PGP/42/922", "Karthik Gokhale", 21, 13.125, 11.5, 7],
  ["PGP/42/923", "Kavya Pai", 23, 11.625, 18, 6.5],
  ["PGP/42/924", "Kiara Acharya", 22, 12.75, 13.5, 9],
  ["PGP/42/925", "Kunal Vaidya", 20, 10.5, 15.5, 7],
  ["PGP/42/926", "Lavanya Zaveri", 22, 9.375, 12, 9.5],
  ["PGP/42/927", "Madhav Shenoy", 22, 11.25, 13.5, 7],
  ["PGP/42/928", "Mahima Lobo", 21, 14.25, 14.5, 7],
  ["PGP/42/929", "Mihir Ahluwalia", 19, 11.625, 13, 9.5],
  ["PGP/42/930", "Mira Acharya", 19, 9.75, 10, 7.5],
  ["PGP/42/931", "Naina Acharya", 21, 13.875, 14, 6],
  ["PGP/42/932", "Nakul Naidu", 21, 8.625, 9, 6.5],
  ["PGP/42/933", "Nikhil Tiwari", 20, 12, 12.5, 7],
  ["PGP/42/934", "Ojas Nambiar", 22, 7.5, 16, 7],
  ["PGP/42/935", "Omkar Thakkar", 22, 10.875, 15, 7.5],
  ["PGP/42/936", "Parth Kulkarni", 20, 13.5, 13, 6.5],
  ["PGP/42/937", "Pranav D'Souza", 22, 10.5, 11, 9],
  ["PGP/42/938", "Prisha Joshi", 19, 14.625, 15, 6.5],
  ["PGP/42/939", "Raghav Grover", 22, 7.875, 9.5, 7],
  ["PGP/42/940", "Ridhima Iyengar", 22, 12.75, 11.5, 6],
  ["PGP/42/941", "Rohan Zaveri", 23, 13.125, 13.5, 6],
  ["PGP/42/942", "Rudra Varghese", 22, 10.875, 14, 9.5],
  ["PGP/42/943", "Sahil Talwar", 20, 11.625, 11.5, 7.5],
  ["PGP/42/944", "Samaira Prabhu", 20, 13.5, 12.5, 10],
  ["PGP/42/945", "Sanjana Kulkarni", 23, 9.375, 13, 8],
  ["PGP/42/946", "Shaurya D'Souza", 21, 13.5, 16.5, 7],
  ["PGP/42/947", "Shivani Bhatia", 21, 13.875, 13.5, 9],
  ["PGP/42/948", "Tanvi Gokhale", 20, 12.375, 12, 6],
  ["PGP/42/949", "Tara Iyengar", 23, 10.875, 18.5, 6],
  ["PGP/42/950", "Tejas Varghese", 20, 9.75, 15, 8],
  ["PGP/42/951", "Urvashi Shenoy", 23, 12.375, 11.5, 7],
  ["PGP/42/952", "Vihaan Seth", 20, 12, 11, 8],
  ["PGP/42/953", "Vivek Joshi", 20, 12.75, 11, 7.5],
  ["PGP/42/954", "Yamini Seth", 19, 11.625, 15.5, 6],
  ["PGP/42/955", "Yash Dave", 20, 9, 15, 6.5],
  ["PGP/42/956", "Zoya Deshpande", 19, 10.5, 13, 7.5],
  ["PhD-27901", "Pallavi Menon", 21, 14.25, 20.5, 9],
  ["PhD-27908", "Pooja Ranganathan", 20, 10.125, 11, 10],
  ["PhD-27915", "Ritika Hegde", 20, 11.625, 17.5, 6],
  ["PhD-27922", "Trisha Varghese", 20, 10.125, 11.5, 9.5],
];



export interface Student { id: number; roll: string; name: string; project: number; quiz: number | 'AB'; mid: number; cp: number }

export const STUDENTS: Student[] = ROWS.map(([roll, name, project, quiz, mid, cp], id) => ({ id, roll, name, project, quiz, mid, cp }));

/** Whose mail the visitor receives. */

export const FEATURED = STUDENTS.find(s => s.name === 'Kabir Thakkar')!;

/** The address the platform works out from a roll number: PGP/42/921 is pgp42921, and a repeater's R is dropped. */

export const addressOf = (roll: string) => `${roll.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/r$/, '')}@iiml.ac.in`;
