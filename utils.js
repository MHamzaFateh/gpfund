// monthsBetween, excelDateToDate, myvalues,dotdt,datetounixdays 

// import { NotListedLocation } from "@mui/icons-material";


export function autorectdt(value) {
  if (value == null) return null;

  // 1️⃣ If already a Date object
  if (value instanceof Date && !isNaN(value)) {
    return value;
  }

  // 2️⃣ If number → detect seconds vs milliseconds
  if (typeof value === "number" && Number.isFinite(value)) {
    return new Date(value < 1e12 ? value * 1000 : value);
  }

  // 3️⃣ If numeric string → treat as timestamp
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    const num = Number(value);
    return new Date(num < 1e12 ? num * 1000 : num);
  }

  // 4️⃣ Must be string from here
  if (typeof value !== "string") return null;

  const input = value.trim();
  if (!input) return null;

  let day, month, year;

  // yyyy-mm-dd
  let match = input.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) {
    year = +match[1];
    month = +match[2];
    day = +match[3];
  }
  else {
    // dd.mm.yyyy OR dd-mm-yyyy OR dd/mm/yyyy
    match = input.match(/^(\d{2})[.\-/](\d{2})[.\-/](\d{4})$/);
    if (match) {
      day = +match[1];
      month = +match[2];
      year = +match[3];
    }
    else {
      // 5️⃣ Try native JS parsing (ISO, etc.)
      const auto = new Date(input);
      return isNaN(auto) ? null : auto;
    }
  }

  // Validate basic ranges
  if (
    month < 1 || month > 12 ||
    day < 1 || day > 31
  ) return null;

  const date = new Date(year, month - 1, day);

  // Strict validation (no 31 Feb)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}


export function monthsBetween(d1, d2) {
    return (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth()) + 1;
}
 // ' 1. Define the hardcoded array
export function dotdt(dateInput) {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (isNaN(date)) return "";
  return (    
    String(date.getDate()).padStart(2, "0") + "." +
    String(date.getMonth() + 1).padStart(2, "0") + "." +
    date.getFullYear()  
  );
} 
export function excelDateToDate(n) {
    const base = new Date(1899, 11, 30);
    base.setDate(base.getDate() + Number(n));
    return base;
}

// MyValues logic (all pensions calculations)
export function mymonths(startDate, endDate){
  // JavaScript function to replace your VBA mymonths
// function myMonths(startDate, endDate) {
  // Convert input to Date objects (if they aren't already)
  const start = new Date(startDate);
  const end = new Date(endDate);

  // Check if startDate > endDate
  if (start > end) {
    return "Error: Start date is after End date";
  }

  const months = [];
  let currentDate = new Date(start);

  while (currentDate <= end) {
    // Format date as dd.mm.yyyy
    const day = String(currentDate.getDate()).padStart(2, "0");
    const month = String(currentDate.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const year = currentDate.getFullYear();
    months.push(`${day}.${month}.${year}`);

    // Add 1 month
    currentDate.setMonth(currentDate.getMonth() + 1);
  }

  return months;
}

export function stdt(dtInput) {
  let date;

  // 1️⃣ Handle different input types
  if (dtInput instanceof Date) {
    date = new Date(dtInput); // clone the Date object
  } else if (typeof dtInput === "string") {
    const parts = dtInput.split(/[.\-/]/).map(Number);
    const [day, month, year] = parts;
    if (!day || !month || !year) return null; // invalid string
    date = new Date(year, month - 1, day);
  } else {
    return null; // invalid input
  }

  // 2️⃣ Determine start date of financial year
  const cmonth = date.getMonth() + 1; // 1-12
  const cyear = date.getFullYear();
  const fyYear = cmonth < 7 ? cyear - 1 : cyear;

  // 3️⃣ Format as dd.mm.yyyy
  const dtf = `01.07.${fyYear}`;

  return dtf;
}

export function maxdates(dtarray) {

  const dateFormat = /^\d{2}\.\d{2}\.\d{4}$/;

  let maxTime = -Infinity;

  for (const d of dtarray || []) {

    if (typeof d !== "string" || !dateFormat.test(d)) continue;

    const [day, month, year] = d.split(".");
    const time = new Date(year, month - 1, day).getTime();

    if (time > maxTime) {
      maxTime = time;
    }
  }

  if (maxTime === -Infinity) return null;

  const mxdt = new Date(maxTime);

  const day = String(mxdt.getDate()).padStart(2, "0");
  const month = String(mxdt.getMonth() + 1).padStart(2, "0");
  const year = mxdt.getFullYear();

  return `${day}.${month}.${year}`;
}

export function formatDateInput(value) {

  // remove everything except digits
  const digits = value.replace(/\D/g, "");

  let formatted = digits;

  if (digits.length > 2)
    formatted = digits.slice(0,2) + "." + digits.slice(2);

  if (digits.length > 4)
    formatted = digits.slice(0,2) + "." + digits.slice(2,4) + "." + digits.slice(4,8);

  return formatted;
}
// console.log(formatDateInput("1990-09-30"))
export function minusonemonth(dateInput) {
  let date;

  // 1️⃣ Handle different input types
  if (dateInput instanceof Date) {
    date = new Date(dateInput); // clone the Date
  } else if (typeof dateInput === "string") {
    // Split string with ., -, / separators
    const [day, month, year] = dateInput.split(/[.\-/]/).map(Number);
    date = new Date(year, month - 1, day);
  } else {
    return null; // invalid input
  }

  // 2️⃣ Subtract 1 month
  date.setMonth(date.getMonth() - 1);

  // 3️⃣ Format as dd.mm.yyyy
  const newDay = String(date.getDate()).padStart(2, "0");
  const newMonth = String(date.getMonth() + 1).padStart(2, "0"); // 0-indexed
  const newYear = date.getFullYear();

  return `${newDay}.${newMonth}.${newYear}`;
}

export function newmnths(startInput, endInput) {
  // 1️⃣ Helper to parse input into Date
  const parseDate = (d) => {
    if (d instanceof Date) return new Date(d); // clone Date
    if (typeof d === "string") {
      const parts = d.split(/[.\-/]/).map(Number);
      const [day, month, year] = parts;
      if (!day || !month || !year) return null; // invalid string
      return new Date(year, month - 1, day);
    }
    return null; // invalid input
  };

  const start = parseDate(startInput);
  const end = parseDate(endInput);

  if (!start || !end) return []; // return empty array if invalid
  if (start > end) return [];

  const months = [];
  let currentDate = new Date(start);

  while (currentDate <= end) {
    const day = String(currentDate.getDate()).padStart(2, "0");
    const month = String(currentDate.getMonth() + 1).padStart(2, "0");
    const year = currentDate.getFullYear();
    months.push(`${day}.${month}.${year}`);

    currentDate.setMonth(currentDate.getMonth() + 1);
  }

  return months;
}
export function joinYear(fyearInput) {
  let date;

  // 1️⃣ Handle different input types
  if (fyearInput instanceof Date) {
    date = new Date(fyearInput); // clone the Date
  } else if (typeof fyearInput === "string") {
    const [day, month, year] = fyearInput.split(/[.\-/]/).map(Number);
    if (!day || !month || !year) return null; // invalid string
    date = new Date(year, month - 1, day);
  } else {
    return null; // invalid input
  }

  // 2️⃣ Extract month and year
  const cyear = date.getFullYear();
  const cmonth = date.getMonth() + 1; // 1-12

  // 3️⃣ Determine financial year
  let myyr;
  if (cmonth < 7) {
    myyr = `${cyear - 1}-${cyear}`;
  } else {
    myyr = `${cyear}-${cyear + 1}`;
  }

  return myyr;
}

export function myrectfmt(fyearStr) {
  // Parse dd.mm.yyyy format
  const [day, month, year] = fyearStr.split(".").map(Number);

  const fyear = new Date(year, month - 1, day); // JS months are 0-indexed
    return fyear; // JS months are 0-indexed
  }

export function indexnumber(val){
    const arr = [1, 31593, 31958, 33451, 34758, 37225, 38595, 39660, 40755, 42216, 42582, 42947, 44834,46203, 60725];
    const cnum = Math.max(...arr.filter(num => num <= val));
    const result = arr.indexOf(cnum);
    return result; 
}  
export function idxnum(val,arr){
    
    const cnum = Math.max(...arr.filter(num => num <= val));
    const result = arr.indexOf(cnum);
    return result; 
}  

export function datetounixdays(dateInput) {
  const d = new Date(dateInput);
  const msUTC = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); // force UTC
  return Math.floor(msUTC / (1000 * 60 * 60 * 24));
}
export function myrectdt(str) {
    const rectdt = (str) => {
      if (!str) return new Date(); // default today
      const [d, m, y] = str.split(/[-.]/); // handle 20.02.2026 or 20-02-2026
      const date = new Date(`${y}-${m}-${d}`);
      return isNaN(date) ? new Date() : date; // fallback if invalid
    };
    return rectdt(str);
  
}
export function dateStrToExcelSerialrev(dateStr) {
  if (typeof dateStr !== "string") return NaN;

  const parts = dateStr.trim().split(".");
  if (parts.length !== 3) return NaN;

  const [day, month, year] = parts.map(Number);

  const date = Date.UTC(year, month - 1, day);

  if (!Number.isFinite(date)) return NaN;

  const days = Math.floor(date / 86400000);

  return days + 25569;
}
// 1️⃣ Function to get index by exact date

// Returns the index if date is found.

// Returns -1 if not found.

export function getDateIndex(datesArray, targetDate) {
  const index = datesArray.indexOf(targetDate);
  return index !== -1 ? index : -1;
}
export function getValueByIndex(valuesArray, index) {
  if (index === -1) return 0;
  return valuesArray[index];
}

export function getvalue(targetDate,datesArray, valuesArray) {
  // Step 1: find index of the date
  const index = datesArray.indexOf(targetDate);

  // Step 2: if index not found, return 0
  if (index === -1) return 0;

  // Step 3: otherwise, return value at that index
  return valuesArray[index];
}

export function  irate(fyearStr) {
  // Parse dd.mm.yyyy format
        
        const dt =["1947-1948", "1948-1949", "1949-1950", "1950-1951", "1951-1952", "1952-1953", "1953-1954", "1954-1955", "1955-1956", "1956-1957", 
        "1957-1958", "1958-1959", "1959-1960", "1960-1961", "1961-1962", "1962-1963", "1963-1964", "1964-1965", "1965-1966", "1966-1967",
                  "1967-1968", "1968-1969", "1969-1970", "1970-1971", "1971-1972", "1972-1973", "1973-1974", "1974-1975", "1975-1976", "1976-1977",
                  "1977-1978", "1978-1979", "1979-1980", "1980-1981", "1981-1982", "1982-1983", "1983-1984", "1984-1985", "1985-1986", "1986-1987",
                  "1987-1988", "1988-1989", "1989-1990", "1990-1991", "1991-1992", "1992-1993", "1993-1994", "1994-1995", "1995-1996", "1996-1997",
                  "1997-1998", "1998-1999", "1999-2000", "2000-2001", "2001-2002", "2002-2003", "2003-2004", "2004-2005", "2005-2006", "2006-2007",
                  "2007-2008", "2008-2009", "2009-2010", "2010-2011", "2011-2012", "2012-2013", "2013-2014", "2014-2015", "2015-2016", "2016-2017",
                  "2017-2018", "2018-2019", "2019-2020", "2020-2021", "2021-2022", "2022-2023", "2023-2024", "2024-2025", "2025-2026", "2026-2027",
                  "2027-2028", "2028-2029", "2029-2030", "2030-2031", "2031-2032", "2032-2033", "2033-2034", "2034-2035", "2035-2036", "2036-2037",
                  "2037-2038", "2038-2039", "2039-2040", "2040-2041", "2041-2042", "2042-2043", "2043-2044", "2044-2045", "2045-2046", "2046-2047",
                  "2047-2048", "2048-2049", "2049-2050", "2050-2051", "2051-2052"]

        const rt = [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3.5, 3.5, 4, 4, 4, 
                    4, 4, 5, 4.25, 6, 6.25, 6.25, 6.25, 6.25, 6.5, 
                    7.25, 8.25, 10.25, 10.5, 10.75, 11.75, 12, 12.5, 13, 
                    13, 13.2, 14, 14.6, 14.72, 19.05, 18.2, 19.29, 20.7, 
                    20.709, 20.709, 20.709, 20.202, 20.072, 20.137, 21.788, 22.763,
                    22.555, 20.94, 15, 15, 14.5, 13.5, 12, 10.5, 11, 12.5, 
                    15, 14, 14.2, 13.7, 12, 13.5, 11.75, 11.1, 11.3, 
                    11.7, 14.35, 12, 7.9, 12.4, 14.22, 13.9722, 12.46, 12.05, 
                    12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 
                    12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5,
                    12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5,
                    12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5,
                    12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5,
                    12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5,
                    12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5,
                    12.5, 12.5, 12.5, 12.5, 12.5]

        const [day, month, year] = fyearStr.split(".").map(Number);
        const fyear = new Date(year, month - 1, day); // JS months are 0-indexed
        const cyear = fyear.getFullYear();
        const cmonth = fyear.getMonth() + 1; // convert 0-indexed to 1-indexed
        let myyr;
        if (cmonth < 7) {
          myyr = `${cyear - 1}-${cyear}`;
        } else {
          myyr = `${cyear}-${cyear + 1}`;
  }    const fc = dt.indexOf(myyr);
        const roi = rt[fc] / 100;
        const irate = roi;

        return roi;
}
export function getdvalue (value, defaults) {
    if (value === "" || value == null || value == 'NaN') return defaults;
    return (value);
  };  


export function getfulldt (dtstr){
  // entriesCol2.map((v, i) => {
  const isFullDate = (dtstr) => /^\d{2}[.\-/]\d{2}[.\-/]\d{4}$/.test(dtstr);
  if (!isFullDate(dtstr)) return null;

  const parts = dtstr.split(/[.\-/]/);
  const [day, month, year] = parts;

  return `${day}.${month}.${year}`;

}
export function correctdate(str) {
  if (!str) return null;

  const [d, m, y] = str.split(/[.\-/]/).map(Number);

  // 🔥 1980 se data start ho raha hai
  const fullYear = y < 80 ? 2000 + y : 1900 + y;

  return new Date(fullYear, m - 1, d);
}
function myparsedate(str) {
  if (!str) return null;

  const parts = str.split(".");
  if (parts.length !== 3) return null;

  let [d, m, y] = parts.map(Number);

  // Normalize year
  if (y < 100) {
    // Rule: data starts from 1980
    y = y < 80 ? 2000 + y : 1900 + y;
  }

  // Normalize day/month to valid range
  d = Math.min(Math.max(d, 1), 31);
  m = Math.min(Math.max(m, 1), 12);

  return new Date(y, m - 1, d);
}
export function getpsg(dateStr, dateArray, valueArray) {
  if (!dateStr) return 0;

  const currentDate = myparsedate(dateStr);
  if (!currentDate) return 0;

  let result = 0;

  for (let i = 0; i < dateArray.length; i++) {
    if (!dateArray[i]) continue;

    const compareDate = myparsedate(dateArray[i]);
    if (!compareDate) continue;

    if (compareDate <= currentDate) {
      result = Number(valueArray[i]) || 0;
    }
  }

  return result;
}

// console.log(correctdate("1.3.06"))
// console.log(correctdate("1.3.90"))
//str.split(/[.\-/]/).map(Number);
export function getEffectiveValue(dateStr, dateArray, valueArray) {
  if (!dateStr) return "";

  const [d, m, y] = dateStr.split(".").map(Number);
  //const parts = dateStr.split(/[.\-/]/);
  // const [day, month, year] = parts;
  // const [d, m, y] = dateStr.split(/[.\-/]/).map(Number);

  const currentDate = new Date(y, m - 1, d);

  let result = "";

  for (let i = 0; i < dateArray.length; i++) {
    if (!dateArray[i]) continue;

    const [dd, mm, yy] = dateArray[i].split(".").map(Number);
    // const [dd, mm, yy] = dateArray[i].split(/[.\-/]/).map(Number);

    const compareDate = new Date(yy, mm - 1, dd);

    if (compareDate <= currentDate) {
      result = valueArray[i];
    }
  }

  return Number(result) || 0;
}

// const dtlst =[
//     "01.07.1990",	"01.04.1991",	"01.03.2005",	"01.03.2005",	"01.12.2005",	"01.10.2006",	"01.04.2010",	"01.11.2018",	"01.08.2020",
// "01.08.2020","01.08.2022","01.08.2026"
//   ];
  // const psglst =[
  //   0,11,16,
  //   0,16,17,18,0,0,0,0
  // ];
export function getDtlstIndex (targetSerial, mydtlstArray) {
  if (!targetSerial || !mydtlstArray || mydtlstArray.length === 0) return -1;

  let matchedIdx = -1;

  for (let i = 0; i < mydtlstArray.length; i++) {
    const val = Number(mydtlstArray[i]);
    if (val > 0 && val <= Number(targetSerial)) {
      matchedIdx = i; // Keeps updating as long as dtlst[i] <= targetSerial
    }
  }

  return matchedIdx === -1 ? 0 : matchedIdx; // Defaults to 0 if earlier than all dates
}; 

export function mysub(psa, grad,dtlst=[]) {
      //  const wtdt = getfulldt (psa)
       const vdor = getdvalue(psa,"01.07.2017");
       const vgrad = getdvalue(grad,Number(18));
  
       const dor = myrectdt(vdor);
       const dtor = new Date(dor);
       const mdr = datetounixdays(dtor);        
       const uninums = Number(mdr+25569);

        const s1 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        const s31594 = [0, 20, 20, 25, 25, 30, 30, 50, 50, 60, 60, 70, 70, 80, 80, 100, 150, 200, 250, 350,
        400, 450, 500];
        const s31959 = [0, 25, 40, 45, 45, 50, 50, 55, 60, 60, 65, 70, 75, 130, 140, 150, 175, 250, 300, 400,
        500, 550, 600];
        const s33451 = [0, 35, 60, 65, 
        70, 70, 75, 80, 85, 90, 95, 100, 105, 180,
        575, 675, 775, 850];
        const s34759 = [0, 50, 85, 85, 90, 95, 100, 100, 110, 120, 125, 130, 145, 245, 265, 285, 325,
        450, 555, 780, 920, 1040, 1120];

        const s37226 = [0, 85, 145, 160, 170, 180, 195, 205, 215, 230, 245, 265, 455, 495, 540,
        585, 660, 870, 1120, 1485, 1710, 1905, 2100];
        const s38596 = [0, 100, 170, 180, 190, 210, 220, 230, 250, 260, 280, 300, 520, 560, 620,
        670, 760, 1000, 1290, 1700, 1970, 2190, 2410];
        const s39661 = [0, 130, 230, 250, 270, 290, 305, 320, 340, 365, 395, 415, 720, 780,
        850, 925, 1050, 1380, 1780, 2350, 2715, 3025, 3330];
        const s40756 = [0, 212, 373, 403, 433, 465, 498, 530, 563, 595, 635, 675, 1160,
        1260, 1372, 1520, 1760, 2240, 2800, 3760, 4196, 4656, 5148];
        const s42217 = [0, 274, 482, 522, 562, 604, 643, 686, 729, 772, 822, 873, 1504, 1634, 1775,
        1965, 2275, 2898, 3635, 4872, 5444, 6041, 6678];
        const s42583 = [0, 337, 596, 646, 692, 745, 798, 844, 897, 951, 1012, 1081, 1851, 2010, 2194,
        2425, 2806, 3579, 4471, 5998, 6693, 7426, 8210];
        const s42948 = [0, 400, 710, 770, 830, 890, 950, 1010, 1070, 1140, 1210, 1290, 2220, 2400, 2620,
        2890, 3340, 4270, 5360, 7180, 8050, 8940, 9880];
        const s44835 = [0, 600, 1060, 1150, 1230, 1330, 1420, 1500, 1600, 1700, 1800, 1920, 3300, 3570, 3900, 4290,
        4960, 6350, 7960, 10660, 11950, 13260, 14660];
        const s46204 = [0, 722, 1273, 1382, 1483, 1598, 1704, 1805, 1922, 2032, 2157, 2306, 3964, 4290, 4673, 5154, 5962, 7619, 9562, 12801,
        14350, 15930, 17605];
        const s60722 = [0, 722, 1273, 1382, 1483, 1598, 1704, 1805, 1922, 2032, 2157, 2306, 3964, 4290, 4673, 5154, 5962, 7619, 9562, 12801,
        14350, 15930, 17605];
        const s99999 = [0, 722, 1273, 1382, 1483, 1598, 1704, 1805, 1922, 2032, 2157, 2306, 3964, 4290, 4673, 5154, 5962, 7619, 9562, 12801,
        14350, 15930, 17605];
        // const s60722 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        // const pary = [s1, s31593, s31958, s33451, s34758, s37225, s38595, s39660, s40755, s42216, s42582, s42947, s44834, s60725];
        const pary = [s1,s31594	,s31959,	s33451	,s34759,	s37226,	s38596,	s39661,	s40756,	s42217,	s42583,	s42948,	s44835,s46204,s60722,s99999];
        const pscale = [1,31594	,31959,	33451	,34759,	37226,	38596,	39661,	40756,	42217,	42583,	42948,	44835,46204,60722,99999];
      //31594	33390	34759	37226	38596	39661	40756	42217	42583	42948	44835	46204
      //31656	32021	33970	34881	37226	38596	39661	40756	42217	42583	42947	44834	46204

        // const pscale = [1, 31593, 31958, 33451, 34758, 37225, 38595, 39660, 40755, 42216, 42582, 42947, 44834, 60725];
        // const pidx = indexnumber(uninums);
        const pidx = getDtlstIndex(uninums, dtlst);
        const lkup = pary[pidx];
        const reslt = pary[pidx][Number(vgrad)];
        
        return reslt;
        }
export function deductions(psa, grad,subgrd2=[],dtlst=[]) {
      //  const wtdt = getfulldt (psa)
       const vdor = getdvalue(psa,"01.07.2017");
       const vgrad = getdvalue(grad,Number(1));
  
       const dor = myrectdt(vdor);
       const dtor = new Date(dor);
       const mdr = datetounixdays(dtor);        
       const uninums = Number(mdr+25569);
       const pidx = getDtlstIndex(uninums, dtlst);
       const lkup = subgrd2[pidx];
      //  const reslt = pary[pidx][Number(vgrad)];
        
        return lkup;

};
// console.log(deductions(42582,1,subgrd2,dtlst))